import React from 'react';
import { Shield, Lock, CheckCircle } from 'lucide-react';

const TrustBadges: React.FC = () => {
  return (
    <div className="flex items-center justify-center gap-6 mt-6">
      <div className="trust-badge">
        <div className="w-8 h-8 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center">
          <Shield size={14} className="text-slate-500" />
        </div>
        <span className="text-center leading-tight">
          Enterprise<br />Security
        </span>
      </div>
      <div className="trust-badge">
        <div className="w-8 h-8 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center">
          <Lock size={14} className="text-slate-500" />
        </div>
        <span className="text-center leading-tight">
          End-to-End<br />Encrypted
        </span>
      </div>
      <div className="trust-badge">
        <div className="w-8 h-8 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center">
          <CheckCircle size={14} className="text-slate-500" />
        </div>
        <span className="text-center leading-tight">
          GDPR<br />Compliant
        </span>
      </div>
    </div>
  );
};

export default TrustBadges;
