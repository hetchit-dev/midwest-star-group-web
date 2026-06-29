import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth';
import { app } from '../../firebase-config';
import {
  addDoc,
  collection,
  getDocs,
  getFirestore,
  query,
  where,
} from 'firebase/firestore';

const auth = getAuth(app);
const db = getFirestore(app);

let _isRegistering = false;
let _isDeleting = false;
let _isLoggingIn = false;

export const setDeletingFlag = (value) => {
  _isDeleting = value;
};

export const listenToAuthChanges = () => (dispatch) => {
  onAuthStateChanged(auth, async (firebaseUser) => {
    if (_isRegistering || _isDeleting || _isLoggingIn) return;
    if (firebaseUser) {
      try {
        const q = query(
          collection(db, 'users'),
          where('uid', '==', firebaseUser.uid),
        );
        const snapshot = await getDocs(q);
        if (!snapshot.empty) {
          const userData = snapshot.docs[0].data();
          // Allow both admin and user roles
          if (userData.role !== 'admin' && userData.role !== 'user') {
            await signOut(auth);
            dispatch(clearUser());
            return;
          }
          if (userData.role === 'user' && userData.isVerified !== true) {
            await signOut(auth);
            dispatch(clearUser());
            return;
          }
          dispatch(
            setUser({
              uid: firebaseUser.uid,
              email: firebaseUser.email,
              role: userData.role,
              firstName: userData.firstname,
              lastName: userData.lastname,
            }),
          );
        } else {
          await signOut(auth);
          dispatch(clearUser());
        }
      } catch {
        await signOut(auth);
        dispatch(clearUser());
      }
    } else {
      dispatch(clearUser());
    }
  });
};
// Thunk for Login
export const loginUserAction = createAsyncThunk(
  'auth/login',
  async ({ email, password }, { rejectWithValue }) => {
    _isLoggingIn = true;
    try {
      const userCredential = await signInWithEmailAndPassword(
        auth,
        email,
        password,
      );
      const user = userCredential.user;

      // Fetch role from Firestore
      const q = query(collection(db, 'users'), where('uid', '==', user.uid));
      const querySnapshot = await getDocs(q);
      if (querySnapshot.empty) {
        await signOut(auth);
        return rejectWithValue('User record not found.');
      }
      const userData = querySnapshot.docs[0].data();
      if (userData.role !== 'admin' && userData.role !== 'user') {
        await signOut(auth);
        return rejectWithValue('You are not authorized to access this portal.');
      }
      if (userData.role === 'user' && userData.isVerified !== true) {
        await signOut(auth);
        return rejectWithValue('Your account has not been activated yet. Please contact your admin.');
      }
      return {
        uid: user.uid,
        email: user.email,
        role: userData.role,
        firstName: userData.firstname,
        lastName: userData.lastname,
      };
    } catch {
      return rejectWithValue('Invalid email or password.');
    } finally {
      _isLoggingIn = false;
    }
  },
);

// Thunk for Registration
export const registerUserAction = createAsyncThunk(
  'auth/register',
  async ({ email, password, firstName, lastName }, { rejectWithValue }) => {
    _isRegistering = true;
    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password,
      );
      const uid = userCredential.user.uid;
      const userEmail = userCredential.user.email;

      // Save to Firestore while still authenticated
      await addDoc(collection(db, 'users'), {
        uid,
        firstname: firstName,
        lastname: lastName,
        email: userEmail,
        role: 'user',
        isVerified: false,
        createdAt: new Date(),
      });

      // Sign out immediately — user must be activated by admin before logging in
      await signOut(auth);
      return { uid, email: userEmail };
    } catch (error) {
      return rejectWithValue(error.message);
    } finally {
      _isRegistering = false;
    }
  },
);

const authSlice = createSlice({
  name: 'auth',
  initialState: { user: null, loading: true, error: null },
  reducers: {
    setUser: (state, action) => {
      state.user = action.payload;
      state.loading = false;
    },
    clearUser: (state) => {
      state.user = null;
      state.loading = false;
    },
    updateUser: (state, action) => {
      state.user = { ...state.user, ...action.payload };
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUserAction.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUserAction.fulfilled, (state, action) => {
        state.user = action.payload;
        state.loading = false;
        state.error = null;
      })
      .addCase(loginUserAction.rejected, (state, action) => {
        state.user = null;
        state.loading = false;
        state.error = action.payload;
      })

      .addCase(registerUserAction.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerUserAction.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(registerUserAction.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { setUser, clearUser, updateUser } = authSlice.actions;
export default authSlice.reducer;
