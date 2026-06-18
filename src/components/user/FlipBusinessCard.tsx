import { useState } from 'react';
import type { ReactNode } from 'react';
import { Mail, Phone, Globe, MapPin, Building2, Linkedin, RefreshCw } from 'lucide-react';
import type { DashboardUser } from '../../types/userDashboard';

interface FlipBusinessCardProps {
  user: DashboardUser;
}

export function FlipBusinessCard({ user }: FlipBusinessCardProps) {
  const [flipped, setFlipped] = useState(false);

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
        <RefreshCw size={12} />
        <span>Click the card to flip</span>
      </div>

      <div
        className="relative cursor-pointer select-none"
        style={{ width: 340, height: 200, perspective: 1000 }}
        onClick={() => setFlipped(f => !f)}
        role="button"
        tabIndex={0}
        onKeyDown={e => e.key === 'Enter' && setFlipped(f => !f)}
        aria-label="Flip business card"
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            transformStyle: 'preserve-3d',
            transition: 'transform 0.7s cubic-bezier(0.4, 0.2, 0.2, 1)',
            transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
          }}
        >
          {/* FRONT */}
          <div
            style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
            className="absolute inset-0 rounded-2xl overflow-hidden shadow-2xl shadow-blue-900/30"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900" />
            <div
              className="absolute inset-0 opacity-[0.04]"
              style={{
                backgroundImage:
                  'linear-gradient(rgba(255,255,255,0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.4) 1px, transparent 1px)',
                backgroundSize: '24px 24px',
              }}
            />
            <div className="absolute -top-12 -right-12 w-40 h-40 bg-blue-600/20 rounded-full blur-3xl" />
            <div className="absolute -bottom-8 -left-8 w-32 h-32 bg-blue-400/10 rounded-full blur-2xl" />

            <div className="relative z-10 h-full flex flex-col justify-between p-6">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center shadow-sm shadow-blue-900/50">
                    <Building2 size={15} className="text-white" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white leading-tight">EnterpriseDesk</div>
                    <div className="text-[9px] text-blue-300/70 leading-tight uppercase tracking-widest">Task Management</div>
                  </div>
                </div>
                <div className="px-2 py-1 bg-blue-600/20 border border-blue-500/30 rounded-md">
                  <span className="text-[9px] font-semibold text-blue-300 uppercase tracking-wider">{user.department.slice(0, 12)}</span>
                </div>
              </div>

              <div>
                <div className="text-xl font-bold text-white tracking-tight">{user.name}</div>
                <div className="text-xs text-blue-300 mt-0.5 font-medium">{user.position}</div>
                <div className="flex items-center gap-1.5 mt-3">
                  <div className="w-12 h-px bg-blue-500/40" />
                  <div className="w-2 h-2 rounded-full bg-blue-500/60" />
                  <div className="w-4 h-px bg-blue-500/20" />
                </div>
              </div>

              <div className="flex items-end justify-between">
                <div className="text-[10px] text-slate-400 font-mono">{user.email}</div>
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-sm font-bold text-white shadow-lg shadow-blue-900/40">
                  {user.avatar}
                </div>
              </div>
            </div>
          </div>

          {/* BACK */}
          <div
            style={{
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
              transform: 'rotateY(180deg)',
            }}
            className="absolute inset-0 rounded-2xl overflow-hidden shadow-2xl shadow-slate-900/40"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-white to-slate-50 dark:from-slate-800 dark:to-slate-900" />
            <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-gradient-to-b from-blue-500 to-blue-700" />
            <div
              className="absolute inset-0 opacity-[0.025] dark:opacity-[0.04]"
              style={{
                backgroundImage: 'radial-gradient(circle, #1d4ed8 1px, transparent 1px)',
                backgroundSize: '18px 18px',
              }}
            />
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-100/60 dark:bg-blue-900/20 rounded-full blur-2xl" />

            <div className="relative z-10 h-full flex flex-col justify-between pl-8 pr-6 py-5">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white">{user.name}</div>
                  <div className="text-[10px] text-blue-600 dark:text-blue-400 font-semibold mt-0.5">{user.position}</div>
                </div>
                <div className="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center text-xs font-bold text-white">
                  {user.avatar}
                </div>
              </div>

              <div className="space-y-2">
                <ContactRow icon={<Mail size={11} />} value={user.email} />
                <ContactRow icon={<Phone size={11} />} value="+1 (202) 555-0147" />
                <ContactRow icon={<Building2 size={11} />} value={`${user.department}, Enterprise`} />
                <ContactRow icon={<MapPin size={11} />} value="Enterprise Headquarters" />
                <ContactRow icon={<Globe size={11} />} value="enterprise.internal" />
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded bg-blue-100 dark:bg-blue-900/50 flex items-center justify-center">
                    <Linkedin size={11} className="text-blue-600 dark:text-blue-400" />
                  </div>
                </div>
                <div className="text-[9px] text-slate-400 dark:text-slate-500 font-mono uppercase tracking-widest">
                  {user.role}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={() => setFlipped(false)}
          className={`w-2 h-2 rounded-full transition-all ${!flipped ? 'bg-blue-600 scale-125' : 'bg-slate-300 dark:bg-slate-600'}`}
          aria-label="Show front"
        />
        <button
          onClick={() => setFlipped(true)}
          className={`w-2 h-2 rounded-full transition-all ${flipped ? 'bg-blue-600 scale-125' : 'bg-slate-300 dark:bg-slate-600'}`}
          aria-label="Show back"
        />
      </div>
    </div>
  );
}

function ContactRow({ icon, value }: { icon: ReactNode; value: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-blue-500 dark:text-blue-400 shrink-0">{icon}</span>
      <span className="text-[11px] text-slate-600 dark:text-slate-300 truncate">{value}</span>
    </div>
  );
}
