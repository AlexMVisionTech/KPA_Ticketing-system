import React, { useState } from 'react';
import { Link, useNavigate, Navigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, ArrowRight, Layers, ShieldCheck, Settings, Users } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import api from '../../services/api';
import SocialAuthButtons from '../../components/auth/SocialAuthButtons';
import TrustBadges from '../../components/auth/TrustBadges';

const AdminLoginPage: React.FC = () => {
  const { login, isAuthenticated, user } = useAuthStore();
  const navigate = useNavigate();

  if (isAuthenticated && user?.role?.name === 'Admin') {
    return <Navigate to="/admin" replace />;
  }
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      const formData = new FormData();
      formData.append('username', email);
      formData.append('password', password);

      const response = await api.post('/auth/login', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      // Verify admin role
      const user = response.data.user;
      if (user.role?.name !== 'Admin') {
        setError('Access denied. Admin credentials required.');
        setIsLoading(false);
        return;
      }

      login(response.data.access_token, user);
      navigate('/admin');
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Invalid email or password');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-split-layout">
      {/* ─── Left Panel: Admin branding ─── */}
      <div className="auth-left-panel">
        <div className="auth-orb w-96 h-96 -top-20 -left-20" />
        <div className="auth-orb w-64 h-64 bottom-20 right-10" />

        <div className="relative z-10 flex flex-col justify-between w-full p-10 xl:p-14">
          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-brand-600 flex items-center justify-center shadow-lg shadow-brand-500/25">
              <Layers size={18} className="text-white" />
            </div>
            <span className="text-white font-bold text-lg tracking-tight">EnterpriseDesk</span>
            <span className="ml-2 px-2 py-0.5 text-xs font-bold bg-brand-500/20 text-brand-300 rounded-md border border-brand-500/30 uppercase tracking-wider">
              Admin
            </span>
          </div>

          {/* Admin Features */}
          <div className="my-8 animate-slide-up space-y-4">
            {[
              { icon: <ShieldCheck size={20} />, title: 'Full Access Control', desc: 'Manage roles, permissions, and user accounts across the platform.' },
              { icon: <Users size={20} />, title: 'User Onboarding', desc: 'Create and configure user accounts with appropriate roles and departments.' },
              { icon: <Settings size={20} />, title: 'System Configuration', desc: 'Configure workflows, SLA policies, and notification rules.' },
            ].map((feature) => (
              <div key={feature.title} className="feature-card flex items-start gap-4">
                <div className="w-10 h-10 rounded-lg bg-brand-500/20 flex items-center justify-center text-brand-400 flex-shrink-0">
                  {feature.icon}
                </div>
                <div>
                  <h3 className="text-white font-semibold text-sm">{feature.title}</h3>
                  <p className="text-slate-400 text-xs mt-0.5 leading-relaxed">{feature.desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Headline */}
          <div>
            <h1 className="text-4xl xl:text-5xl font-extrabold text-white leading-tight tracking-tight">
              Administration{' '}
              <span className="bg-gradient-to-r from-brand-400 to-blue-400 bg-clip-text text-transparent">
                Console
              </span>
            </h1>
            <p className="mt-4 text-slate-400 text-base leading-relaxed max-w-md">
              Access the admin portal to manage users, configure system settings, 
              and oversee support operations.
            </p>
          </div>
        </div>
      </div>

      {/* ─── Right Panel: Admin Login Form ─── */}
      <div className="auth-right-panel">
        <div className="auth-card animate-slide-in-right">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-3">
              <div className="px-2.5 py-1 rounded-lg bg-brand-50 border border-brand-200">
                <span className="text-xs font-bold text-brand-600 uppercase tracking-wider">Admin Portal</span>
              </div>
            </div>
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Admin Sign In</h2>
            <p className="mt-1.5 text-sm text-slate-500">
              Sign in with your administrator credentials to manage the platform.
            </p>
          </div>

          {/* Error */}
          {error && (
            <div className="mb-6 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm font-medium flex items-center gap-2">
              <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleLogin} className="space-y-5">
            {/* Email */}
            <div>
              <label htmlFor="admin-login-email" className="block text-sm font-semibold text-slate-700 mb-1.5">
                Admin Email Address
              </label>
              <div className="relative">
                <Mail size={18} className="auth-input-icon" />
                <input
                  id="admin-login-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@company.com"
                  className="auth-input"
                  autoComplete="email"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="admin-login-password" className="block text-sm font-semibold text-slate-700">
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-semibold text-brand-600 hover:text-brand-700 transition-colors"
                >
                  Forgot Password?
                </Link>
              </div>
              <div className="relative">
                <Lock size={18} className="auth-input-icon" />
                <input
                  id="admin-login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="auth-input pr-11"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Remember Me */}
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setRememberMe(!rememberMe)}
                className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all duration-200 ${
                  rememberMe
                    ? 'border-brand-500 bg-brand-500'
                    : 'border-slate-300 hover:border-slate-400'
                }`}
              >
                {rememberMe && (
                  <svg className="w-3 h-3 text-white" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                )}
              </button>
              <span className="text-sm text-slate-600">Remember me for 30 days</span>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading}
              className="btn-gradient"
              id="admin-login-submit"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  Sign In to Admin
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          {/* Social Auth */}
          <div className="mt-6">
            <SocialAuthButtons />
          </div>

          {/* Trust Badges */}
          <TrustBadges />

          {/* User portal link */}
          <div className="mt-6 text-center">
            <p className="text-sm text-slate-500">
              Not an admin?{' '}
              <Link to="/login" className="font-semibold text-brand-600 hover:text-brand-700 transition-colors">
                Sign in as user
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLoginPage;
