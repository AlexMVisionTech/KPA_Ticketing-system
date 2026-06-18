import { BarChart2, TrendingUp, Clock, AlertTriangle, CheckCircle2, Target, CreditCard } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { FlipBusinessCard } from './FlipBusinessCard';
import type { DashboardUser, UserTask } from '../../types/userDashboard';

interface UserAnalyticsProps {
  darkMode: boolean;
  user: DashboardUser;
  tasks: UserTask[];
}

const STATUS_COLORS: Record<string, string> = {
  'Pending': '#6b7280',
  'Accepted': '#2563eb',
  'In Progress': '#ea580c',
  'Waiting for Information': '#7c3aed',
  'Completed': '#16a34a',
  'Escalated': '#dc2626',
};

function computeAnalytics(tasks: UserTask[]) {
  const total = tasks.length;
  const now = new Date();
  const thisMonth = now.getMonth();
  const thisYear = now.getFullYear();

  const completedThisMonth = tasks.filter(t => {
    if (t.status !== 'Completed' || !t.resolvedAt) return false;
    const d = new Date(t.resolvedAt);
    return d.getMonth() === thisMonth && d.getFullYear() === thisYear;
  }).length;

  const resolvedTasks = tasks.filter(t => t.status === 'Completed' && t.resolvedAt);
  const avgResolutionDays =
    resolvedTasks.length > 0
      ? Math.round(
          (resolvedTasks.reduce((sum, t) => {
            const ms = new Date(t.resolvedAt!).getTime() - new Date(t.dateAssigned).getTime();
            return sum + ms / (1000 * 60 * 60 * 24);
          }, 0) /
            resolvedTasks.length) *
            10,
        ) / 10
      : 0;

  const escalated = tasks.filter(t => t.status === 'Escalated').length;
  const escalationRate = total > 0 ? Math.round((escalated / total) * 100) : 0;

  const completed = tasks.filter(t => t.status === 'Completed').length;
  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

  // Last 6 months trend
  const monthlyTrend = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(thisYear, thisMonth - (5 - i), 1);
    const m = d.getMonth();
    const y = d.getFullYear();
    const label = d.toLocaleString('en-US', { month: 'short' });
    const assigned = tasks.filter(t => {
      const ad = new Date(t.dateAssigned);
      return ad.getMonth() === m && ad.getFullYear() === y;
    }).length;
    const completedInMonth = tasks.filter(t => {
      if (!t.resolvedAt) return false;
      const rd = new Date(t.resolvedAt);
      return rd.getMonth() === m && rd.getFullYear() === y;
    }).length;
    return { month: label, assigned, completed: completedInMonth };
  });

  // Status distribution
  const counts: Record<string, number> = {};
  for (const t of tasks) counts[t.status] = (counts[t.status] ?? 0) + 1;
  const statusDistribution = Object.entries(counts)
    .filter(([, v]) => v > 0)
    .map(([name, value]) => ({ name, value, color: STATUS_COLORS[name] ?? '#94a3b8' }));

  // On-time: tickets not overdue at resolution (due_date >= resolved_at or no due_date)
  const onTimeCount = resolvedTasks.filter(t => {
    if (!t.dueDate || !t.resolvedAt) return true;
    return new Date(t.resolvedAt) <= new Date(t.dueDate);
  }).length;
  const onTimeRate = resolvedTasks.length > 0 ? Math.round((onTimeCount / resolvedTasks.length) * 100) : 100;

  // Workload capacity: active tasks as % of total (capped at 100)
  const active = tasks.filter(t => ['Accepted', 'In Progress', 'Waiting for Information'].includes(t.status)).length;
  const workloadCapacity = total > 0 ? Math.min(100, Math.round((active / total) * 100)) : 0;

  return { completedThisMonth, avgResolutionDays, escalationRate, completionRate, monthlyTrend, statusDistribution, onTimeRate, workloadCapacity };
}

export function UserAnalytics({ darkMode, user, tasks }: UserAnalyticsProps) {
  const tickColor = darkMode ? '#94a3b8' : '#64748b';
  const gridColor = darkMode ? '#1e293b' : '#f1f5f9';

  const stats = computeAnalytics(tasks);

  const now = new Date();
  const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);
  const dateRange = `${sixMonthsAgo.toLocaleString('en-US', { month: 'long' })} — ${now.toLocaleString('en-US', { month: 'long', year: 'numeric' })}`;

  const kpis = [
    { label: 'Completed This Month', value: stats.completedThisMonth, suffix: ' tasks', icon: CheckCircle2, color: 'text-green-600 dark:text-green-400', bg: 'bg-green-50 dark:bg-green-950/50', border: 'border-l-green-500' },
    { label: 'Avg. Resolution Time', value: stats.avgResolutionDays, suffix: ' days', icon: Clock, color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-50 dark:bg-blue-950/50', border: 'border-l-blue-500' },
    { label: 'Escalation Rate', value: stats.escalationRate, suffix: '%', icon: AlertTriangle, color: 'text-red-600 dark:text-red-400', bg: 'bg-red-50 dark:bg-red-950/50', border: 'border-l-red-500' },
    { label: 'Completion Rate', value: stats.completionRate, suffix: '%', icon: Target, color: 'text-orange-600 dark:text-orange-400', bg: 'bg-orange-50 dark:bg-orange-950/50', border: 'border-l-orange-500' },
  ];

  return (
    <div className="flex flex-col h-full overflow-y-auto p-6 space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-blue-50 dark:bg-blue-950/50 rounded-lg">
          <BarChart2 size={18} className="text-blue-600 dark:text-blue-400" />
        </div>
        <div>
          <h1 className="text-lg font-bold text-slate-900 dark:text-white">My Performance Analytics</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">{dateRange}</p>
        </div>
        <div className="ml-auto text-xs text-slate-400 dark:text-slate-500">
          {tasks.length} total task{tasks.length !== 1 ? 's' : ''}
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className={`bg-white dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700/60 border-l-4 ${kpi.border} p-4`}>
              <div className={`w-8 h-8 rounded-lg ${kpi.bg} flex items-center justify-center mb-3`}>
                <Icon size={15} className={kpi.color} />
              </div>
              <div className="text-2xl font-bold text-slate-900 dark:text-white font-mono">
                {kpi.value}{kpi.suffix}
              </div>
              <div className="text-xs font-medium text-slate-600 dark:text-slate-400 mt-1">{kpi.label}</div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700/60 p-5">
          <div className="flex items-center gap-2 mb-5">
            <TrendingUp size={14} className="text-slate-400" />
            <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">Tasks Assigned vs Completed</h3>
          </div>
          {tasks.length === 0 ? (
            <div className="flex items-center justify-center h-[220px] text-sm text-slate-400 dark:text-slate-500">No data yet</div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={stats.monthlyTrend} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis dataKey="month" tick={{ fill: tickColor, fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: tickColor, fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip contentStyle={{ backgroundColor: darkMode ? '#1e293b' : '#ffffff', border: darkMode ? '1px solid #334155' : '1px solid #e2e8f0', borderRadius: '8px', fontSize: '12px', color: darkMode ? '#e2e8f0' : '#1e293b' }} />
                <Bar dataKey="assigned" fill="#93c5fd" radius={[3, 3, 0, 0]} name="Assigned" />
                <Bar dataKey="completed" fill="#2563eb" radius={[3, 3, 0, 0]} name="Completed" />
              </BarChart>
            </ResponsiveContainer>
          )}
          <div className="flex items-center gap-4 mt-3">
            <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-blue-300 inline-block" /><span className="text-xs text-slate-500 dark:text-slate-400">Assigned</span></div>
            <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-blue-600 inline-block" /><span className="text-xs text-slate-500 dark:text-slate-400">Completed</span></div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700/60 p-5">
          <div className="flex items-center gap-2 mb-5">
            <Target size={14} className="text-slate-400" />
            <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">Current Task Distribution</h3>
          </div>
          {stats.statusDistribution.length === 0 ? (
            <div className="flex items-center justify-center h-[220px] text-sm text-slate-400 dark:text-slate-500">No data yet</div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={stats.statusDistribution} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={3} dataKey="value">
                  {stats.statusDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: darkMode ? '#1e293b' : '#ffffff', border: darkMode ? '1px solid #334155' : '1px solid #e2e8f0', borderRadius: '8px', fontSize: '12px', color: darkMode ? '#e2e8f0' : '#1e293b' }} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '11px', color: tickColor }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700/60 p-5">
        <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200 mb-4">Workload Summary</h3>
        <div className="space-y-3">
          {[
            { label: 'Task Completion Rate', value: stats.completionRate, color: 'bg-green-500' },
            { label: 'On-Time Delivery', value: stats.onTimeRate, color: 'bg-blue-500' },
            { label: 'Workload Capacity Used', value: stats.workloadCapacity, color: 'bg-orange-500' },
          ].map((item) => (
            <div key={item.label}>
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs text-slate-600 dark:text-slate-400">{item.label}</span>
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200 font-mono">{item.value}%</span>
              </div>
              <div className="h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                <div className={`h-full ${item.color} rounded-full`} style={{ width: `${item.value}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700/60 p-6">
        <div className="flex items-center gap-2 mb-6">
          <CreditCard size={15} className="text-slate-400" />
          <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">Digital Business Card</h3>
          <span className="ml-auto text-[10px] font-medium text-slate-400 dark:text-slate-500 bg-slate-100 dark:bg-slate-700 px-2 py-0.5 rounded">Click to flip</span>
        </div>
        <div className="flex justify-center">
          <FlipBusinessCard user={user} />
        </div>
      </div>
    </div>
  );
}
