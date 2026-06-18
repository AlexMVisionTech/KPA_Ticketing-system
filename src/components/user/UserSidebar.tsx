import type { ReactNode } from 'react';
import {
  LayoutDashboard, Bell, BarChart2, AlertTriangle, CheckCircle2, Clock, ChevronRight,
  ClipboardList, Building2, X,
} from 'lucide-react';
import type { UserTask } from '../../types/userDashboard';

export type UserView = 'dashboard' | 'taskDetail' | 'notifications' | 'analytics';

interface UserSidebarProps {
  currentView: UserView;
  onNavigate: (view: UserView) => void;
  tasks: UserTask[];
  unreadCount: number;
  open: boolean;
  onClose: () => void;
  userRole: string;
}

const navItems = [
  { id: 'dashboard' as UserView, label: 'Dashboard', icon: LayoutDashboard },
  { id: 'notifications' as UserView, label: 'Notifications', icon: Bell, badge: true },
  { id: 'analytics' as UserView, label: 'My Analytics', icon: BarChart2 },
];

export function UserSidebar({ currentView, onNavigate, tasks, unreadCount, open, onClose, userRole }: UserSidebarProps) {
  const pending = tasks.filter(t => t.status === 'Pending').length;
  const inProgress = tasks.filter(t => t.status === 'In Progress').length;
  const escalated = tasks.filter(t => t.status === 'Escalated').length;
  const completed = tasks.filter(t => t.status === 'Completed').length;

  return (
    <>
      {/* Mobile overlay — click to close */}
      {open && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-30 lg:hidden"
          onClick={onClose}
          aria-label="Close sidebar"
        />
      )}

      <aside className={`
        fixed lg:relative inset-y-0 left-0 z-40 lg:z-auto
        w-64 bg-slate-900 dark:bg-slate-950 flex flex-col shrink-0
        transition-transform duration-200 ease-in-out lg:translate-x-0
        ${open ? 'translate-x-0' : '-translate-x-full'}
      `}>
        {/* Brand header */}
        <div className="flex items-center justify-between px-4 py-4 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-blue-700 flex items-center justify-center shadow-sm shadow-blue-900/50 shrink-0">
              <Building2 size={15} className="text-white" />
            </div>
            <div>
              <div className="text-sm font-bold text-white leading-tight tracking-tight">EnterpriseDesk</div>
              <div className="text-[10px] text-slate-500 leading-tight">Task Management</div>
            </div>
          </div>
          {/* Mobile close button */}
          <button
            onClick={onClose}
            className="p-1.5 rounded-md text-slate-500 hover:text-white hover:bg-slate-800 transition-colors lg:hidden"
            aria-label="Close sidebar"
          >
            <X size={15} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-4">
          <nav className="px-3 space-y-0.5">
            <div className="px-3 pb-2 pt-1">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Navigation</span>
            </div>
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = currentView === item.id || (item.id === 'dashboard' && currentView === 'taskDetail');
              return (
                <button
                  key={item.id}
                  onClick={() => onNavigate(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all group ${
                    active
                      ? 'bg-blue-600 text-white shadow-sm shadow-blue-900/30'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  <Icon size={16} className={active ? 'text-white' : 'text-slate-500 group-hover:text-white'} />
                  <span className="flex-1 text-left">{item.label}</span>
                  {item.badge && unreadCount > 0 && (
                    <span className="w-5 h-5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                  {active && <ChevronRight size={14} className="text-blue-200" />}
                </button>
              );
            })}
          </nav>

          <div className="mx-3 mt-6 mb-4">
            <div className="px-3 pb-2">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Task Status</span>
            </div>
            <div className="space-y-0.5">
              <StatusRow icon={<Clock size={13} className="text-slate-400" />} label="Pending" count={pending} color="text-slate-400" />
              <StatusRow icon={<ClipboardList size={13} className="text-orange-400" />} label="In Progress" count={inProgress} color="text-orange-400" />
              <StatusRow icon={<AlertTriangle size={13} className="text-red-400" />} label="Escalated" count={escalated} color="text-red-400" />
              <StatusRow icon={<CheckCircle2 size={13} className="text-green-400" />} label="Completed" count={completed} color="text-green-400" />
            </div>
          </div>
        </div>

        {/* Session info footer */}
        <div className="px-3 pb-4 border-t border-slate-800 pt-3">
          <div className="px-3 py-2.5 rounded-lg bg-slate-800/60 border border-slate-700/50">
            <div className="text-[10px] text-slate-500 font-medium uppercase tracking-wider mb-1.5">Active Session</div>
            <div className="flex items-center justify-between mb-0.5">
              <span className="text-xs text-slate-400">Role</span>
              <span className="text-xs font-semibold text-blue-400">{userRole}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400">Status</span>
              <span className="flex items-center gap-1 text-xs font-semibold text-green-400">
                <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                Online
              </span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}

function StatusRow({ icon, label, count, color }: { icon: ReactNode; label: string; count: number; color: string }) {
  return (
    <div className="flex items-center justify-between px-3 py-1.5 rounded-md hover:bg-slate-800/50 transition-colors cursor-default">
      <div className="flex items-center gap-2">
        {icon}
        <span className={`text-xs ${color}`}>{label}</span>
      </div>
      <span className="text-xs font-semibold text-slate-400">{count}</span>
    </div>
  );
}
