import { useState, useRef, useEffect, type ReactNode } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Bell, ArrowLeft, Check, CheckCheck, AlertTriangle, MessageSquare,
  RefreshCw, CheckCircle, Zap, Send, ChevronRight,
} from 'lucide-react';
import { toast } from 'sonner';
import type { UserNotification } from '../../types/userDashboard';
import { mapNotification } from '../../lib/mappers';
import { useAuthStore } from '../../store/authStore';
import api from '../../services/api';

// ── Props ──────────────────────────────────────────────────────────────────

interface NotificationsCenterProps {
  notifications: UserNotification[];
  isLoading?: boolean;
  onBack: () => void;
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onViewTask: (taskId: string) => void;
}

// ── Type config ────────────────────────────────────────────────────────────

const typeConfig: Record<string, { icon: ReactNode; color: string; bg: string }> = {
  'New Assignment': {
    icon: <Zap size={14} />,
    color: 'text-blue-600 dark:text-blue-400',
    bg: 'bg-blue-50 dark:bg-blue-950/50',
  },
  'Assignment Updated': {
    icon: <RefreshCw size={14} />,
    color: 'text-orange-600 dark:text-orange-400',
    bg: 'bg-orange-50 dark:bg-orange-950/50',
  },
  'Assignment Reassigned': {
    icon: <RefreshCw size={14} />,
    color: 'text-purple-600 dark:text-purple-400',
    bg: 'bg-purple-50 dark:bg-purple-950/50',
  },
  'Task Comment': {
    icon: <MessageSquare size={14} />,
    color: 'text-slate-600 dark:text-slate-400',
    bg: 'bg-slate-100 dark:bg-slate-800',
  },
  'Escalation Response': {
    icon: <AlertTriangle size={14} />,
    color: 'text-red-600 dark:text-red-400',
    bg: 'bg-red-50 dark:bg-red-950/50',
  },
  'Completion Approved': {
    icon: <CheckCircle size={14} />,
    color: 'text-green-600 dark:text-green-400',
    bg: 'bg-green-50 dark:bg-green-950/50',
  },
  'Admin Message': {
    icon: <MessageSquare size={14} />,
    color: 'text-indigo-600 dark:text-indigo-400',
    bg: 'bg-indigo-50 dark:bg-indigo-950/50',
  },
  'User Reply': {
    icon: <MessageSquare size={14} />,
    color: 'text-indigo-600 dark:text-indigo-400',
    bg: 'bg-indigo-50 dark:bg-indigo-950/50',
  },
};

const DEFAULT_TYPE_CFG = {
  icon: <Bell size={14} />,
  color: 'text-slate-600 dark:text-slate-400',
  bg: 'bg-slate-100 dark:bg-slate-800',
};

const isMessageType = (type: string) => type === 'Admin Message' || type === 'User Reply';

// ── Thread view ────────────────────────────────────────────────────────────

function ThreadView({
  rootNotif,
  onBack,
}: {
  rootNotif: UserNotification;
  onBack: () => void;
}) {
  const { user: me } = useAuthStore();
  const queryClient = useQueryClient();
  const [replyText, setReplyText] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  const { data: rawThread = [], isLoading } = useQuery({
    queryKey: ['notif-thread', rootNotif.id],
    queryFn: async () => (await api.get(`/notifications/${rootNotif.id}/thread`)).data,
    refetchInterval: 10_000,
  });

  const thread: UserNotification[] = rawThread.map(mapNotification);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [thread.length]);

  const sendReply = useMutation({
    mutationFn: async (content: string) =>
      api.post(`/notifications/${rootNotif.id}/reply`, { content }),
    onSuccess: () => {
      setReplyText('');
      queryClient.invalidateQueries({ queryKey: ['notif-thread', rootNotif.id] });
      queryClient.invalidateQueries({ queryKey: ['userNotifications'] });
    },
    onError: (err: any) => toast.error(err?.response?.data?.detail ?? 'Failed to send reply'),
  });

  const handleSend = () => {
    const text = replyText.trim();
    if (!text) return;
    sendReply.mutate(text);
  };

  const myId = String(me?.id ?? '');

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-slate-50 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-700/60 px-6 py-4">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white transition-colors mb-3"
        >
          <ArrowLeft size={14} /> Back to Notifications
        </button>
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-50 dark:bg-indigo-950/50 rounded-lg">
            <MessageSquare size={18} className="text-indigo-600 dark:text-indigo-400" />
          </div>
          <div>
            <h1 className="text-base font-bold text-slate-900 dark:text-white">{rootNotif.title}</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {rootNotif.senderName ? `From: ${rootNotif.senderName}` : 'Admin message'} · {rootNotif.timestamp}
            </p>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
        {isLoading ? (
          <div className="flex justify-center py-12">
            <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          thread.map((msg) => {
            const isMine = msg.senderId === myId;
            return (
              <div key={msg.id} className={`flex gap-3 ${isMine ? 'flex-row-reverse' : 'flex-row'}`}>
                {/* Avatar */}
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 ${
                  isMine
                    ? 'bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300'
                    : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                }`}>
                  {isMine
                    ? ((me?.first_name?.[0] ?? '') + (me?.last_name?.[0] ?? ''))
                    : (msg.senderName ? msg.senderName.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() : 'A')}
                </div>

                {/* Bubble */}
                <div className={`max-w-[75%] group`}>
                  <div className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                    isMine
                      ? 'bg-indigo-600 text-white rounded-tr-sm'
                      : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 rounded-tl-sm'
                  }`}>
                    {msg.message}
                  </div>
                  <p className={`text-[10px] text-slate-400 dark:text-slate-500 mt-1 ${isMine ? 'text-right' : 'text-left'}`}>
                    {isMine ? 'You' : (msg.senderName ?? 'Admin')} · {msg.timestamp}
                  </p>
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      {/* Reply input */}
      <div className="border-t border-slate-200 dark:border-slate-700/60 bg-slate-50 dark:bg-slate-900 px-6 py-4">
        <div className="flex items-end gap-3">
          <textarea
            value={replyText}
            onChange={e => setReplyText(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="Type a reply… (Enter to send, Shift+Enter for new line)"
            rows={2}
            className="flex-1 resize-none px-4 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-400 transition-colors"
          />
          <button
            onClick={handleSend}
            disabled={!replyText.trim() || sendReply.isPending}
            className="flex items-center justify-center w-10 h-10 rounded-xl bg-indigo-600 text-white disabled:opacity-40 hover:bg-indigo-700 transition-colors shrink-0"
          >
            {sendReply.isPending
              ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              : <Send size={16} />}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Main component ─────────────────────────────────────────────────────────

export function NotificationsCenter({
  notifications,
  isLoading,
  onBack,
  onMarkRead,
  onMarkAllRead,
  onViewTask,
}: NotificationsCenterProps) {
  const [activeThread, setActiveThread] = useState<UserNotification | null>(null);
  const unread = notifications.filter(n => !n.read).length;

  if (activeThread) {
    return (
      <ThreadView
        rootNotif={activeThread}
        onBack={() => setActiveThread(null)}
      />
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-slate-50 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-700/60 px-6 py-4">
        <div className="flex items-center gap-3 mb-3">
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white transition-colors"
          >
            <ArrowLeft size={14} /> Back to Dashboard
          </button>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-50 dark:bg-blue-950/50 rounded-lg">
              <Bell size={18} className="text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900 dark:text-white">Notifications</h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {unread > 0 ? `${unread} unread notification${unread !== 1 ? 's' : ''}` : 'All notifications read'}
              </p>
            </div>
          </div>
          {unread > 0 && (
            <button
              onClick={onMarkAllRead}
              className="flex items-center gap-1.5 px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
            >
              <CheckCheck size={13} /> Mark all read
            </button>
          )}
        </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-2xl space-y-2">
          {isLoading ? (
            <div className="flex justify-center py-16">
              <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : notifications.length === 0 ? (
            <div className="text-center py-16">
              <Bell size={32} className="text-slate-300 dark:text-slate-600 mx-auto mb-3" />
              <p className="text-sm text-slate-400 dark:text-slate-500">No notifications</p>
            </div>
          ) : (
            notifications.map((notif) => {
              const cfg = typeConfig[notif.type] ?? DEFAULT_TYPE_CFG;
              const isMsg = isMessageType(notif.type);

              return (
                <div
                  key={notif.id}
                  className={`flex gap-4 p-4 rounded-xl border transition-all ${
                    notif.read
                      ? 'bg-white dark:bg-slate-800/60 border-slate-200 dark:border-slate-700/60'
                      : 'bg-blue-50/40 dark:bg-blue-950/20 border-blue-200 dark:border-blue-800/50 shadow-sm'
                  }`}
                >
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${cfg.bg} ${cfg.color}`}>
                    {cfg.icon}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">{notif.title}</span>
                          {!notif.read && <span className="w-2 h-2 bg-blue-500 rounded-full shrink-0" />}
                        </div>
                        {notif.senderName && (
                          <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">
                            From: {notif.senderName}
                          </p>
                        )}
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed line-clamp-2">
                          {notif.message}
                        </p>
                        <div className="flex items-center gap-3 mt-2 flex-wrap">
                          <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500">{notif.timestamp}</span>
                          {notif.taskId && (
                            <button
                              onClick={() => onViewTask(notif.taskId!)}
                              className="text-[10px] font-medium text-blue-600 dark:text-blue-400 hover:underline"
                            >
                              View Task →
                            </button>
                          )}
                          {isMsg && (
                            <button
                              onClick={() => {
                                if (!notif.read) onMarkRead(notif.id);
                                setActiveThread(notif);
                              }}
                              className="flex items-center gap-1 text-[10px] font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
                            >
                              Open conversation <ChevronRight size={11} />
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        {isMsg && (
                          <button
                            onClick={() => {
                              if (!notif.read) onMarkRead(notif.id);
                              setActiveThread(notif);
                            }}
                            title="Reply"
                            className="p-1.5 text-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 rounded-md transition-colors"
                          >
                            <Send size={13} />
                          </button>
                        )}
                        {!notif.read && (
                          <button
                            onClick={() => onMarkRead(notif.id)}
                            className="p-1.5 text-slate-400 hover:text-green-600 dark:hover:text-green-400 hover:bg-green-50 dark:hover:bg-green-950/40 rounded-md transition-colors"
                            title="Mark as read"
                          >
                            <Check size={13} />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
