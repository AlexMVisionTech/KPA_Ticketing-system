import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowRight, ArrowLeft, KeyRound, Shield, Clock, RefreshCw, FileText, Layers } from 'lucide-react';

const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    // Simulate API call (backend endpoint not yet implemented)
    setTimeout(() => {
      setIsSubmitted(true);
      setIsLoading(false);
    }, 1500);
  };

  return (
    <div className="auth-split-layout">
      {/* ─── Left Panel: Blue gradient ─── */}
      <div className="auth-left-panel-blue">
        <div className="auth-orb w-96 h-96 -top-20 -left-20 opacity-20" />
        <div className="auth-orb w-64 h-64 bottom-20 right-10 opacity-15" />

        <div className="relative z-10 flex flex-col items-center justify-center w-full p-10 xl:p-14 text-center">
          {/* Key Icon */}
          <div className="mb-6 animate-float">
            <div className="relative">
              {/* Secure badge */}
              <div className="absolute -top-8 left-1/2 -translate-x-1/2">
                <div className="px-3 py-1 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 text-white text-xs font-medium flex items-center gap-1.5">
                  <Shield size={12} />
                  Secure
                </div>
              </div>
              
              <div className="w-28 h-28 rounded-3xl bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center shadow-2xl">
                <KeyRound size={48} className="text-white" />
              </div>

              {/* Encrypted badge */}
              <div className="absolute -bottom-6 left-1/2 -translate-x-1/2">
                <div className="px-3 py-1 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 text-white text-xs font-medium flex items-center gap-1.5 whitespace-nowrap">
                  <Shield size={12} />
                  Encrypted
                </div>
              </div>
            </div>
          </div>

          {/* Heading */}
          <div className="mt-12 space-y-4">
            <h1 className="text-3xl xl:text-4xl font-extrabold text-white leading-tight tracking-tight">
              Secure Account Recovery
            </h1>
            <p className="text-blue-100/80 text-sm leading-relaxed max-w-sm mx-auto">
              We use enterprise-grade security protocols to verify your identity and help
              you regain access to your account safely.
            </p>
          </div>

          {/* Security features */}
          <div className="mt-10 space-y-3 text-left max-w-xs">
            {[
              { icon: <Mail size={14} />, text: 'Identity verification via email' },
              { icon: <Clock size={14} />, text: 'Encrypted reset link valid for 15 minutes' },
              { icon: <RefreshCw size={14} />, text: 'Automatic session invalidation on reset' },
              { icon: <FileText size={14} />, text: 'Security event logged for your protection' },
            ].map((item) => (
              <div key={item.text} className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full bg-green-400/20 flex items-center justify-center flex-shrink-0">
                  <div className="w-1.5 h-1.5 rounded-full bg-green-400" />
                </div>
                <span className="text-blue-100/90 text-sm">{item.text}</span>
              </div>
            ))}
          </div>

          {/* Logo at bottom */}
          <div className="mt-12 flex items-center gap-2.5 opacity-60">
            <div className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center">
              <Layers size={16} className="text-white" />
            </div>
            <span className="text-white font-bold text-sm tracking-tight">ServiceDesk Pro</span>
          </div>
        </div>
      </div>

      {/* ─── Right Panel: Reset Form ─── */}
      <div className="auth-right-panel">
        <div className="auth-card animate-slide-in-right">
          {!isSubmitted ? (
            <>
              {/* Back link */}
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-700 transition-colors mb-8"
              >
                <ArrowLeft size={16} />
                Back to Sign In
              </Link>

              {/* Icon */}
              <div className="w-12 h-12 rounded-xl bg-brand-50 border border-brand-200 flex items-center justify-center mb-6">
                <KeyRound size={22} className="text-brand-600" />
              </div>

              {/* Header */}
              <div className="mb-8">
                <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Reset Password</h2>
                <p className="mt-1.5 text-sm text-slate-500">
                  Enter your work email and we'll send you a secure reset link.
                </p>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label htmlFor="reset-email" className="block text-sm font-semibold text-slate-700 mb-1.5">
                    Work Email Address
                  </label>
                  <div className="relative">
                    <Mail size={18} className="auth-input-icon" />
                    <input
                      id="reset-email"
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

                <button
                  type="submit"
                  disabled={isLoading}
                  className="btn-gradient"
                  id="reset-password-submit"
                >
                  {isLoading ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      Send Reset Link
                      <ArrowRight size={16} />
                    </>
                  )}
                </button>
              </form>
            </>
          ) : (
            /* Success state */
            <div className="text-center animate-slide-up">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-green-50 border border-green-200 flex items-center justify-center mb-6">
                <Mail size={28} className="text-green-600" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Check Your Email</h2>
              <p className="mt-2 text-sm text-slate-500">
                We've sent a password reset link to
              </p>
              <div className="mt-3 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-700">
                <Mail size={14} className="text-brand-500" />
                {email}
              </div>
              <p className="mt-4 text-xs text-slate-400">
                The link will expire in <span className="text-brand-600 font-semibold">15 minutes</span>.
              </p>

              <div className="mt-8 space-y-3">
                <button
                  onClick={() => setIsSubmitted(false)}
                  className="w-full py-2.5 px-4 rounded-xl text-sm font-semibold border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  Resend Reset Link
                </button>
                <Link
                  to="/login"
                  className="block text-center text-sm font-medium text-slate-500 hover:text-slate-700 transition-colors"
                >
                  ← Back to Sign In
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
