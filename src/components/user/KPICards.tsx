import { ClipboardList, Clock, Zap, CheckCircle2, AlertTriangle } from 'lucide-react';
import type { UserTask } from '../../types/userDashboard';

interface KPICardsProps {
  tasks: UserTask[];
}

export function KPICards({ tasks }: KPICardsProps) {
  const total = tasks.length;
  const pending = tasks.filter(t => t.status === 'Pending').length;
  const inProgress = tasks.filter(t => ['In Progress', 'Waiting for Information', 'Accepted'].includes(t.status)).length;
  const completed = tasks.filter(t => t.status === 'Completed').length;
  const escalated = tasks.filter(t => t.status === 'Escalated').length;

  const cards = [
    {
      label: 'Total Assigned',
      value: total,
      icon: ClipboardList,
      iconBg: 'bg-blue-50 dark:bg-blue-950/50',
      iconColor: 'text-blue-600 dark:text-blue-400',
      border: 'border-l-blue-500',
      trend: 'All active tasks',
    },
    {
      label: 'Pending',
      value: pending,
      icon: Clock,
      iconBg: 'bg-slate-50 dark:bg-slate-800/50',
      iconColor: 'text-slate-500 dark:text-slate-400',
      border: 'border-l-slate-400',
      trend: 'Awaiting action',
    },
    {
      label: 'In Progress',
      value: inProgress,
      icon: Zap,
      iconBg: 'bg-orange-50 dark:bg-orange-950/50',
      iconColor: 'text-orange-600 dark:text-orange-400',
      border: 'border-l-orange-500',
      trend: 'Currently active',
    },
    {
      label: 'Completed',
      value: completed,
      icon: CheckCircle2,
      iconBg: 'bg-green-50 dark:bg-green-950/50',
      iconColor: 'text-green-600 dark:text-green-400',
      border: 'border-l-green-500',
      trend: 'This period',
    },
    {
      label: 'Escalated',
      value: escalated,
      icon: AlertTriangle,
      iconBg: 'bg-red-50 dark:bg-red-950/50',
      iconColor: 'text-red-600 dark:text-red-400',
      border: 'border-l-red-500',
      trend: escalated > 0 ? 'Requires attention' : 'All clear',
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className={`bg-white dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700/60 border-l-4 ${card.border} p-4 hover:shadow-md dark:hover:shadow-slate-900/30 transition-shadow`}
          >
            <div className="flex items-start justify-between mb-3">
              <div className={`p-2 rounded-lg ${card.iconBg}`}>
                <Icon size={16} className={card.iconColor} />
              </div>
            </div>
            <div className="text-2xl font-bold text-slate-900 dark:text-white font-mono">{card.value}</div>
            <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 mt-1">{card.label}</div>
            <div className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">{card.trend}</div>
          </div>
        );
      })}
    </div>
  );
}
