import { Eye, CheckCircle, RefreshCw, ArrowUpCircle, Filter, ChevronUp, ChevronDown } from 'lucide-react';
import type { UserTask, TaskStatus } from '../../types/userDashboard';
import { StatusBadge, PriorityBadge } from './StatusBadge';
import { useState } from 'react';

interface TaskTableProps {
  tasks: UserTask[];
  onViewTask: (taskId: string) => void;
  onAccept: (taskId: string) => void;
  onReassign: (taskId: string) => void;
  onEscalate: (taskId: string) => void;
}

const statusFilters: (TaskStatus | 'All')[] = ['All', 'Pending', 'Accepted', 'In Progress', 'Waiting for Information', 'Completed', 'Escalated'];

export function TaskTable({ tasks, onViewTask, onAccept, onReassign, onEscalate }: TaskTableProps) {
  const [filter, setFilter] = useState<TaskStatus | 'All'>('All');
  const [sortField, setSortField] = useState<'dueDate' | 'priority' | 'dateAssigned'>('dueDate');
  const [sortAsc, setSortAsc] = useState(true);

  const priorityOrder = { Critical: 0, High: 1, Medium: 2, Low: 3 };

  const filtered = tasks
    .filter(t => filter === 'All' || t.status === filter)
    .sort((a, b) => {
      if (sortField === 'priority') {
        return sortAsc
          ? priorityOrder[a.priority] - priorityOrder[b.priority]
          : priorityOrder[b.priority] - priorityOrder[a.priority];
      }
      const aVal = a[sortField];
      const bVal = b[sortField];
      return sortAsc ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
    });

  const handleSort = (field: typeof sortField) => {
    if (sortField === field) setSortAsc(!sortAsc);
    else { setSortField(field); setSortAsc(true); }
  };

  const SortIcon = ({ field }: { field: typeof sortField }) => {
    if (sortField !== field) return <ChevronUp size={12} className="text-slate-300 dark:text-slate-600" />;
    return sortAsc ? <ChevronUp size={12} className="text-blue-500" /> : <ChevronDown size={12} className="text-blue-500" />;
  };

  return (
    <div className="bg-white dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700/60 overflow-hidden">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 border-b border-slate-100 dark:border-slate-700/60">
        <div>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">My Assigned Tasks</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{filtered.length} of {tasks.length} tasks</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Filter size={13} className="text-slate-400" />
          <div className="flex gap-1 flex-wrap">
            {statusFilters.map(s => (
              <button
                key={s}
                onClick={() => setFilter(s)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                  filter === s
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600'
                }`}
              >
                {s === 'Waiting for Information' ? 'Waiting' : s}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-900/40 border-b border-slate-100 dark:border-slate-700/40">
              <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Task ID</th>
              <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Title</th>
              <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Assigned By</th>
              <th
                className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 cursor-pointer hover:text-slate-700 dark:hover:text-slate-300 select-none"
                onClick={() => handleSort('priority')}
              >
                <span className="flex items-center gap-1">Priority <SortIcon field="priority" /></span>
              </th>
              <th
                className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 cursor-pointer hover:text-slate-700 dark:hover:text-slate-300 select-none"
                onClick={() => handleSort('dueDate')}
              >
                <span className="flex items-center gap-1">Due Date <SortIcon field="dueDate" /></span>
              </th>
              <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Status</th>
              <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-700/40">
            {filtered.map((task) => (
              <tr key={task.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-700/30 transition-colors group">
                <td className="px-4 py-3">
                  <span className="font-mono text-xs text-blue-600 dark:text-blue-400 font-medium">{task.id}</span>
                </td>
                <td className="px-4 py-3">
                  <div className="max-w-[240px]">
                    <div className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">{task.title}</div>
                    <div className="text-xs text-slate-400 dark:text-slate-500 truncate mt-0.5">{task.description.slice(0, 60)}...</div>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className="text-xs text-slate-600 dark:text-slate-400">{task.assignedBy}</span>
                </td>
                <td className="px-4 py-3">
                  <PriorityBadge priority={task.priority} />
                </td>
                <td className="px-4 py-3">
                  <span className="text-xs font-mono text-slate-600 dark:text-slate-400">
                    {new Date(task.dueDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </span>
                  {new Date(task.dueDate) < new Date() && task.status !== 'Completed' && (
                    <span className="ml-1.5 text-[10px] text-red-500 font-medium">Overdue</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={task.status} />
                  {task.progressPercentage !== undefined && task.progressPercentage > 0 && task.status !== 'Completed' && (
                    <div className="mt-1.5 w-20 h-1 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-orange-500 rounded-full"
                        style={{ width: `${task.progressPercentage}%` }}
                      />
                    </div>
                  )}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => onViewTask(task.id)}
                      className="p-1.5 rounded-md text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/50 transition-colors"
                      title="View Details"
                    >
                      <Eye size={14} />
                    </button>
                    {task.status === 'Pending' && (
                      <button
                        onClick={() => onAccept(task.id)}
                        className="p-1.5 rounded-md text-slate-400 hover:text-green-600 dark:hover:text-green-400 hover:bg-green-50 dark:hover:bg-green-950/50 transition-colors"
                        title="Accept Task"
                      >
                        <CheckCircle size={14} />
                      </button>
                    )}
                    {!['Completed', 'Escalated'].includes(task.status) && (
                      <button
                        onClick={() => onReassign(task.id)}
                        className="p-1.5 rounded-md text-slate-400 hover:text-orange-600 dark:hover:text-orange-400 hover:bg-orange-50 dark:hover:bg-orange-950/50 transition-colors"
                        title="Request Reassignment"
                      >
                        <RefreshCw size={14} />
                      </button>
                    )}
                    {!['Completed', 'Escalated'].includes(task.status) && (
                      <button
                        onClick={() => onEscalate(task.id)}
                        className="p-1.5 rounded-md text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors"
                        title="Escalate Task"
                      >
                        <ArrowUpCircle size={14} />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="py-12 text-center text-sm text-slate-400 dark:text-slate-500">
            No tasks match the selected filter.
          </div>
        )}
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden divide-y divide-slate-100 dark:divide-slate-700/40">
        {filtered.map((task) => (
          <div key={task.id} className="p-4 hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
            <div className="flex items-start justify-between gap-2 mb-2">
              <div>
                <span className="font-mono text-xs text-blue-600 dark:text-blue-400">{task.id}</span>
                <div className="text-sm font-medium text-slate-800 dark:text-slate-200 mt-0.5">{task.title}</div>
              </div>
              <StatusBadge status={task.status} />
            </div>
            <div className="flex flex-wrap gap-2 mt-2">
              <PriorityBadge priority={task.priority} />
              <span className="text-xs text-slate-500 dark:text-slate-400">Due: {new Date(task.dueDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}</span>
            </div>
            <div className="flex gap-2 mt-3">
              <button onClick={() => onViewTask(task.id)} className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 text-xs rounded-md font-medium">
                <Eye size={12} /> View
              </button>
              {task.status === 'Pending' && (
                <button onClick={() => onAccept(task.id)} className="flex items-center gap-1.5 px-3 py-1.5 bg-green-50 dark:bg-green-950/50 text-green-700 dark:text-green-300 text-xs rounded-md font-medium">
                  <CheckCircle size={12} /> Accept
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
