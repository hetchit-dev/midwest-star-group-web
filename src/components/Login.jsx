import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Shield,
  Truck,
  Users,
} from "lucide-react";
import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useLocation, useNavigate } from "react-router";
import { loginUserAction } from "../store/authSlice";

const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const justRegistered = location.state?.registered === true;
  // const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const { error } = useSelector((state) => state.auth);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email.trim() || !password.trim()) {
      return;
    }

    setLoading(true);

    const result = await dispatch(loginUserAction({ email, password }));

    if (loginUserAction.fulfilled.match(result)) {
      navigate("/");
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen flex overflow-hidden">
      {/* LEFT SIDE */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-linear-to-br from-primary-700 via-primary-500 to-primary-800">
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
              <Truck className="w-12 h-12 text-primary-700" />
            </div>

            <div>
              <h1 className="text-4xl font-bold">Midwest Star Group</h1>
              <p className="text-lg text-primary-100">
                Fleet Management System
              </p>
            </div>
          </div>

          <h2 className="text-3xl font-semibold mb-4">
            Manage Your Fleet with Confidence
          </h2>

          <p className="text-lg mb-12 text-primary-100">
            Track inspections, manage schedules, and oversee your entire tow
            truck operation from one powerful dashboard.
          </p>

          {/* FEATURES */}

          <div className="space-y-6">
            <div className="flex gap-4">
              <div className="p-3 rounded-lg bg-white/10">
                <Shield className="w-6 h-6 text-primary-100" />
              </div>

              <div>
                <h3 className="font-semibold text-lg">Real-time Tracking</h3>
                <p className="text-primary-100">
                  Monitor vehicle inspections and employee progress in real-time
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="p-3 rounded-lg bg-white/10">
                <Clock className="w-6 h-6 text-primary-100" />
              </div>

              <div>
                <h3 className="font-semibold text-lg">Smart Scheduling</h3>
                <p className="text-primary-100">
                  Manage employee shifts with default and custom scheduling
                  options
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="p-3 rounded-lg bg-white/10">
                <Users className="w-6 h-6 text-primary-100" />
              </div>

              <div>
                <h3 className="font-semibold text-lg">For Everyone</h3>
                <p className="text-primary-100">
                  Manage tasks, view schedules, and track your earnings
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* RIGHT SIDE */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-8 bg-background relative">
        <div className="w-full max-w-md">
          {/* MOBILE LOGO */}
          <div className="lg:hidden flex items-center justify-center gap-3 mb-8">
            <div className="p-3 rounded-xl bg-primary-500 shadow-lg">
              <Truck className="w-8 h-8 text-white" />
            </div>

            <div>
              <h1 className="text-2xl font-semibold text-primary-700">
                Portal
              </h1>
              <p className="text-sm text-muted-dark">Fleet Management System</p>
            </div>
          </div>

          {/* CARD */}

          <div className="bg-surface rounded-xl shadow-xl p-6">
            <h2 className="text-2xl font-semibold text-primary-700 mb-1">
              Welcome Back
            </h2>

            <p className="text-muted-dark mb-6">Sign in to your dashboard</p>

            <form className="space-y-5" onSubmit={handleSubmit}>
              {justRegistered && (
                <div className="flex gap-3 p-4 rounded-lg bg-green-50 border border-green-200">
                  <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-green-800">
                      Registration successful!
                    </p>
                    <p className="text-sm text-green-700 mt-0.5">
                      Please contact your admin to activate your account before
                      signing in.
                    </p>
                  </div>
                </div>
              )}

              {error && (
                <div className="flex items-center gap-3 p-3 rounded-md bg-red-50 border border-danger">
                  <AlertCircle className="w-5 h-5 text-danger" />
                  <p className="text-sm text-danger">{error}</p>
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
                  className="w-full h-12 border border-border rounded-md px-3 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  disabled={loading}
                />
              </div>

              {/* FORGOT PASSWORD */}

              <div className="flex justify-end">
                <Link
                  to="/forgot-password"
                  className="text-sm text-primary-500 hover:underline"
                >
                  Forgot password?
                </Link>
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
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign In
                    <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </button>

              {/* REGISTER */}

              <div className="text-center text-sm text-muted-dark">
                Don&apos;t have an account?
              </div>

              <Link to="/register">
                <button
                  type="button"
                  className="w-full h-12 border border-primary-500 text-primary-500 rounded-md hover:bg-primary-50"
                >
                  Create New Account
                </button>
              </Link>

              {/* <Link to="/delete-account">
                <button
                  type="button"
                  className="w-full h-12 border border-red-500 text-red-500 rounded-md hover:bg-red-50 mt-2"
                >
                  Delete Account
                </button>
              </Link> */}

              <div className="flex justify-center gap-3 pt-2 text-xs text-muted-dark">
                <Link
                  to="/privacy-policy"
                  className="hover:text-primary-500 hover:underline"
                >
                  Privacy Policy
                </Link>
                <span>·</span>
                <Link
                  to="/terms-of-service"
                  className="hover:text-primary-500 hover:underline"
                >
                  Terms of Service
                </Link>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
