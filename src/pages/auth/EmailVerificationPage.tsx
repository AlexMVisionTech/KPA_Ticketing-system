import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Mail, RotateCcw, ArrowLeft, Layers } from 'lucide-react';

const EmailVerificationPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const emailParam = searchParams.get('email') || 'john.smith@company.com';
  const [isResending, setIsResending] = useState(false);
  const [resent, setResent] = useState(false);

  const handleResend = () => {
    setIsResending(true);
    // Simulate API call
    setTimeout(() => {
      setIsResending(false);
      setResent(true);
      setTimeout(() => setResent(false), 3000);
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white flex flex-col items-center justify-center px-4 py-12">
      {/* Logo */}
      <div className="flex items-center gap-2.5 mb-10 animate-fade-in">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-brand-600 flex items-center justify-center shadow-lg shadow-brand-500/25">
          <Layers size={18} className="text-white" />
        </div>
        <span className="text-slate-900 font-bold text-lg tracking-tight">ServiceDesk Pro</span>
      </div>

      {/* Main Card */}
      <div className="verification-card animate-slide-up">
        <div className="p-8 sm:p-10 text-center">
          {/* Email Icon */}
          <div className="w-16 h-16 mx-auto rounded-2xl bg-brand-500 flex items-center justify-center mb-6 shadow-lg shadow-brand-500/30">
            <Mail size={28} className="text-white" />
          </div>

          {/* Heading */}
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Verify Your Email Address
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            We've sent a verification link to
          </p>

          {/* Email badge */}
          <div className="mt-3 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-50 border border-blue-200 text-sm font-semibold text-blue-700">
            <Mail size={14} />
            {emailParam}
          </div>

          {/* Expiry notice */}
          <p className="mt-4 text-xs text-slate-400">
            Click the link in the email to activate your account. The link will
            expire in <span className="text-red-500 font-semibold">24 hours</span>.
          </p>

          {/* Steps */}
          <div className="mt-8 mx-auto max-w-sm">
            <div className="text-left">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">
                What to do next
              </h3>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="step-number mt-0.5">1</div>
                  <p className="text-sm text-slate-600">
                    Check your email inbox at <span className="font-semibold text-slate-800">{emailParam}</span>
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="step-number mt-0.5">2</div>
                  <p className="text-sm text-slate-600">
                    Look for an email from <span className="font-semibold text-brand-600">noreply@servicedeskpro.com</span>
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="step-number mt-0.5">3</div>
                  <p className="text-sm text-slate-600">
                    Click the <span className="font-semibold text-slate-800">'Verify Email Address'</span> button in the email
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="step-number mt-0.5">4</div>
                  <p className="text-sm text-slate-600">
                    You'll be redirected to complete your setup
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="mt-8 space-y-3 max-w-xs mx-auto">
            <button
              onClick={handleResend}
              disabled={isResending}
              className="w-full py-2.5 px-4 rounded-xl text-sm font-semibold border border-slate-200 text-brand-600 hover:bg-brand-50 transition-all duration-200 flex items-center justify-center gap-2"
              id="resend-verification"
            >
              {isResending ? (
                <div className="w-4 h-4 border-2 border-brand-200 border-t-brand-600 rounded-full animate-spin" />
              ) : (
                <>
                  <RotateCcw size={16} />
                  Resend Verification Email
                </>
              )}
            </button>

            {resent && (
              <div className="text-xs text-green-600 font-medium animate-fade-in">
                ✓ Verification email resent successfully
              </div>
            )}

            <button
              className="w-full py-2.5 px-4 rounded-xl text-sm font-semibold border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors"
              id="change-email"
            >
              Change Email Address
            </button>

            <Link
              to="/login"
              className="block text-center text-sm font-medium text-slate-500 hover:text-slate-700 transition-colors mt-4"
            >
              <ArrowLeft size={14} className="inline mr-1" />
              Back to Sign In
            </Link>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-8 text-center text-xs text-slate-400 animate-fade-in">
        <p>
          Didn't receive the email? Check your spam folder or contact{' '}
          <a href="mailto:support@servicedeskpro.com" className="text-brand-500 hover:text-brand-600 font-medium">
            support@servicedeskpro.com
          </a>
        </p>
      </div>
    </div>
  );
};

export default EmailVerificationPage;
