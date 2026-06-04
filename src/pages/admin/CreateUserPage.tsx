import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User, Mail, Phone, Building2, Briefcase, Lock, Eye, EyeOff, ArrowRight,
  Layers, Zap, Clock, Users, Bot, BarChart3, CheckCircle
} from 'lucide-react';
import api from '../../services/api';

interface FormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  organization: string;
  department: string;
  jobTitle: string;
  role: string;
  password: string;
  confirmPassword: string;
  agreeTerms: boolean;
  agreePrivacy: boolean;
  optNewsletter: boolean;
}

const CreateUserPage: React.FC = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [form, setForm] = useState<FormData>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    organization: '',
    department: '',
    jobTitle: '',
    role: '',
    password: '',
    confirmPassword: '',
    agreeTerms: false,
    agreePrivacy: false,
    optNewsletter: false,
  });

  const updateField = (field: keyof FormData, value: string | boolean) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (!form.agreeTerms || !form.agreePrivacy) {
      setError('You must agree to the Terms & Conditions and Privacy Policy.');
      return;
    }

    if (!form.role) {
      setError('Please select a role for this user.');
      return;
    }

    setIsLoading(true);
    try {
      await api.post('/auth/register', {
        first_name: form.firstName,
        last_name: form.lastName,
        email: form.email,
        password: form.password,
        role_id: form.role,
      });
      setSuccess(true);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to create user account.');
    } finally {
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <div className="auth-split-layout">
        {/* Left panel */}
        <LeftPanel />

        {/* Right panel - success */}
        <div className="auth-right-panel">
          <div className="auth-card text-center animate-slide-up">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-green-50 border border-green-200 flex items-center justify-center mb-6">
              <CheckCircle size={32} className="text-green-500" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900">User Created Successfully</h2>
            <p className="mt-2 text-sm text-slate-500">
              The account for <span className="font-semibold text-slate-700">{form.email}</span> has been created.
              They will receive a verification email to activate their account.
            </p>
            <div className="mt-8 space-y-3">
              <button
                onClick={() => {
                  setSuccess(false);
                  setForm({
                    firstName: '', lastName: '', email: '', phone: '',
                    organization: '', department: '', jobTitle: '', role: '',
                    password: '', confirmPassword: '',
                    agreeTerms: false, agreePrivacy: false, optNewsletter: false,
                  });
                }}
                className="btn-gradient"
              >
                Create Another User
                <ArrowRight size={16} />
              </button>
              <button
                onClick={() => navigate('/dashboard')}
                className="w-full py-2.5 px-4 rounded-xl text-sm font-semibold border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors"
              >
                Back to Dashboard
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-split-layout">
      {/* Left panel */}
      <LeftPanel />

      {/* ─── Right Panel: Create User Form ─── */}
      <div className="auth-right-panel !items-start overflow-y-auto">
        <div className="w-full max-w-lg py-8 animate-slide-in-right">
          {/* Header */}
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Create User Account</h2>
            <p className="mt-1.5 text-sm text-slate-500">
              Set up a new user account and start managing support operations today.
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
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Row: Full Name + Work Email */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="create-first-name" className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Full Name
                </label>
                <div className="relative">
                  <User size={18} className="auth-input-icon" />
                  <input
                    id="create-first-name"
                    type="text"
                    required
                    value={form.firstName}
                    onChange={(e) => updateField('firstName', e.target.value)}
                    placeholder="John Smith"
                    className="auth-input"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="create-email" className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Work Email
                </label>
                <div className="relative">
                  <Mail size={18} className="auth-input-icon" />
                  <input
                    id="create-email"
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    placeholder="name@company.com"
                    className="auth-input"
                  />
                </div>
              </div>
            </div>

            {/* Row: Organization + Phone */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="create-org" className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Organization Name
                </label>
                <div className="relative">
                  <Building2 size={18} className="auth-input-icon" />
                  <input
                    id="create-org"
                    type="text"
                    value={form.organization}
                    onChange={(e) => updateField('organization', e.target.value)}
                    placeholder="Acme Corp"
                    className="auth-input"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="create-phone" className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Phone Number
                </label>
                <div className="relative">
                  <Phone size={18} className="auth-input-icon" />
                  <input
                    id="create-phone"
                    type="tel"
                    value={form.phone}
                    onChange={(e) => updateField('phone', e.target.value)}
                    placeholder="+1 (555) 000-0000"
                    className="auth-input"
                  />
                </div>
              </div>
            </div>

            {/* Row: Department + Job Title */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="create-dept" className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Department
                </label>
                <div className="relative">
                  <Building2 size={18} className="auth-input-icon" />
                  <input
                    id="create-dept"
                    type="text"
                    value={form.department}
                    onChange={(e) => updateField('department', e.target.value)}
                    placeholder="IT / Support"
                    className="auth-input"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="create-job" className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Job Title
                </label>
                <div className="relative">
                  <Briefcase size={18} className="auth-input-icon" />
                  <input
                    id="create-job"
                    type="text"
                    value={form.jobTitle}
                    onChange={(e) => updateField('jobTitle', e.target.value)}
                    placeholder="Support Engineer"
                    className="auth-input"
                  />
                </div>
              </div>
            </div>

            {/* Role */}
            <div>
              <label htmlFor="create-role" className="block text-sm font-semibold text-slate-700 mb-1.5">
                Role
              </label>
              <div className="relative">
                <Users size={18} className="auth-input-icon" />
                <select
                  id="create-role"
                  value={form.role}
                  onChange={(e) => updateField('role', e.target.value)}
                  className="auth-input appearance-none cursor-pointer"
                  required
                >
                  <option value="" disabled>Select your role...</option>
                  <option value="admin">Admin</option>
                  <option value="agent">Agent</option>
                  <option value="client">Client</option>
                </select>
                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                  <svg className="w-4 h-4 text-slate-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Row: Password + Confirm */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="create-password" className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock size={18} className="auth-input-icon" />
                  <input
                    id="create-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    value={form.password}
                    onChange={(e) => updateField('password', e.target.value)}
                    placeholder="Create password"
                    className="auth-input pr-11"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              <div>
                <label htmlFor="create-confirm-password" className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock size={18} className="auth-input-icon" />
                  <input
                    id="create-confirm-password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    value={form.confirmPassword}
                    onChange={(e) => updateField('confirmPassword', e.target.value)}
                    placeholder="Repeat password"
                    className="auth-input pr-11"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                    tabIndex={-1}
                  >
                    {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
            </div>

            {/* Agreements */}
            <div className="space-y-3 pt-1">
              <label className="flex items-center gap-2.5 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={form.agreeTerms}
                  onChange={(e) => updateField('agreeTerms', e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                />
                <span className="text-sm text-slate-600 group-hover:text-slate-800 transition-colors">
                  I agree to the <a href="#" className="text-brand-600 hover:underline font-medium">Terms & Conditions</a>
                </span>
              </label>
              <label className="flex items-center gap-2.5 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={form.agreePrivacy}
                  onChange={(e) => updateField('agreePrivacy', e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                />
                <span className="text-sm text-slate-600 group-hover:text-slate-800 transition-colors">
                  I accept the <a href="#" className="text-brand-600 hover:underline font-medium">Privacy Policy</a>
                </span>
              </label>
              <label className="flex items-center gap-2.5 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={form.optNewsletter}
                  onChange={(e) => updateField('optNewsletter', e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                />
                <span className="text-sm text-slate-600 group-hover:text-slate-800 transition-colors">
                  Send me product updates and news
                </span>
              </label>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading}
              className="btn-gradient"
              id="create-user-submit"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  Create Account
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          {/* Social auth */}
          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200" />
              </div>
              <div className="relative flex justify-center text-xs">
                <span className="px-4 bg-white text-slate-400 font-medium uppercase tracking-wider">
                  Or continue with
                </span>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-center gap-4 text-sm text-slate-500">
              <button className="hover:text-slate-700 transition-colors font-medium">Continue with Google</button>
              <span className="text-slate-300">·</span>
              <button className="hover:text-slate-700 transition-colors font-medium">Continue with Microsoft</button>
              <span className="text-slate-300">·</span>
              <button className="hover:text-slate-700 transition-colors font-medium">Continue with GitHub</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ─── Left Panel Component ─── */
const LeftPanel: React.FC = () => (
  <div className="auth-left-panel">
    <div className="auth-orb w-96 h-96 -top-20 -left-20" />
    <div className="auth-orb w-64 h-64 bottom-20 right-10" />

    <div className="relative z-10 flex flex-col justify-between w-full p-10 xl:p-14">
      {/* Logo */}
      <div className="flex items-center gap-2.5">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-brand-600 flex items-center justify-center shadow-lg shadow-brand-500/25">
          <Layers size={18} className="text-white" />
        </div>
        <span className="text-white font-bold text-lg tracking-tight">ServiceDesk Pro</span>
      </div>

      {/* Ticket Lifecycle */}
      <div className="my-8 animate-slide-up">
        <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">Ticket Lifecycle</div>
        <div className="flex items-center gap-1">
          {['Customer', 'Ticket', 'Agent', 'Resolution'].map((step, i) => (
            <React.Fragment key={step}>
              <div
                className={`flex-1 py-2 rounded-full text-center text-xs font-bold ${
                  i === 2
                    ? 'bg-green-500 text-white'
                    : 'bg-slate-700/60 text-slate-300'
                }`}
              >
                {step}
              </div>
              {i < 3 && (
                <div className="w-3 flex items-center justify-center">
                  <div className="w-2 h-0.5 bg-slate-600" />
                </div>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Headline */}
      <div className="space-y-4">
        <h1 className="text-3xl xl:text-4xl font-extrabold text-white leading-tight tracking-tight">
          Everything your team needs to deliver{' '}
          <span className="bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent">
            great support
          </span>
        </h1>
        <p className="text-slate-400 text-sm leading-relaxed max-w-md">
          Join 12,000+ organizations using ServiceDesk Pro to manage support operations.
        </p>
      </div>

      {/* Feature cards */}
      <div className="mt-8 grid grid-cols-2 gap-3">
        {[
          { icon: <Zap size={16} />, title: 'Smart Ticket Management', desc: 'Automatically organize and prioritize requests.' },
          { icon: <BarChart3 size={16} />, title: 'Workflow Automation', desc: 'Reduce repetitive and manual work.' },
          { icon: <Clock size={16} />, title: 'SLA Tracking', desc: 'Ensure your commitments are met.' },
          { icon: <Users size={16} />, title: 'Real-Time Collaboration', desc: 'Teams work together effortlessly.' },
          { icon: <Bot size={16} />, title: 'AI Assistance', desc: 'Automatic categorization and recommendations.' },
          { icon: <BarChart3 size={16} />, title: 'Analytics Dashboard', desc: 'Track support performance in real-time.' },
        ].map((feature) => (
          <div key={feature.title} className="feature-card">
            <div className="w-8 h-8 rounded-lg bg-brand-500/20 flex items-center justify-center text-brand-400 mb-2">
              {feature.icon}
            </div>
            <h3 className="text-white font-semibold text-xs">{feature.title}</h3>
            <p className="text-slate-400 text-xs mt-0.5">{feature.desc}</p>
          </div>
        ))}
      </div>

      {/* Footer stats */}
      <div className="mt-8 flex items-center gap-6 text-xs text-slate-500">
        <span>12,000+ organizations</span>
        <span>•</span>
        <span>99.9% uptime SLA</span>
        <span>•</span>
        <span>SOC 2 Type II</span>
      </div>
    </div>
  </div>
);

export default CreateUserPage;
