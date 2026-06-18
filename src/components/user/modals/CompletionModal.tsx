import { X, CheckCircle, Paperclip } from 'lucide-react';
import { useState } from 'react';
import type { UserTask } from '../../../types/userDashboard';

interface CompletionModalProps {
  task: UserTask;
  onClose: () => void;
  onSubmit: (data: CompletionData) => void;
  userName: string;
}

export interface CompletionData {
  workPerformed: string;
  findings: string;
  resolutionSummary: string;
  challengesEncountered: string;
  lessonsLearned: string;
  recommendations: string;
}

export function CompletionModal({ task, onClose, onSubmit, userName }: CompletionModalProps) {
  const [form, setForm] = useState<CompletionData>({
    workPerformed: '',
    findings: '',
    resolutionSummary: '',
    challengesEncountered: '',
    lessonsLearned: '',
    recommendations: '',
  });

  const update = (field: keyof CompletionData) => (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setForm(prev => ({ ...prev, [field]: e.target.value }));
  };

  const isValid = form.workPerformed.trim() && form.findings.trim() && form.resolutionSummary.trim();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;
    onSubmit(form);
  };

  const fields: { key: keyof CompletionData; label: string; placeholder: string; required?: boolean; rows?: number }[] = [
    { key: 'workPerformed', label: 'Work Performed', placeholder: 'Describe all work completed for this task...', required: true, rows: 3 },
    { key: 'findings', label: 'Findings', placeholder: 'Document key findings, results, and outcomes...', required: true, rows: 3 },
    { key: 'resolutionSummary', label: 'Resolution Summary', placeholder: 'Provide a concise summary of the resolution...', required: true, rows: 3 },
    { key: 'challengesEncountered', label: 'Challenges Encountered', placeholder: 'What obstacles did you face and how were they overcome?', rows: 2 },
    { key: 'lessonsLearned', label: 'Lessons Learned', placeholder: 'What insights can be applied to future tasks?', rows: 2 },
    { key: 'recommendations', label: 'Recommendations', placeholder: 'Any recommendations for follow-up actions or improvements?', rows: 2 },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl w-full max-w-xl max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-700/60 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-50 dark:bg-green-950/50 rounded-lg">
              <CheckCircle size={15} className="text-green-600 dark:text-green-400" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">Mark Task as Completed</h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">{task.id}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
            <X size={16} />
          </button>
        </div>

        <div className="mx-6 mt-4 px-4 py-3 bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-800/50 rounded-lg shrink-0">
          <p className="text-xs text-green-700 dark:text-green-400 leading-relaxed">
            Completion details will be recorded with your name, the date, and time. The administrator will receive a notification for review and approval.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto flex-1 px-6 py-5 space-y-4">
          {fields.map(({ key, label, placeholder, required, rows }) => (
            <div key={key}>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-2">
                {label} {required && <span className="text-red-500">*</span>}
              </label>
              <textarea
                value={form[key]}
                onChange={update(key)}
                required={required}
                rows={rows ?? 2}
                placeholder={placeholder}
                className="w-full px-3 py-2.5 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-lg text-slate-700 dark:text-slate-300 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-green-500/30 focus:border-green-400 resize-none"
              />
            </div>
          ))}

          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-2">Attach Final Documents</label>
            <div className="flex items-center gap-2 px-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-dashed border-slate-300 dark:border-slate-600 rounded-lg cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
              <Paperclip size={13} className="text-slate-400" />
              <span className="text-xs text-slate-400 dark:text-slate-500">Attach deliverables, reports, and final documents</span>
            </div>
          </div>

          <div className="px-4 py-3 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/40 rounded-lg">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2">Auto-Recorded</div>
            <div className="space-y-1">
              <div className="flex justify-between">
                <span className="text-xs text-slate-500 dark:text-slate-400">Completed By</span>
                <span className="text-xs font-medium text-slate-700 dark:text-slate-300">{userName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-xs text-slate-500 dark:text-slate-400">Completion Date</span>
                <span className="text-xs font-medium text-slate-700 dark:text-slate-300">{new Date().toLocaleDateString('en-GB')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-xs text-slate-500 dark:text-slate-400">Completion Time</span>
                <span className="text-xs font-medium text-slate-700 dark:text-slate-300 font-mono">{new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</span>
              </div>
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
            disabled={!isValid}
            className="px-5 py-2 text-sm font-semibold text-white bg-green-600 hover:bg-green-700 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg transition-colors shadow-sm"
          >
            Submit Completion
          </button>
        </div>
      </div>
    </div>
  );
}
