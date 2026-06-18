import type { UserTask, UserNotification, TaskStatus, TaskPriority, TaskComment, TimelineEvent } from '../types/userDashboard';

function mapStatus(s: string): TaskStatus {
  const m: Record<string, TaskStatus> = {
    'Open': 'Pending',
    'Accepted': 'Accepted',
    'In Progress': 'In Progress',
    'Pending': 'Waiting for Information',
    'Escalated': 'Escalated',
    'Resolved': 'Completed',
    'Closed': 'Completed',
  };
  return (m[s] ?? 'Pending') as TaskStatus;
}

function fmtDate(iso: string): string {
  return iso ? iso.split('T')[0] : '';
}

export function mapTicket(t: any): UserTask {
  return {
    backendId: String(t.id),
    id: t.ticket_number,
    title: t.title,
    description: t.description,
    assignedBy: t.creator
      ? `${t.creator.first_name} ${t.creator.last_name}`
      : 'System',
    department: t.department?.name ?? 'General',
    dateAssigned: fmtDate(t.created_at),
    dueDate: t.due_date ? fmtDate(t.due_date) : fmtDate(t.created_at),
    priority: t.priority as TaskPriority,
    status: mapStatus(t.status),
    progressPercentage: t.progress_percentage ?? 0,
    resolvedAt: t.resolved_at ? fmtDate(t.resolved_at) : undefined,
    attachments: [],
    comments: [],
    timeline: [],
  };
}

export function mapComment(c: any): TaskComment {
  const firstName = c.author?.first_name ?? '';
  const lastName = c.author?.last_name ?? '';
  return {
    id: String(c.id),
    author: firstName || lastName ? `${firstName} ${lastName}`.trim() : 'System',
    role: c.is_internal ? 'Internal Note' : 'Support Staff',
    content: c.content,
    timestamp: new Date(c.created_at).toLocaleString('en-GB'),
    avatar: (firstName[0] ?? 'S') + (lastName[0] ?? ''),
  };
}

const ACTION_LABELS: Record<string, string> = {
  ticket_created: 'Task Assigned',
  ticket_assigned: 'Task Assigned',
  ticket_unassigned: 'Status Updated',
  ticket_updated: 'Status Updated',
};

export function mapHistory(a: any): TimelineEvent {
  const action = ACTION_LABELS[a.action] ?? a.action;
  const userName = a.user
    ? `${a.user.first_name} ${a.user.last_name}`
    : 'System';

  let notes: string | undefined;
  if (a.changes && Object.keys(a.changes).length > 0) {
    notes = Object.entries(a.changes)
      .filter(([k]) => !['from_assignee', 'to_assignee'].includes(k))
      .map(([k, v]: any) => {
        if (k === 'assignee_name') return `Assigned to ${v}`;
        if (v?.from !== undefined) return `${k}: ${v.from ?? '—'} → ${v.to ?? '—'}`;
        return `${k}: ${JSON.stringify(v)}`;
      })
      .join(', ') || undefined;
  }

  return {
    id: String(a.id),
    action,
    user: userName,
    timestamp: new Date(a.created_at).toLocaleString('en-GB'),
    notes,
  };
}

const NOTIF_TYPES: Record<string, UserNotification['type']> = {
  'New Assignment': 'New Assignment',
  'Assignment Updated': 'Assignment Updated',
  'Assignment Reassigned': 'Assignment Reassigned',
  'Task Comment': 'Task Comment',
  'Escalation Response': 'Escalation Response',
  'Completion Approved': 'Completion Approved',
  'Admin Message': 'Admin Message',
  'User Reply': 'User Reply',
};

export function mapNotification(n: any): UserNotification {
  const senderName = n.sender
    ? `${n.sender.first_name} ${n.sender.last_name}`.trim()
    : undefined;
  return {
    id: String(n.id),
    type: NOTIF_TYPES[n.type] ?? 'Assignment Updated',
    title: n.title,
    message: n.content,
    timestamp: new Date(n.created_at).toLocaleString('en-GB'),
    read: n.status === 'Read',
    taskId: n.ticket_id ?? undefined,
    threadId: n.thread_id ?? undefined,
    senderId: n.sender_id ?? undefined,
    senderName,
  };
}
