import { useState, type ReactNode } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  ArrowLeft, Paperclip, MessageSquare, Clock, CheckCircle, AlertTriangle,
  User, Calendar, Building2, Hash, TrendingUp, Edit3, ArrowUpCircle, XCircle, Send,
} from 'lucide-react';
import type { UserTask } from '../../types/userDashboard';
import { StatusBadge, PriorityBadge } from './StatusBadge';
import { mapComment, mapHistory } from '../../lib/mappers';
import api from '../../services/api';

interface TaskDetailPageProps {
  task: UserTask;
  onBack: () => void;
  onAccept: () => void;
  onReassign: () => void;
  onEscalate: () => void;
  onUpdateProgress: () => void;
  onComplete: () => void;
}

const timelineIconMap: Record<string, ReactNode> = {
  'Task Assigned': <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-950 border-2 border-blue-300 dark:border-blue-700 flex items-center justify-center"><Clock size={14} className="text-blue-600 dark:text-blue-400" /></div>,
  'Task Accepted': <div className="w-8 h-8 rounded-full bg-green-100 dark:bg-green-950 border-2 border-green-300 dark:border-green-700 flex items-center justify-center"><CheckCircle size={14} className="text-green-600 dark:text-green-400" /></div>,
  'Status Updated to In Progress': <div className="w-8 h-8 rounded-full bg-orange-100 dark:bg-orange-950 border-2 border-orange-300 dark:border-orange-700 flex items-center justify-center"><TrendingUp size={14} className="text-orange-600 dark:text-orange-400" /></div>,
  'Task Escalated': <div className="w-8 h-8 rounded-full bg-red-100 dark:bg-red-950 border-2 border-red-300 dark:border-red-700 flex items-center justify-center"><AlertTriangle size={14} className="text-red-600 dark:text-red-400" /></div>,
  'Task Completed': <div className="w-8 h-8 rounded-full bg-green-100 dark:bg-green-950 border-2 border-green-300 dark:border-green-700 flex items-center justify-center"><CheckCircle size={14} className="text-green-600 dark:text-green-400" /></div>,
  'Status Updated': <div className="w-8 h-8 rounded-full bg-purple-100 dark:bg-purple-950 border-2 border-purple-300 dark:border-purple-700 flex items-center justify-center"><Edit3 size={14} className="text-purple-600 dark:text-purple-400" /></div>,
  'Progress Update': <div className="w-8 h-8 rounded-full bg-cyan-100 dark:bg-cyan-950 border-2 border-cyan-300 dark:border-cyan-700 flex items-center justify-center"><TrendingUp size={14} className="text-cyan-600 dark:text-cyan-400" /></div>,
};

const defaultIcon = <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 border-2 border-slate-300 dark:border-slate-600 flex items-center justify-center"><Clock size={14} className="text-slate-500" /></div>;

export function TaskDetailPage({ task, onBack, onAccept, onReassign, onEscalate, onUpdateProgress, onComplete }: TaskDetailPageProps) {
  const queryClient = useQueryClient();
  const [commentText, setCommentText] = useState('');

  const canAccept = task.status === 'Pending';
  const canProgress = ['Accepted', 'In Progress', 'Waiting for Information'].includes(task.status);
  const canComplete = ['In Progress', 'Waiting for Information'].includes(task.status);
  const canEscalate = !['Completed', 'Escalated'].includes(task.status);
  const canReassign = !['Completed', 'Escalated'].includes(task.status);

  const { data: rawComments = [], isLoading: commentsLoading } = useQuery({
    queryKey: ['comments', task.backendId],
    queryFn: async () => (await api.get(`/tickets/${task.backendId}/comments`)).data,
    enabled: !!task.backendId,
  });

  const { data: rawHistory = [], isLoading: historyLoading } = useQuery({
    queryKey: ['history', task.backendId],
    queryFn: async () => (await api.get(`/tickets/${task.backendId}/history`)).data,
    enabled: !!task.backendId,
  });

  const comments = rawComments.map(mapComment);
  const timeline = rawHistory.map(mapHistory);

  const postComment = useMutation({
    mutationFn: async (content: string) =>
      api.post(`/tickets/${task.backendId}/comments`, { content, is_internal: false }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', task.backendId] });
      setCommentText('');
      toast.success('Comment posted');
    },
    onError: () => toast.error('Failed to post comment'),
  });

  const handlePostComment = () => {
    if (!commentText.trim()) return;
    postComment.mutate(commentText.trim());
  };

  return (
    <div className="flex flex-col h-full overflow-y-auto">
      <div className="sticky top-0 z-10 bg-slate-50 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-700/60 px-6 py-4">
        <div className="flex items-center gap-3 mb-3">
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white transition-colors"
          >
            <ArrowLeft size={14} /> Back to Dashboard
          </button>
          <span className="text-slate-300 dark:text-slate-600">/</span>
          <span className="text-xs font-medium text-slate-700 dark:text-slate-300">Task Detail</span>
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="font-mono text-xs font-semibold text-blue-600 dark:text-blue-400">{task.id}</span>
              <StatusBadge status={task.status} />
              <PriorityBadge priority={task.priority} />
            </div>
            <h1 className="text-lg font-bold text-slate-900 dark:text-white">{task.title}</h1>
          </div>
          <div className="flex flex-wrap gap-2">
            {canAccept && (
              <button onClick={onAccept} className="flex items-center gap-1.5 px-3 py-2 bg-green-600 hover:bg-green-700 text-white text-xs font-semibold rounded-lg transition-colors shadow-sm">
                <CheckCircle size={13} /> Accept Assignment
              </button>
            )}
            {canProgress && (
              <button onClick={onUpdateProgress} className="flex items-center gap-1.5 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg transition-colors shadow-sm">
                <TrendingUp size={13} /> Update Progress
              </button>
            )}
            {canComplete && (
              <button onClick={onComplete} className="flex items-center gap-1.5 px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg transition-colors shadow-sm">
                <CheckCircle size={13} /> Mark as Completed
              </button>
            )}
            {canReassign && (
              <button onClick={onReassign} className="flex items-center gap-1.5 px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs font-semibold rounded-lg transition-colors">
                <XCircle size={13} /> Request Reassignment
              </button>
            )}
            {canEscalate && (
              <button onClick={onEscalate} className="flex items-center gap-1.5 px-3 py-2 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/40 text-xs font-semibold rounded-lg transition-colors">
                <ArrowUpCircle size={13} /> Escalate Task
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="p-6 grid grid-cols-1 xl:grid-cols-3 gap-6 flex-1">
        <div className="xl:col-span-2 space-y-5">
          <section className="bg-white dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700/60 p-5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">Description</h3>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{task.description}</p>

            {task.progressPercentage !== undefined && task.status !== 'Pending' && (
              <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-700/40">
                <div className="flex justify-between items-center mb-1.5">
                  <span className="text-xs font-medium text-slate-600 dark:text-slate-400">Progress</span>
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200 font-mono">{task.progressPercentage}%</span>
                </div>
                <div className="h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${task.progressPercentage === 100 ? 'bg-green-500' : 'bg-blue-500'}`}
                    style={{ width: `${task.progressPercentage}%` }}
                  />
                </div>
              </div>
            )}
          </section>

          <section className="bg-white dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700/60 p-5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-4">
              <span className="flex items-center gap-2">
                <MessageSquare size={13} />
                Comments {!commentsLoading && `(${comments.length})`}
              </span>
            </h3>

            {commentsLoading ? (
              <div className="flex justify-center py-6">
                <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : comments.length === 0 ? (
              <p className="text-sm text-slate-400 dark:text-slate-500">No comments yet.</p>
            ) : (
              <div className="space-y-4">
                {comments.map((comment) => (
                  <div key={comment.id} className="flex gap-3">
                    <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-xs font-semibold text-slate-600 dark:text-slate-400 shrink-0">
                      {comment.avatar}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-baseline gap-2 mb-1">
                        <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">{comment.author}</span>
                        <span className="text-[10px] text-slate-400 dark:text-slate-500">{comment.role}</span>
                        <span className="text-[10px] text-slate-400 dark:text-slate-500 ml-auto">{comment.timestamp}</span>
                      </div>
                      <div className="text-sm text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-900/40 rounded-lg p-3 border border-slate-100 dark:border-slate-700/40">
                        {comment.content}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-700/40">
              <textarea
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) handlePostComment(); }}
                placeholder="Add a comment… (Ctrl+Enter to submit)"
                rows={2}
                className="w-full text-sm px-3 py-2.5 bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-600 rounded-lg text-slate-700 dark:text-slate-300 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 resize-none"
              />
              <button
                onClick={handlePostComment}
                disabled={!commentText.trim() || postComment.isPending}
                className="mt-2 flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-semibold rounded-lg transition-colors"
              >
                {postComment.isPending
                  ? <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  : <Send size={12} />}
                Post Comment
              </button>
            </div>
          </section>
        </div>

        <div className="space-y-5">
          <section className="bg-white dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700/60 p-5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-4">Task Information</h3>
            <div className="space-y-3.5">
              <MetaRow icon={<Hash size={13} />} label="Task ID" value={<span className="font-mono text-xs text-blue-600 dark:text-blue-400">{task.id}</span>} />
              <MetaRow icon={<User size={13} />} label="Assigned By" value={task.assignedBy} />
              <MetaRow icon={<Building2 size={13} />} label="Department" value={task.department} />
              <MetaRow icon={<Calendar size={13} />} label="Date Assigned" value={new Date(task.dateAssigned).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })} />
              <MetaRow icon={<Calendar size={13} />} label="Due Date" value={
                <span className={new Date(task.dueDate) < new Date() && task.status !== 'Completed' ? 'text-red-600 dark:text-red-400 font-semibold' : ''}>
                  {new Date(task.dueDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                </span>
              } />
            </div>
          </section>

          <section className="bg-white dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700/60 p-5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-4">
              <span className="flex items-center gap-2"><Clock size={13} /> Activity Timeline</span>
            </h3>
            {historyLoading ? (
              <div className="flex justify-center py-6">
                <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : timeline.length === 0 ? (
              <p className="text-sm text-slate-400 dark:text-slate-500">No activity yet.</p>
            ) : (
              <div className="relative">
                {timeline.map((event, idx) => (
                  <div key={event.id} className="flex gap-3 pb-4 relative">
                    {idx < timeline.length - 1 && (
                      <div className="absolute left-4 top-8 bottom-0 w-px bg-slate-100 dark:bg-slate-700/60" />
                    )}
                    <div className="shrink-0 z-10">{timelineIconMap[event.action] ?? defaultIcon}</div>
                    <div className="flex-1 pt-1">
                      <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">{event.action}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{event.user}</div>
                      {event.notes && <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 italic">"{event.notes}"</div>}
                      <div className="text-[10px] font-mono text-slate-400 dark:text-slate-500 mt-1">{event.timestamp}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

function MetaRow({ icon, label, value }: { icon: ReactNode; label: string; value: ReactNode }) {
  return (
    <div className="flex items-start gap-2.5">
      <span className="text-slate-400 dark:text-slate-500 mt-0.5 shrink-0">{icon}</span>
      <div className="flex-1 min-w-0">
        <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">{label}</div>
        <div className="text-xs text-slate-700 dark:text-slate-300 mt-0.5 break-words">{value}</div>
      </div>
    </div>
  );
}
