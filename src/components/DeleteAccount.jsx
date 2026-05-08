import { AlertCircle, ArrowLeft, Trash2, Truck, Shield } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import {
  signInWithEmailAndPassword,
  deleteUser,
  EmailAuthProvider,
  reauthenticateWithCredential,
} from "firebase/auth";
import {
  collection,
  query,
  where,
  getDocs,
  deleteDoc,
  doc,
  writeBatch,
} from "firebase/firestore";
import { auth, db } from "../../firebase-config";
import { setDeletingFlag } from "../store/authSlice";

const DeleteAccount = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [confirmText, setConfirmText] = useState("");

  const handleDelete = async (e) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password.trim()) {
      setError("Please enter your email and password.");
      return;
    }

    if (confirmText !== "DELETE") {
      setError("Please type DELETE to confirm account deletion.");
      return;
    }

    setLoading(true);
    setDeletingFlag(true);

    try {
      // 1. Sign in the user
      const userCredential = await signInWithEmailAndPassword(
        auth,
        email,
        password,
      );
      const firebaseUser = userCredential.user;

      // 2. Reauthenticate to ensure fresh credentials
      const credential = EmailAuthProvider.credential(email, password);
      await reauthenticateWithCredential(firebaseUser, credential);

      // 3. Delete all related data from Firestore collections
      const uid = firebaseUser.uid;

      const collectionsToDelete = [
        { name: "media-storage", field: "userId" },
        { name: "notifications", field: "userId" },
        { name: "user-daily-logs", field: "userId" },
        { name: "user-logs", field: "userId" },
        { name: "user-earnings", field: "userId" },
        { name: "user-past-schedule", field: "employeeId" },
        { name: "user-schedule", field: "employeeId" },
        { name: "user-trainings", field: "userId" },
        { name: "user-wallet", field: "userId" },
      ];

      for (const col of collectionsToDelete) {
        const colRef = collection(db, col.name);
        const colQuery = query(colRef, where(col.field, "==", uid));
        const colSnapshot = await getDocs(colQuery);

        const batchSize = 500;
        const colDocs = colSnapshot.docs;
        for (let i = 0; i < colDocs.length; i += batchSize) {
          const batch = writeBatch(db);
          colDocs.slice(i, i + batchSize).forEach((d) => {
            batch.delete(doc(db, col.name, d.id));
          });
          await batch.commit();
        }
      }

      // 4. Delete user document from 'users' collection
      const usersRef = collection(db, "users");
      const q = query(usersRef, where("uid", "==", uid));
      const snapshot = await getDocs(q);

      if (!snapshot.empty) {
        const userDoc = snapshot.docs[0];
        await deleteDoc(doc(db, "users", userDoc.id));
      }

      // 5. Delete from Firebase Authentication
      await deleteUser(firebaseUser);

      setSuccess(true);
    } catch (err) {
      console.error("Delete account error:", err);

      if (
        err.code === "auth/wrong-password" ||
        err.code === "auth/invalid-credential"
      ) {
        setError("Invalid email or password.");
      } else if (err.code === "auth/user-not-found") {
        setError("No account found with this email.");
      } else if (err.code === "auth/too-many-requests") {
        setError("Too many attempts. Please try again later.");
      } else {
        setError(
          err.message || "An error occurred while deleting the account.",
        );
      }
    }

    setDeletingFlag(false);
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex overflow-hidden">
      {/* LEFT SIDE */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-linear-to-br from-red-700 via-red-600 to-red-800">
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage:
              "linear-gradient(white 1px, transparent 1px), linear-gradient(90deg, white 1px, transparent 1px)",
            backgroundSize: "50px 50px",
          }}
        ></div>

        {/* Content */}
        <div className="relative z-10 flex flex-col justify-center px-16 w-full text-white">
          {/* Logo */}
          <div className="flex items-center gap-4 mb-8">
            <div className="p-4 rounded-2xl bg-white shadow-lg">
              <Truck className="w-12 h-12 text-red-700" />
            </div>

            <div>
              <h1 className="text-4xl font-bold">Delete Account</h1>
              <p className="text-lg text-red-100">Midwest Star Group</p>
            </div>
          </div>

          <h2 className="text-3xl font-semibold mb-4">
            This Action is Permanent
          </h2>

          <p className="text-lg mb-12 text-red-100">
            Deleting your account will permanently remove all your data,
            including your profile, schedules, and activity history. This cannot
            be undone.
          </p>

          <div className="space-y-6">
            <div className="flex gap-4">
              <div className="p-3 rounded-lg bg-white/10">
                <Shield className="w-6 h-6 text-red-100" />
              </div>

              <div>
                <h3 className="font-semibold text-lg">What Gets Deleted</h3>
                <p className="text-red-100">
                  Your account credentials, profile data, and all associated
                  records will be permanently removed.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT SIDE */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-8 bg-background relative overflow-y-auto">
        <div className="w-full max-w-md py-4">
          {/* MOBILE LOGO */}
          <div className="lg:hidden flex items-center justify-center gap-3 mb-8">
            <div className="p-3 rounded-xl bg-red-600 shadow-lg">
              <Truck className="w-8 h-8 text-white" />
            </div>

            <div>
              <h1 className="text-2xl font-semibold text-red-700">
                Delete Account
              </h1>
              <p className="text-sm text-muted-dark">Midwest Star Group</p>
            </div>
          </div>

          {/* CARD */}
          <div className="bg-surface rounded-xl shadow-xl p-6">
            {success ? (
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Trash2 className="w-8 h-8 text-green-600" />
                </div>
                <h2 className="text-2xl font-semibold text-primary-700 mb-2">
                  Account Deleted
                </h2>
                <p className="text-muted-dark mb-6">
                  Your account has been permanently deleted. All associated data
                  has been removed.
                </p>
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 text-primary-500 hover:underline"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back to Login
                </Link>
              </div>
            ) : (
              <>
                <h2 className="text-2xl font-semibold text-red-700 mb-1">
                  Delete Your Account
                </h2>

                <p className="text-muted-dark mb-6">
                  Enter your credentials to permanently delete your account
                </p>

                <form className="space-y-5" onSubmit={handleDelete}>
                  {error && (
                    <div className="flex items-center gap-3 p-3 rounded-md bg-red-50 border border-red-300">
                      <AlertCircle className="w-5 h-5 text-red-600" />
                      <p className="text-sm text-red-600">{error}</p>
                    </div>
                  )}

                  {/* EMAIL */}
                  <div>
                    <label className="block text-sm font-medium text-primary-700 mb-2">
                      Email Address
                    </label>

                    <input
                      type="email"
                      placeholder="your@email.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full h-12 border border-border rounded-md px-3 focus:outline-none focus:ring-2 focus:ring-red-500"
                      disabled={loading}
                    />
                  </div>

                  {/* PASSWORD */}
                  <div>
                    <label className="block text-sm font-medium text-primary-700 mb-2">
                      Password
                    </label>

                    <input
                      type="password"
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full h-12 border border-border rounded-md px-3 focus:outline-none focus:ring-2 focus:ring-red-500"
                      disabled={loading}
                    />
                  </div>

                  {/* CONFIRM */}
                  <div>
                    <label className="block text-sm font-medium text-red-700 mb-2">
                      Type <strong>DELETE</strong> to confirm
                    </label>

                    <input
                      type="text"
                      placeholder="DELETE"
                      value={confirmText}
                      onChange={(e) => setConfirmText(e.target.value)}
                      className="w-full h-12 border border-red-300 rounded-md px-3 focus:outline-none focus:ring-2 focus:ring-red-500 bg-red-50"
                      disabled={loading}
                    />
                  </div>

                  {/* SUBMIT */}
                  <button
                    type="submit"
                    className="w-full h-12 bg-red-600 text-white rounded-md hover:bg-red-700 flex items-center justify-center gap-2"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Deleting...
                      </>
                    ) : (
                      <>
                        <Trash2 className="w-5 h-5" />
                        Delete My Account
                      </>
                    )}
                  </button>

                  {/* BACK TO LOGIN */}
                  <Link to="/login">
                    <button
                      type="button"
                      className="w-full h-12 border border-primary-500 text-primary-500 rounded-md hover:bg-primary-50 mt-2"
                    >
                      Back to Login
                    </button>
                  </Link>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeleteAccount;
