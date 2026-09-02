import {
  EmailAuthProvider,
  getAuth,
  reauthenticateWithCredential,
  sendEmailVerification,
  updateEmail,
  updatePassword,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDocs,
  query,
  updateDoc,
  where,
} from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { db } from '../../firebase-config';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  User,
} from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/Tabs';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { updateUser } from '../store/authSlice';

const Profile = () => {
  const auth = getAuth();
  const firebaseUser = auth.currentUser;
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  const [firstName, setFirstName] = useState(user?.firstName || '');
  const [lastName, setLastName] = useState(user?.lastName || '');
  const [email, setEmail] = useState(user?.email || '');

  const [currentPasswordProfile, setCurrentPasswordProfile] = useState('');
  const [showCurrentPasswordProfile, setShowCurrentPasswordProfile] = useState(false);
  const [profileError, setProfileError] = useState('');
  const [profileSuccess, setProfileSuccess] = useState('');
  const [profileLoading, setProfileLoading] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [passwordLoading, setPasswordLoading] = useState(false);

  useEffect(() => {
    console.log('user', user);
    console.log('firebaseUser?.emailVerified', firebaseUser?.emailVerified);
  }, []);

  // ---------------------------
  // UPDATE PROFILE
  // ---------------------------

  const handleUpdateProfile = async (e) => {
    e.preventDefault();

    setProfileError('');
    setProfileSuccess('');
    setProfileLoading(true);

    if (
      !firstName.trim() ||
      !lastName.trim() ||
      !email.trim() ||
      !currentPasswordProfile.trim()
    ) {
      setProfileError('Please fill in all fields');
      setProfileLoading(false);
      return;
    }

    try {
      // 1️⃣ Reauthenticate user
      const credential = EmailAuthProvider.credential(
        firebaseUser.email,
        currentPasswordProfile,
      );

      await reauthenticateWithCredential(firebaseUser, credential);

      // 2️⃣ Update Firebase Auth Email if changed
      if (email !== firebaseUser.email) {
        await updateEmail(firebaseUser, email);
      }

      // 3️⃣ Find Firestore user document using UID
      const usersRef = collection(db, 'users');

      const q = query(usersRef, where('uid', '==', firebaseUser.uid));

      const snapshot = await getDocs(q);

      if (snapshot.empty) {
        setProfileError('User record not found.');
        setProfileLoading(false);
        return;
      }

      // 4️⃣ Get actual document ID
      const userDoc = snapshot.docs[0];

      // 5️⃣ Update Firestore document
      await updateDoc(doc(db, 'users', userDoc.id), {
        firstname: firstName,
        lastname: lastName,
        email: email,
      });

      dispatch(updateUser({ firstName, lastName, email }));

      setProfileSuccess('Profile updated successfully!');
      // auto-hide success message after 4 seconds
      setTimeout(() => {
        setProfileSuccess('');
      }, 4000);
      setCurrentPasswordProfile('');
    } catch (error) {
      console.error('Profile update error:', error);

      if (error.code === 'auth/wrong-password') {
        setProfileError('Incorrect password.');
      } else if (error.code === 'auth/email-already-in-use') {
        setProfileError('This email is already in use.');
      } else {
        setProfileError(error.message);
      }
    }

    setProfileLoading(false);
  };

  // ---------------------------
  // SEND EMAIL VERIFICATION
  // ---------------------------

  const handleSendVerification = async () => {
    try {
      await sendEmailVerification(firebaseUser);
      setProfileSuccess(`Verification email sent to ${firebaseUser.email}.`);
    } catch (err) {
      console.error('sendEmailVerification error:', err);
      setProfileError(
        err.code === 'auth/too-many-requests'
          ? 'Too many requests — please wait a bit before trying again.'
          : `Failed to send verification email${err.code ? ` (${err.code})` : ''}.`,
      );
    }
  };

  // ---------------------------
  // UPDATE PASSWORD
  // ---------------------------

  const handleUpdatePassword = async (e) => {
    e.preventDefault();

    setPasswordError('');
    setPasswordSuccess('');

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError('Please fill all fields.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError('Passwords do not match.');
      return;
    }

    if (newPassword.length < 6) {
      setPasswordError('Password must be at least 6 characters.');
      return;
    }

    try {
      setPasswordLoading(true);

      const credential = EmailAuthProvider.credential(
        user.email,
        currentPassword,
      );

      await reauthenticateWithCredential(firebaseUser, credential);

      await updatePassword(firebaseUser, newPassword);

      setPasswordSuccess('Password updated successfully.');

      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch {
      setPasswordError('Failed to update password. Check current password.');
    } finally {
      setPasswordLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-4xl">
      {/* HEADER */}

      <div className="mb-8">
        <h1 className="text-3xl font-semibold text-primary-700">
          Profile Settings
        </h1>

        <p className="text-sm text-muted-dark">
          Manage your account information and security
        </p>
      </div>
      {/* USER CARD */}

      <div className="bg-white rounded-xl shadow p-6 mb-6 flex items-center gap-4">
        <div className="w-16 h-16 bg-primary-500 rounded-full flex items-center justify-center">
          <User className="w-8 h-8 text-white" />
        </div>

        <div>
          <h2 className="text-lg font-semibold">
            {user?.firstName} {user?.lastName}
          </h2>

          <p className="text-sm text-muted-dark">{user?.email}</p>

          <div className="mt-1">
            {firebaseUser?.emailVerified ? (
              <span className="inline-flex items-center gap-1 text-xs bg-green-100 text-green-700 px-2 py-1 rounded">
                <ShieldCheck className="w-3 h-3" />
                Verified
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-xs bg-red-100 text-red-600 px-2 py-1 rounded">
                <AlertCircle className="w-3 h-3" />
                Not Verified
              </span>
            )}
          </div>
        </div>
      </div>

      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="grid w-full max-w-md grid-cols-2 bg-muted rounded-xl">
          <TabsTrigger value="profile">
            <User className="w-4 h-4 mr-2" />
            Update Profile
          </TabsTrigger>

          <TabsTrigger value="password">
            <Lock className="w-4 h-4 mr-2" />
            Change Password
          </TabsTrigger>
        </TabsList>

        {/* PROFILE TAB */}

        <TabsContent value="profile">
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">Update Profile</h2>

            <form onSubmit={handleUpdateProfile} className="space-y-4">
              {profileError && (
                <div className="flex gap-2 text-red-600 text-sm">
                  <AlertCircle className="w-5 h-5" />
                  {profileError}
                </div>
              )}

              {profileSuccess && (
                <div className="flex gap-2 text-green-600 text-sm">
                  <CheckCircle2 className="w-5 h-5" />
                  {profileSuccess}
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <Input
                  className="border rounded p-2"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="First Name"
                />

                <Input
                  className="border rounded p-2"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Last Name"
                />
              </div>

              <Input
                className="border rounded p-2 w-full"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
              />

              <div className="relative">
                <Input
                  type={showCurrentPasswordProfile ? 'text' : 'password'}
                  className="border rounded p-2 w-full pr-10"
                  placeholder="Confirm with current password"
                  value={currentPasswordProfile}
                  onChange={(e) => setCurrentPasswordProfile(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowCurrentPasswordProfile((v) => !v)}
                  className="absolute inset-y-0 right-3 flex items-center text-muted-dark hover:text-primary-700"
                  tabIndex={-1}
                >
                  {showCurrentPasswordProfile ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                {!firebaseUser?.emailVerified && (
                  <Button
                    type="button"
                    onClick={handleSendVerification}
                    variant="outline"
                    className="w-full sm:flex-1 h-11 border-2 border-primary-500 text-primary-600 hover:bg-primary-50 flex items-center justify-center gap-2"
                  >
                    <Mail className="w-4 h-4" />
                    Send Verification Email
                  </Button>
                )}

                <Button
                  type="submit"
                  className="w-full sm:flex-1 h-11 bg-primary-500 text-white hover:opacity-90 shadow-md"
                  disabled={profileLoading}
                >
                  {profileLoading ? 'Updating...' : 'Update Profile'}
                </Button>
              </div>
            </form>
            {/* Your profile form here */}
          </div>
        </TabsContent>

        {/* PASSWORD TAB */}

        <TabsContent value="password">
          <div className="bg-white rounded-lg shadow p-6 mt-4">
            <h2 className="text-xl font-semibold mb-4">Change Password</h2>

            <form onSubmit={handleUpdatePassword} className="space-y-4">
              {passwordError && (
                <div className="flex gap-2 text-red-600 text-sm">
                  <AlertCircle className="w-5 h-5" />
                  {passwordError}
                </div>
              )}

              {passwordSuccess && (
                <div className="flex gap-2 text-green-600 text-sm">
                  <CheckCircle2 className="w-5 h-5" />
                  {passwordSuccess}
                </div>
              )}

              <div className="relative">
                <Input
                  type={showCurrentPassword ? 'text' : 'password'}
                  className="border rounded p-2 w-full pr-10"
                  placeholder="Current password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowCurrentPassword((v) => !v)}
                  className="absolute inset-y-0 right-3 flex items-center text-muted-dark hover:text-primary-700"
                  tabIndex={-1}
                >
                  {showCurrentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              <div className="relative">
                <Input
                  type={showNewPassword ? 'text' : 'password'}
                  className="border rounded p-2 w-full pr-10"
                  placeholder="New password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword((v) => !v)}
                  className="absolute inset-y-0 right-3 flex items-center text-muted-dark hover:text-primary-700"
                  tabIndex={-1}
                >
                  {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              <div className="relative">
                <Input
                  type={showConfirmPassword ? 'text' : 'password'}
                  className="border rounded p-2 w-full pr-10"
                  placeholder="Confirm new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((v) => !v)}
                  className="absolute inset-y-0 right-3 flex items-center text-muted-dark hover:text-primary-700"
                  tabIndex={-1}
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              <Button
                className="bg-primary-600 text-white px-4 py-2 rounded"
                disabled={passwordLoading}
              >
                {passwordLoading ? 'Updating...' : 'Change Password'}
              </Button>
            </form>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Profile;
