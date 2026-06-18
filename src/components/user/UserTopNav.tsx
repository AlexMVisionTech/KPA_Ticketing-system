import { Bell, Search, LogOut, ChevronDown, Moon, Sun, Building2, Menu, X, CreditCard } from 'lucide-react';
import type { DashboardUser, UserNotification } from '../../types/userDashboard';
import { useState, useEffect, useRef } from 'react';

interface UserTopNavProps {
  user: DashboardUser;
  darkMode: boolean;
  onToggleDark: () => void;
  notifications: UserNotification[];
  onViewNotifications: () => void;
  onViewDashboard: () => void;
  onViewAnalytics: () => void;
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
  onLogout: () => void;
}

export function UserTopNav({
  user, darkMode, onToggleDark, notifications, onViewNotifications, onViewDashboard,
  onViewAnalytics, sidebarOpen, onToggleSidebar, onLogout,
}: UserTopNavProps) {
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);
  const unread = notifications.filter(n => !n.read).length;

  useEffect(() => {
    if (!profileOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [profileOpen]);

  return (
    <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700/60 flex items-center px-4 gap-3 relative z-50 shrink-0 shadow-sm">
      {/* Mobile menu toggle */}
      <button
        onClick={onToggleSidebar}
        className="p-2 rounded-md text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors lg:hidden"
        aria-label="Toggle sidebar"
      >
        {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
      </button>

      {/* Brand */}
      <button onClick={onViewDashboard} className="flex items-center gap-2.5 shrink-0 group">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-blue-700 flex items-center justify-center shadow-sm shadow-blue-600/30 group-hover:shadow-blue-600/50 transition-all">
          <Building2 size={15} className="text-white" />
        </div>
        <div className="hidden sm:block">
          <div className="text-xs font-bold text-slate-900 dark:text-white leading-tight tracking-tight">EnterpriseDesk</div>
          <div className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">Task Management</div>
        </div>
      </button>

      <div className="hidden sm:block w-px h-6 bg-slate-200 dark:bg-slate-700 mx-1" />

      {/* Search */}
      <div className={`flex-1 max-w-sm relative transition-all duration-200 ${searchFocused ? 'max-w-lg' : ''}`}>
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          placeholder="Search tasks, IDs, keywords..."
          onFocus={() => setSearchFocused(true)}
          onBlur={() => setSearchFocused(false)}
          className="w-full pl-9 pr-4 py-2 text-sm bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 dark:focus:border-blue-500 transition-all"
        />
      </div>

      {/* Right actions */}
      <div className="flex items-center gap-1 ml-auto">
        {/* Theme toggle */}
        <button
          onClick={onToggleDark}
          className="p-2 rounded-md text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          title={darkMode ? 'Light mode' : 'Dark mode'}
        >
          {darkMode ? <Sun size={17} /> : <Moon size={17} />}
        </button>

        {/* Notifications */}
        <button
          onClick={onViewNotifications}
          className="relative p-2 rounded-md text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          aria-label={unread > 0 ? `${unread} unread notifications` : 'Notifications'}
        >
          <Bell size={17} />
          {unread > 0 && (
            <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 rounded-full text-white text-[9px] font-bold flex items-center justify-center ring-2 ring-white dark:ring-slate-900">
              {unread > 9 ? '9+' : unread}
            </span>
          )}
        </button>

        {/* Department badge */}
        <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-blue-50 dark:bg-blue-950/40 border border-blue-200/70 dark:border-blue-800/50">
          <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
          <span className="text-xs font-medium text-blue-700 dark:text-blue-300 max-w-[120px] truncate">{user.department}</span>
        </div>

        {/* Profile dropdown */}
        <div className="relative ml-1" ref={profileRef}>
          <button
            onClick={() => setProfileOpen(v => !v)}
            className="flex items-center gap-2 pl-2 pr-1.5 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors group"
          >
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white text-xs font-bold shadow-sm">
              {user.avatar}
            </div>
            <div className="hidden md:block text-left">
              <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 leading-tight">{user.name}</div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">{user.role}</div>
            </div>
            <ChevronDown
              size={12}
              className={`text-slate-400 transition-transform duration-150 ${profileOpen ? 'rotate-180' : ''}`}
            />
          </button>

          {profileOpen && (
            <div className="absolute right-0 top-full mt-2 w-56 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl shadow-slate-900/10 dark:shadow-slate-950/60 py-1.5 z-50 animate-in fade-in slide-in-from-top-1 duration-150">
              {/* Profile info */}
              <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-700/60">
                <div className="flex items-center gap-2.5 mb-2">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white text-sm font-bold shrink-0">
                    {user.avatar}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">{user.name}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 truncate">{user.email}</div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 px-2 py-1 bg-slate-50 dark:bg-slate-700/50 rounded-md">
                  <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
                  <span className="text-[10px] font-medium text-slate-600 dark:text-slate-300">{user.position}</span>
                </div>
              </div>

              {/* Menu items */}
              <div className="py-1">
                <button
                  onClick={() => { onViewAnalytics(); setProfileOpen(false); }}
                  className="w-full flex items-center gap-3 px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
                >
                  <CreditCard size={14} className="text-slate-400" />
                  My Business Card
                </button>
              </div>
              <div className="border-t border-slate-100 dark:border-slate-700/60 pt-1">
                <button
                  onClick={() => { onLogout(); setProfileOpen(false); }}
                  className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                >
                  <LogOut size={14} />
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
