import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Wallet, Eye, EyeOff, Lock, Mail, User, ArrowRight, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Button from '../components/common/Button';

const AuthPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { login, register } = useAuth();

  const isRegisterInitial = location.pathname.includes('register');
  const [isRegister, setIsRegister] = useState(isRegisterInitial);

  // Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (isRegister) {
      if (!name.trim()) {
        setFormError('Please enter your full name');
        return;
      }
      if (!email.trim()) {
        setFormError('Please enter your email address');
        return;
      }
      if (password.length < 6) {
        setFormError('Password must be at least 6 characters');
        return;
      }
      if (password !== confirmPassword) {
        setFormError('Passwords do not match');
        return;
      }

      setLoading(true);
      const res = await register(name, email, password, confirmPassword);
      setLoading(false);
      if (res.success) {
        navigate('/dashboard');
      } else {
        setFormError(res.message || 'Registration failed');
      }
    } else {
      if (!email.trim() || !password) {
        setFormError('Please enter email and password');
        return;
      }

      setLoading(true);
      const res = await login(email, password, rememberMe);
      setLoading(false);
      if (res.success) {
        navigate('/dashboard');
      } else {
        setFormError(res.message || 'Invalid credentials');
      }
    }
  };

  const handleFillDemo = () => {
    setIsRegister(false);
    setEmail('demo@spendwise.com');
    setPassword('SpendWise@123');
    setFormError('');
  };

  return (
    <div className="min-h-screen bg-background flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 relative selection:bg-accent selection:text-white">
      {/* Background glow accent */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[300px] bg-accent/8 blur-[100px] rounded-full pointer-events-none" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center relative z-10">
        <Link to="/" className="inline-flex items-center gap-2.5 group">
          <div className="w-10 h-10 rounded-xl bg-accent/20 border border-accent/40 flex items-center justify-center text-accent group-hover:bg-accent group-hover:text-white transition-all shadow-sm">
            <Wallet className="w-5 h-5" />
          </div>
          <span className="text-xl font-bold tracking-tight text-primaryText font-sans">
            SpendWise
          </span>
        </Link>
        <h2 className="mt-4 text-xl sm:text-2xl font-bold tracking-tight text-primaryText">
          {isRegister ? 'Create your SpendWise account' : 'Sign in to your account'}
        </h2>
        <p className="mt-1.5 text-xs text-secondaryText">
          {isRegister
            ? 'Start managing your finances with precision'
            : 'Access your dashboards, budgets and financial analytics'}
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="bg-card border border-border py-8 px-6 sm:px-8 rounded-xl shadow-2xl">
          {/* Tabs switch */}
          <div className="flex rounded-lg bg-elevated/70 p-1 mb-6 border border-border/80">
            <button
              type="button"
              onClick={() => {
                setIsRegister(false);
                setFormError('');
              }}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-all ${
                !isRegister
                  ? 'bg-accent text-white shadow-sm'
                  : 'text-secondaryText hover:text-primaryText'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setIsRegister(true);
                setFormError('');
              }}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-all ${
                isRegister
                  ? 'bg-accent text-white shadow-sm'
                  : 'text-secondaryText hover:text-primaryText'
              }`}
            >
              Register
            </button>
          </div>

          {formError && (
            <div className="mb-4 p-3 rounded-lg bg-danger/10 border border-danger/25 text-danger text-xs leading-relaxed">
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegister && (
              <div>
                <label className="block text-xs font-medium text-secondaryText mb-1.5">
                  Full Name
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-secondaryText">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Priya Sharma"
                    className="block w-full pl-9 pr-3 py-2 text-xs bg-elevated/50 border border-border rounded-lg text-primaryText placeholder-secondaryText/50 focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-secondaryText mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-secondaryText">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  autoComplete="email"
                  className="block w-full pl-9 pr-3 py-2 text-xs bg-elevated/50 border border-border rounded-lg text-primaryText placeholder-secondaryText/50 focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-secondaryText mb-1.5">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-secondaryText">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete={isRegister ? 'new-password' : 'current-password'}
                  className="block w-full pl-9 pr-10 py-2 text-xs bg-elevated/50 border border-border rounded-lg text-primaryText placeholder-secondaryText/50 focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-secondaryText hover:text-primaryText"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {isRegister && (
              <div>
                <label className="block text-xs font-medium text-secondaryText mb-1.5">
                  Confirm Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-secondaryText">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    autoComplete="new-password"
                    className="block w-full pl-9 pr-3 py-2 text-xs bg-elevated/50 border border-border rounded-lg text-primaryText placeholder-secondaryText/50 focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent"
                  />
                </div>
              </div>
            )}

            {!isRegister && (
              <div className="flex items-center justify-between text-xs pt-1">
                <label className="flex items-center gap-2 cursor-pointer text-secondaryText hover:text-primaryText">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded border-border text-accent focus:ring-accent/40 bg-elevated"
                  />
                  <span>Remember me for 30 days</span>
                </label>
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              size="md"
              loading={loading}
              className="w-full mt-2 font-semibold"
            >
              {isRegister ? 'Complete Registration' : 'Sign In'}
            </Button>
          </form>

          {/* Quick Demo Credentials Access for Evaluators */}
          <div className="mt-6 pt-5 border-t border-border/70">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-medium text-secondaryText uppercase tracking-wider">
                Capstone Evaluation
              </span>
              <span className="text-[10px] bg-success/15 text-success font-medium px-1.5 py-0.5 rounded">
                Pre-seeded
              </span>
            </div>
            <button
              type="button"
              onClick={handleFillDemo}
              className="w-full py-2 px-3 rounded-lg bg-elevated/50 hover:bg-elevated border border-border text-xs text-primaryText flex items-center justify-between transition-colors group"
            >
              <div className="text-left">
                <p className="font-semibold text-accent group-hover:underline">Use Demo Account</p>
                <p className="text-[11px] text-secondaryText">demo@spendwise.com / SpendWise@123</p>
              </div>
              <ArrowRight className="w-4 h-4 text-secondaryText group-hover:text-accent transition-colors" />
            </button>
          </div>
        </div>

        <div className="mt-6 text-center text-xs text-secondaryText flex items-center justify-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-success" />
          <span>Protected with bcrypt hashing and JWT session tokens</span>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;
