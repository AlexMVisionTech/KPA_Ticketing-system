import { X, TrendingUp, Paperclip } from 'lucide-react';
import { useState } from 'react';
import type { UserTask, TaskStatus } from '../../../types/userDashboard';

interface ProgressUpdateModalProps {
  task: UserTask;
  onClose: () => void;
  onSubmit: (data: ProgressData) => void;
}

export interface ProgressData {
  progressPercentage: number;
  activityPerformed: string;
  currentFindings: string;
  challengesEncountered: string;
  newStatus: TaskStatus;
}

const statusOptions: TaskStatus[] = ['In Progress', 'Waiting for Information', 'Accepted'];

export function ProgressUpdateModal({ task, onClose, onSubmit }: ProgressUpdateModalProps) {
  const [progress, setProgress] = useState(task.progressPercentage ?? 0);
  const [activity, setActivity] = useState('');
  const [findings, setFindings] = useState('');
  const [challenges, setChallenges] = useState('');
  const [newStatus, setNewStatus] = useState<TaskStatus>(task.status === 'Pending' ? 'In Progress' : task.status);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activity.trim()) return;
    onSubmit({ progressPercentage: progress, activityPerformed: activity, currentFindings: findings, challengesEncountered: challenges, newStatus });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl w-full max-w-lg max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-700/60 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-50 dark:bg-blue-950/50 rounded-lg">
              <TrendingUp size={15} className="text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">Update Progress</h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">{task.id}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto flex-1 px-6 py-5 space-y-5">
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Progress Percentage</label>
              <span className="text-sm font-bold text-blue-600 dark:text-blue-400 font-mono">{progress}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={progress}
              onChange={e => setProgress(Number(e.target.value))}
              className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full appearance-none cursor-pointer accent-blue-600"
            />
            <div className="flex justify-between text-[10px] text-slate-400 dark:text-slate-500 mt-1">
              <span>0%</span><span>25%</span><span>50%</span><span>75%</span><span>100%</span>
            </div>
            <div className="mt-2 h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div className="h-full bg-blue-500 rounded-full transition-all" style={{ width: `${progress}%` }} />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-2">Update Status</label>
            <select
              value={newStatus}
              onChange={e => setNewStatus(e.target.value as TaskStatus)}
              className="w-full px-3 py-2.5 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-lg text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400"
            >
              {statusOptions.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-2">
              Activity Performed <span className="text-red-500">*</span>
            </label>
            <textarea
              value={activity}
              onChange={e => setActivity(e.target.value)}
              required
              rows={3}
              placeholder="Describe the work performed since the last update..."
              className="w-full px-3 py-2.5 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-lg text-slate-700 dark:text-slate-300 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 resize-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-2">Current Findings</label>
            <textarea
              value={findings}
              onChange={e => setFindings(e.target.value)}
              rows={2}
              placeholder="Key findings or observations..."
              className="w-full px-3 py-2.5 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-lg text-slate-700 dark:text-slate-300 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 resize-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-2">Challenges Encountered</label>
            <textarea
              value={challenges}
              onChange={e => setChallenges(e.target.value)}
              rows={2}
              placeholder="Any blockers or challenges faced..."
              className="w-full px-3 py-2.5 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-lg text-slate-700 dark:text-slate-300 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 resize-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-2">Attach Supporting Files</label>
            <div className="flex items-center gap-2 px-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-dashed border-slate-300 dark:border-slate-600 rounded-lg cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
              <Paperclip size={13} className="text-slate-400" />
              <span className="text-xs text-slate-400 dark:text-slate-500">Click to attach files (PDF, DOCX, XLSX, PNG...)</span>
            </div>
          </div>
        </form>

        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-100 dark:border-slate-700/60 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit as React.MouseEventHandler}
            className="px-5 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors shadow-sm"
          >
            Submit Update
          </button>
        </div>
      </div>
    </div>
  );
}
