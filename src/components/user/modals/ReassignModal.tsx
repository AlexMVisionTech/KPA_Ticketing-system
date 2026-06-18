import { X, RefreshCw } from 'lucide-react';
import { useState } from 'react';
import type { UserTask } from '../../../types/userDashboard';
import { mockStaffMembers } from '../../../data/userMockData';

interface ReassignModalProps {
  task: UserTask;
  onClose: () => void;
  onSubmit: (data: ReassignData) => void;
}

export interface ReassignData {
  staffId: string;
  staffName: string;
  reason: string;
}

const reassignReasons = [
  'Insufficient expertise',
  'Conflict of responsibility',
  'Workload capacity',
  'Skill mismatch',
  'Prior commitment',
  'Other',
];

export function ReassignModal({ task, onClose, onSubmit }: ReassignModalProps) {
  const [selectedStaff, setSelectedStaff] = useState('');
  const [reason, setReason] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStaff || !reason) return;
    const staff = mockStaffMembers.find(s => s.id === selectedStaff);
    if (!staff) return;
    onSubmit({ staffId: selectedStaff, staffName: staff.name, reason });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl w-full max-w-md flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-700/60">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-orange-50 dark:bg-orange-950/50 rounded-lg">
              <RefreshCw size={15} className="text-orange-600 dark:text-orange-400" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">Request Reassignment</h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">{task.id}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
            <X size={16} />
          </button>
        </div>

        <div className="mx-6 mt-4 px-4 py-3 bg-orange-50 dark:bg-orange-950/30 border border-orange-200 dark:border-orange-800/50 rounded-lg">
          <p className="text-xs text-orange-700 dark:text-orange-400 leading-relaxed">
            Your reassignment request will be sent to the administrator and the selected staff member. An audit trail will be created.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-5">
          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-2">
              Select Staff Member <span className="text-red-500">*</span>
            </label>
            <div className="space-y-2">
              {mockStaffMembers.map(staff => (
                <button
                  key={staff.id}
                  type="button"
                  onClick={() => setSelectedStaff(staff.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg border text-left transition-all ${
                    selectedStaff === staff.id
                      ? 'bg-blue-50 dark:bg-blue-950/50 border-blue-400 dark:border-blue-600'
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-600 hover:border-slate-300 dark:hover:border-slate-500'
                  }`}
                >
                  <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-xs font-semibold text-slate-600 dark:text-slate-400 shrink-0">
                    {staff.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">{staff.name}</div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400">{staff.position}</div>
                  </div>
                  {selectedStaff === staff.id && (
                    <div className="ml-auto w-4 h-4 bg-blue-600 rounded-full flex items-center justify-center">
                      <div className="w-2 h-2 bg-white rounded-full" />
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-2">
              Reason for Reassignment <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-2 gap-2">
              {reassignReasons.map(r => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setReason(r)}
                  className={`px-3 py-2 text-xs font-medium rounded-lg border transition-all text-left ${
                    reason === r
                      ? 'bg-orange-600 text-white border-orange-600'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-600 hover:border-orange-300 dark:hover:border-orange-700'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
        </form>

        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-100 dark:border-slate-700/60">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit as React.MouseEventHandler}
            disabled={!selectedStaff || !reason}
            className="px-5 py-2 text-sm font-semibold text-white bg-orange-600 hover:bg-orange-700 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg transition-colors shadow-sm"
          >
            Submit Request
          </button>
        </div>
      </div>
    </div>
  );
}
