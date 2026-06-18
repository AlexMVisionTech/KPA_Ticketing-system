import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, ArrowRight, Layers, Zap, BarChart3, Users, Bot } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import api from '../../services/api';
import SocialAuthButtons from '../../components/auth/SocialAuthButtons';
import TrustBadges from '../../components/auth/TrustBadges';

const LoginPage: React.FC = () => {
  const { login } = useAuthStore();
  const navigate = useNavigate();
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
      const loggedInUser = response.data.user;
      login(response.data.access_token, loggedInUser);
      navigate(loggedInUser.role?.name === 'Admin' ? '/admin' : '/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Invalid email or password');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-split-layout">
      {/* ─── Left Panel: Dark branding ─── */}
      <div className="auth-left-panel">
        {/* Background decorations */}
        <div className="auth-orb w-96 h-96 -top-20 -left-20" />
        <div className="auth-orb w-64 h-64 bottom-20 right-10" />
        
        <div className="relative z-10 flex flex-col justify-between w-full p-10 xl:p-14">
          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-brand-600 flex items-center justify-center shadow-lg shadow-brand-500/25">
              <Layers size={18} className="text-white" />
            </div>
            <span className="text-white font-bold text-lg tracking-tight">EnterpriseDesk</span>
          </div>

          {/* Terminal Mockup */}
          <div className="my-8 animate-slide-up">
            <div className="terminal-mockup max-w-md">
              <div className="terminal-header">
                <div className="terminal-dot terminal-dot-red" />
                <div className="terminal-dot terminal-dot-yellow" />
                <div className="terminal-dot terminal-dot-green" />
                <span className="text-slate-400 text-xs ml-3 font-medium">EnterpriseDesk — Dashboard</span>
              </div>
              <div className="divide-y divide-slate-800/50">
                <div className="terminal-row">
                  <div className="flex items-center gap-3">
                    <span className="text-slate-400 text-xs font-mono">TKT-4821</span>
                    <span className="text-slate-200 text-sm">Database connection timeout</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-xs font-bold bg-red-500/20 text-red-400 border border-red-500/30">Critical</span>
                    <span className="px-2 py-0.5 rounded text-xs font-bold bg-blue-500/20 text-blue-400 border border-blue-500/30">In Progress</span>
                  </div>
                </div>
                <div className="terminal-row">
                  <div className="flex items-center gap-3">
                    <span className="text-slate-400 text-xs font-mono">TKT-4822</span>
                    <span className="text-slate-200 text-sm">Password reset not working</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-xs font-bold bg-orange-500/20 text-orange-400 border border-orange-500/30">High</span>
                    <span className="px-2 py-0.5 rounded text-xs font-bold bg-slate-500/20 text-slate-400 border border-slate-500/30">Open</span>
                  </div>
                </div>
                <div className="terminal-row">
                  <div className="flex items-center gap-3">
                    <span className="text-slate-400 text-xs font-mono">TKT-4823</span>
                    <span className="text-slate-200 text-sm">VPN access request for new hire</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-xs font-bold bg-yellow-500/20 text-yellow-400 border border-yellow-500/30">Medium</span>
                    <span className="px-2 py-0.5 rounded text-xs font-bold bg-green-500/20 text-green-400 border border-green-500/30">Resolved</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Headline */}
          <div className="space-y-6">
            <div>
              <h1 className="text-4xl xl:text-5xl font-extrabold text-white leading-tight tracking-tight">
                Transform Support Into{' '}
                <span className="bg-gradient-to-r from-brand-400 to-blue-400 bg-clip-text text-transparent">
                  Exceptional Service
                </span>
              </h1>
              <p className="mt-4 text-slate-400 text-base leading-relaxed max-w-md">
                Manage tickets, incidents, requests, and customer interactions from one
                intelligent platform designed for modern organizations.
              </p>
            </div>

            {/* Feature badges */}
            <div className="grid grid-cols-2 gap-x-8 gap-y-3">
              {[
                { icon: <Zap size={14} />, label: 'Smart Ticket Routing' },
                { icon: <BarChart3 size={14} />, label: 'SLA Monitoring' },
                { icon: <Bot size={14} />, label: 'AI-Powered Classification' },
                { icon: <Users size={14} />, label: 'Team Collaboration' },
              ].map((feature) => (
                <div key={feature.label} className="flex items-center gap-2.5">
                  <div className="w-5 h-5 rounded-full bg-green-500/20 flex items-center justify-center">
                    <div className="w-1.5 h-1.5 rounded-full bg-green-400" />
                  </div>
                  <span className="text-slate-300 text-sm font-medium">{feature.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ─── Right Panel: Login Form ─── */}
      <div className="auth-right-panel">
        <div className="auth-card animate-slide-in-right">
          {/* Header */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Welcome Back</h2>
            <p className="mt-1.5 text-sm text-slate-500">
              Sign in to continue managing your support operations.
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
              <label htmlFor="login-email" className="block text-sm font-semibold text-slate-700 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail size={18} className="auth-input-icon" />
                <input
                  id="login-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="auth-input"
                  autoComplete="email"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="login-password" className="block text-sm font-semibold text-slate-700">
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
                  id="login-password"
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
              id="login-submit"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  Sign In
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
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
