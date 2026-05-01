import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Shield,
  Truck,
  UserPlus,
  Zap,
} from 'lucide-react';
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../ui/Card';
import { Input } from '../ui/Input';
import { Label } from '../ui/Label';
import { Button } from '../ui/Button';
import { useDispatch } from 'react-redux';
import { registerUserAction } from '../store/authSlice';

const Register = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  // const { register } = useAuth();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const emailRegex = /\S+@\S+\.\S+/;
  const getPasswordStrength = (password) => {
    if (!password) return { label: '', color: '' };

    if (password.length < 6) return { label: 'Weak', color: 'bg-red-500' };

    if (password.length < 10)
      return { label: 'Medium', color: 'bg-yellow-500' };

    return { label: 'Strong', color: 'bg-green-500' };
  };
  const passwordStrength = getPasswordStrength(password);
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError('');

    if (!firstName.trim() || !lastName.trim()) {
      setError('Please enter your full name.');
      return;
    }

    if (!emailRegex.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    try {
      setLoading(true);

      const result = await dispatch(
        registerUserAction({ email, password, firstName, lastName }),
      );

      if (registerUserAction.fulfilled.match(result)) {
        navigate('/login', { state: { registered: true } });
      } else {
        setError(result.payload || 'Registration failed.');
      }
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex overflow-hidden">
      {/* LEFT SIDE */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-linear-to-br from-primary-700 via-primary-500 to-primary-800">
        {/* dots */}
        <div className="absolute inset-0 opacity-5 dots-pattern" />

        <div className="relative z-10 flex flex-col justify-center px-16 w-full">
          <div className="flex items-center gap-4 mb-8">
            <div className="p-4 rounded-2xl shadow-lg bg-white">
              <UserPlus className="w-12 h-12 text-primary-500" />
            </div>

            <div>
              <h1 className="text-4xl font-bold text-white">
                Register as Admin
              </h1>
              <p className="text-lg text-primary-100 mt-1">
                Start Managing Today
              </p>
            </div>
          </div>

          <h2 className="text-3xl font-semibold mb-4 text-white">
            Everything You Need to Succeed
          </h2>

          <p className="text-lg mb-12 text-primary-100">
            Create your admin account and get instant access to our powerful
            fleet management tools.
          </p>

          <div className="space-y-6">
            <div className="flex items-start gap-4 hover:translate-x-2 transition">
              <div className="p-3 rounded-lg bg-white/20">
                <CheckCircle2 className="w-6 h-6 text-primary-100" />
              </div>

              <div>
                <h3 className="font-semibold text-lg text-white">
                  Quick Setup
                </h3>
                <p className="text-primary-100">
                  Get started in minutes with our easy onboarding process
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 hover:translate-x-2 transition">
              <div className="p-3 rounded-lg bg-white/20">
                <Shield className="w-6 h-6 text-primary-100" />
              </div>

              <div>
                <h3 className="font-semibold text-lg text-white">
                  Secure & Reliable
                </h3>
                <p className="text-primary-100">
                  Enterprise-grade security to protect your data
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 hover:translate-x-2 transition">
              <div className="p-3 rounded-lg bg-white/20">
                <Zap className="w-6 h-6 text-primary-100" />
              </div>

              <div>
                <h3 className="font-semibold text-lg text-white">
                  Powerful Features
                </h3>
                <p className="text-primary-100">
                  Access all premium features from day one
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* RIGHT SIDE */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-8 bg-background relative">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="lg:hidden flex items-center justify-center gap-3 mb-8">
            <div className="p-3 rounded-xl shadow-lg bg-primary-500">
              <Truck className="w-8 h-8 text-white" />
            </div>

            <div>
              <h1 className="text-2xl font-semibold text-primary-700">Admin</h1>
              <p className="text-sm text-muted-dark">Fleet Management System</p>
            </div>
          </div>

          <Card className="shadow-xl border-0 bg-surface">
            <CardHeader className="space-y-2 pb-6">
              <CardTitle className="text-2xl text-primary-700">
                Create Account
              </CardTitle>

              <CardDescription className="text-base text-muted-dark">
                Join and start managing your fleet efficiently
              </CardDescription>
            </CardHeader>

            <CardContent>
              <form className="space-y-4" onSubmit={handleSubmit}>
                {error && (
                  <div className="flex items-center gap-3 p-4 rounded-lg bg-red-50 border border-danger">
                    <AlertCircle className="w-5 h-5 text-danger animate-pulse" />
                    <p className="text-sm font-medium text-danger">{error}</p>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label
                      htmlFor="firstName"
                      className="mb-2 block text-sm font-medium text-primary-700"
                    >
                      First Name
                      <span className="text-red-600">*</span>
                    </Label>

                    <Input
                      id="firstName"
                      type="text"
                      placeholder="John"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      className="h-11 border-2 border-border focus:ring-2"
                      disabled={loading}
                    />
                  </div>

                  <div>
                    <Label
                      htmlFor="lastName"
                      className="mb-2 block text-sm font-medium text-primary-700"
                    >
                      Last Name
                      <span className="text-red-600">*</span>
                    </Label>

                    <Input
                      id="lastName"
                      type="text"
                      placeholder="Doe"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      className="h-11 border-2 border-border"
                      disabled={loading}
                    />
                  </div>
                </div>

                <div>
                  <Label
                    htmlFor="email"
                    className="mb-2 block text-sm font-medium text-primary-700"
                  >
                    Email Address
                    <span className="text-red-600">*</span>
                  </Label>

                  <Input
                    id="email"
                    type="email"
                    placeholder="john.doe@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="h-11 border-2 border-border"
                    disabled={loading}
                  />
                </div>

                <div>
                  <Label
                    htmlFor="password"
                    className="mb-2 block text-sm font-medium text-primary-700"
                  >
                    Password
                    <span className="text-red-600">*</span>
                  </Label>

                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Minimum 6 characters"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="h-11 border-2 border-border pr-10"
                      disabled={loading}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute inset-y-0 right-3 flex items-center text-muted-dark hover:text-primary-700"
                      tabIndex={-1}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {password && (
                    <div className="space-y-1">
                      <div className="w-full h-2 rounded bg-gray-200 overflow-hidden">
                        <div
                          className={`h-full transition-all ${passwordStrength.color}`}
                          style={{
                            width:
                              passwordStrength.label === 'Weak'
                                ? '33%'
                                : passwordStrength.label === 'Medium'
                                  ? '66%'
                                  : '100%',
                          }}
                        />
                      </div>

                      <p className="text-xs text-muted-dark">
                        Password Strength: {passwordStrength.label}
                      </p>
                    </div>
                  )}
                </div>

                <div>
                  <Label
                    htmlFor="confirmPassword"
                    className="mb-2 block text-sm font-medium text-primary-700"
                  >
                    Confirm Password
                    <span className="text-red-600">*</span>
                  </Label>

                  <div className="relative">
                    <Input
                      id="confirmPassword"
                      type={showConfirmPassword ? 'text' : 'password'}
                      placeholder="Re-enter password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="h-11 border-2 border-border pr-10"
                      disabled={loading}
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
                </div>

                <Button
                  type="submit"
                  className="w-full h-12 text-base font-medium bg-primary-500 text-white hover:opacity-90 shadow-md group"
                  disabled={
                    loading ||
                    !firstName ||
                    !lastName ||
                    !email ||
                    !password ||
                    !confirmPassword
                  }
                >
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Creating account...
                    </span>
                  ) : (
                    <>
                      Create Account
                      <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition" />
                    </>
                  )}
                </Button>

                <div className="relative py-3">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-border" />
                  </div>

                  <div className="relative flex justify-center text-sm">
                    <span className="px-4 bg-white text-muted-dark">
                      Already have an account?
                    </span>
                  </div>
                </div>

                <Link to="/login">
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full h-12 text-base border-2 border-primary-500 text-primary-500 hover:bg-primary-50"
                  >
                    Sign In Instead
                  </Button>
                </Link>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Register;
