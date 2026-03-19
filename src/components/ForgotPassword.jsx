import { getAuth, sendPasswordResetEmail } from 'firebase/auth';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Mail,
  Truck,
} from 'lucide-react';
import React, { useState } from 'react';
import { Link } from 'react-router';
import { app } from '../../firebase-config';

const ForgotPassword = () => {
  const auth = getAuth(app);

  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const emailRegex = /\S+@\S+\.\S+/;

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError('');
    setSuccess(false);

    if (!email.trim()) {
      setError('Please enter your email address');
      return;
    }

    if (!emailRegex.test(email)) {
      setError('Please enter a valid email address');
      return;
    }

    try {
      setLoading(true);

      await sendPasswordResetEmail(auth, email);

      setSuccess(true);
      setEmail('');
    } catch (err) {
      if (err.code === 'auth/user-not-found') {
        setError('No account found with this email address');
      } else {
        setError('Failed to send reset email. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex overflow-hidden">
      {/* LEFT SIDE */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-linear-to-br from-primary-700 via-primary-500 to-primary-800">
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage:
              'linear-gradient(white 1px, transparent 1px), linear-gradient(90deg, white 1px, transparent 1px)',
            backgroundSize: '50px 50px',
          }}
        />

        <div className="relative z-10 flex flex-col justify-center px-16 w-full text-white">
          <div className="flex items-center gap-4 mb-8">
            <div className="p-4 rounded-2xl bg-white shadow-lg">
              <Mail className="w-12 h-12 text-primary-700" />
            </div>

            <div>
              <h1 className="text-4xl font-bold">Password Recovery</h1>
              <p className="text-lg text-primary-100">
                Reset your admin account password
              </p>
            </div>
          </div>

          <h2 className="text-3xl font-semibold mb-4">Forgot your password?</h2>

          <p className="text-lg mb-12 text-primary-100">
            Enter your email and we'll send you a secure link to reset your
            password.
          </p>

          <div className="space-y-6">
            <div className="flex gap-4">
              <div className="p-3 rounded-lg bg-white/10">
                <span className="text-lg font-semibold">1</span>
              </div>

              <div>
                <h3 className="font-semibold text-lg">Enter your email</h3>
                <p className="text-primary-100">
                  Provide the email linked to your admin account
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="p-3 rounded-lg bg-white/10">
                <span className="text-lg font-semibold">2</span>
              </div>

              <div>
                <h3 className="font-semibold text-lg">Check your inbox</h3>
                <p className="text-primary-100">
                  We'll send you a password reset link
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="p-3 rounded-lg bg-white/10">
                <span className="text-lg font-semibold">3</span>
              </div>

              <div>
                <h3 className="font-semibold text-lg">Create new password</h3>
                <p className="text-primary-100">
                  Follow the link and set a new secure password
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* RIGHT SIDE */}

      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-8 bg-background">
        <div className="w-full max-w-md">
          {/* MOBILE LOGO */}

          <div className="lg:hidden flex items-center justify-center gap-3 mb-8">
            <div className="p-3 rounded-xl bg-primary-500 shadow-lg">
              <Truck className="w-8 h-8 text-white" />
            </div>

            <div>
              <h1 className="text-2xl font-semibold text-primary-700">
                Admin Portal
              </h1>
              <p className="text-sm text-muted-dark">Fleet Management System</p>
            </div>
          </div>

          {/* CARD */}

          <div className="bg-surface rounded-xl shadow-xl p-6">
            <h2 className="text-2xl font-semibold text-primary-700 mb-1">
              Reset Password
            </h2>

            <p className="text-muted-dark mb-6">
              Enter your email and we'll send a reset link
            </p>

            <form className="space-y-5" onSubmit={handleSubmit}>
              {error && (
                <div className="flex items-center gap-3 p-3 rounded-md bg-red-50 border border-danger">
                  <AlertCircle className="w-5 h-5 text-danger" />
                  <p className="text-sm text-danger">{error}</p>
                </div>
              )}

              {success && (
                <div className="flex items-start gap-3 p-3 rounded-md bg-green-50 border border-green-500">
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                  <p className="text-sm text-green-600">
                    Password reset email sent! Check your inbox.
                  </p>
                </div>
              )}

              {/* EMAIL */}

              <div>
                <label className="block text-sm font-medium text-primary-700 mb-2">
                  Email Address
                </label>

                <input
                  type="email"
                  placeholder="admin@midweststargroup.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-12 border border-border rounded-md px-3 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  disabled={loading}
                />
              </div>

              {/* SUBMIT */}

              <button
                type="submit"
                className="w-full h-12 bg-primary-700 text-white rounded-md hover:bg-primary-500 flex items-center justify-center gap-2"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Mail className="w-5 h-5" />
                    Send Reset Link
                  </>
                )}
              </button>

              {/* BACK */}

              <div className="text-center pt-2">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 text-sm text-primary-500 hover:underline"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back to Sign In
                </Link>
              </div>
            </form>
          </div>

          {/* REGISTER CTA */}

          <div className="mt-6 text-center text-sm text-muted-dark">
            Don't have an account?{' '}
            <Link
              to="/register"
              className="font-medium text-primary-500 hover:underline"
            >
              Create one
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
