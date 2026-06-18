import type { TaskStatus, TaskPriority } from '../../types/userDashboard';

const statusConfig: Record<TaskStatus, { label: string; className: string; dot: string }> = {
  'Pending': { label: 'Pending', className: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300 border border-gray-300 dark:border-gray-600', dot: 'bg-gray-500' },
  'Accepted': { label: 'Accepted', className: 'bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300 border border-blue-300 dark:border-blue-700', dot: 'bg-blue-600' },
  'In Progress': { label: 'In Progress', className: 'bg-orange-50 text-orange-700 dark:bg-orange-950 dark:text-orange-300 border border-orange-300 dark:border-orange-700', dot: 'bg-orange-500' },
  'Waiting for Information': { label: 'Waiting', className: 'bg-purple-50 text-purple-700 dark:bg-purple-950 dark:text-purple-300 border border-purple-300 dark:border-purple-700', dot: 'bg-purple-600' },
  'Completed': { label: 'Completed', className: 'bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-300 border border-green-300 dark:border-green-700', dot: 'bg-green-600' },
  'Escalated': { label: 'Escalated', className: 'bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300 border border-red-300 dark:border-red-700', dot: 'bg-red-600' },
};

const priorityConfig: Record<TaskPriority, { label: string; className: string; dot: string }> = {
  'Low': { label: 'Low', className: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400', dot: 'bg-slate-400' },
  'Medium': { label: 'Medium', className: 'bg-yellow-50 text-yellow-700 dark:bg-yellow-950 dark:text-yellow-400', dot: 'bg-yellow-500' },
  'High': { label: 'High', className: 'bg-orange-50 text-orange-700 dark:bg-orange-950 dark:text-orange-400', dot: 'bg-orange-500' },
  'Critical': { label: 'Critical', className: 'bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-400', dot: 'bg-red-600' },
};

export function StatusBadge({ status }: { status: TaskStatus }) {
  const cfg = statusConfig[status];
  return (
    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-medium ${cfg.className}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
}

export function PriorityBadge({ priority }: { priority: TaskPriority }) {
  const cfg = priorityConfig[priority];
  return (
    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-medium ${cfg.className}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
}
