import { X, AlertTriangle, Paperclip } from 'lucide-react';
import { useState } from 'react';
import type { UserTask } from '../../../types/userDashboard';

interface EscalationModalProps {
  task: UserTask;
  onClose: () => void;
  onSubmit: (data: EscalationData) => void;
}

export interface EscalationData {
  reason: string;
  explanation: string;
  evidence: string;
  recommendedAction: string;
}

const escalationReasons = [
  'Technical Issue',
  'Lack of Resources',
  'Dependency Blocked',
  'Policy Issue',
  'External Delay',
  'Other',
];

export function EscalationModal({ task, onClose, onSubmit }: EscalationModalProps) {
  const [reason, setReason] = useState('');
  const [explanation, setExplanation] = useState('');
  const [evidence, setEvidence] = useState('');
  const [recommendedAction, setRecommendedAction] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason || !explanation.trim()) return;
    onSubmit({ reason, explanation, evidence, recommendedAction });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl w-full max-w-lg max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-700/60 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-red-50 dark:bg-red-950/50 rounded-lg">
              <AlertTriangle size={15} className="text-red-600 dark:text-red-400" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">Escalate Task</h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">{task.id}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
            <X size={16} />
          </button>
        </div>

        <div className="mx-6 mt-4 px-4 py-3 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800/50 rounded-lg shrink-0">
          <p className="text-xs text-red-700 dark:text-red-400 leading-relaxed">
            <strong>Important:</strong> Escalating this task will notify the administrator immediately and place it in the Escalation Queue. Ensure you have exhausted all available options before escalating.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto flex-1 px-6 py-5 space-y-5">
          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-2">
              Escalation Reason <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-2 gap-2">
              {escalationReasons.map(r => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setReason(r)}
                  className={`px-3 py-2.5 text-xs font-medium rounded-lg border transition-all text-left ${
                    reason === r
                      ? 'bg-red-600 text-white border-red-600 shadow-sm'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-600 hover:border-red-300 dark:hover:border-red-700 hover:bg-red-50 dark:hover:bg-red-950/30'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-2">
              Detailed Explanation <span className="text-red-500">*</span>
            </label>
            <textarea
              value={explanation}
              onChange={e => setExplanation(e.target.value)}
              required
              rows={4}
              placeholder="Provide a detailed explanation of why this task needs to be escalated..."
              className="w-full px-3 py-2.5 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-lg text-slate-700 dark:text-slate-300 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-red-500/30 focus:border-red-400 resize-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-2">Supporting Evidence</label>
            <textarea
              value={evidence}
              onChange={e => setEvidence(e.target.value)}
              rows={2}
              placeholder="Reference any relevant error messages, documentation, or communications..."
              className="w-full px-3 py-2.5 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-lg text-slate-700 dark:text-slate-300 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-red-500/30 focus:border-red-400 resize-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-2">Recommended Action</label>
            <textarea
              value={recommendedAction}
              onChange={e => setRecommendedAction(e.target.value)}
              rows={2}
              placeholder="What action do you recommend the administrator take?"
              className="w-full px-3 py-2.5 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-lg text-slate-700 dark:text-slate-300 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-red-500/30 focus:border-red-400 resize-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-2">Supporting Evidence Files</label>
            <div className="flex items-center gap-2 px-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-dashed border-slate-300 dark:border-slate-600 rounded-lg cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
              <Paperclip size={13} className="text-slate-400" />
              <span className="text-xs text-slate-400 dark:text-slate-500">Attach screenshots, logs, or documents</span>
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
            disabled={!reason || !explanation.trim()}
            className="px-5 py-2 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg transition-colors shadow-sm"
          >
            Submit Escalation
          </button>
        </div>
      </div>
    </div>
  );
}
