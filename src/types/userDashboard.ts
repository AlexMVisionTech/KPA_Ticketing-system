export type TaskStatus = 'Pending' | 'Accepted' | 'In Progress' | 'Waiting for Information' | 'Completed' | 'Escalated';
export type TaskPriority = 'Low' | 'Medium' | 'High' | 'Critical';

export interface UserTask {
  id: string;           // ticket_number for display (TKT-XXXXX)
  backendId: string;    // UUID for API calls
  title: string;
  description: string;
  assignedBy: string;
  department: string;
  dateAssigned: string;
  dueDate: string;
  priority: TaskPriority;
  status: TaskStatus;
  attachments: string[];
  comments: TaskComment[];
  timeline: TimelineEvent[];
  progressPercentage?: number;
  resolvedAt?: string;
}

export interface TaskComment {
  id: string;
  author: string;
  role: string;
  content: string;
  timestamp: string;
  avatar: string;
}

export interface TimelineEvent {
  id: string;
  action: string;
  user: string;
  timestamp: string;
  notes?: string;
  status?: TaskStatus;
}

export interface UserNotification {
  id: string;
  type: 'New Assignment' | 'Assignment Updated' | 'Assignment Reassigned' | 'Task Comment' | 'Escalation Response' | 'Completion Approved' | 'Admin Message' | 'User Reply';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  taskId?: string;
  threadId?: string;
  senderId?: string;
  senderName?: string;
}

export interface DashboardUser {
  id: string;
  name: string;
  email: string;
  department: string;
  role: string;
  avatar: string;
  position: string;
}

export interface StaffMember {
  id: string;
  name: string;
  department: string;
  position: string;
}
