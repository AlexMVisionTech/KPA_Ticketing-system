export const departments = [
  { id: "1", name: "IT Department", staff: 12, activeAssignments: 45 },
  { id: "2", name: "Human Resources", staff: 8, activeAssignments: 23 },
  { id: "3", name: "Finance", staff: 10, activeAssignments: 31 },
  { id: "4", name: "Operations", staff: 15, activeAssignments: 58 },
  { id: "5", name: "Legal", staff: 6, activeAssignments: 17 },
];

export const users = [
  { id: "1", name: "John Anderson", email: "john.anderson@company.com", employeeNumber: "EMP001", position: "Senior Developer", department: "IT Department", activeTasks: 5, completedTasks: 128, escalationRate: 2.3, performanceScore: 94, workload: 75 },
  { id: "2", name: "Sarah Mitchell", email: "sarah.mitchell@company.com", employeeNumber: "EMP002", position: "HR Specialist", department: "Human Resources", activeTasks: 3, completedTasks: 95, escalationRate: 1.1, performanceScore: 97, workload: 45 },
  { id: "3", name: "Michael Chen", email: "michael.chen@company.com", employeeNumber: "EMP003", position: "Accountant", department: "Finance", activeTasks: 4, completedTasks: 112, escalationRate: 3.5, performanceScore: 89, workload: 60 },
  { id: "4", name: "Grace Williams", email: "grace.williams@company.com", employeeNumber: "EMP004", position: "Operations Manager", department: "Operations", activeTasks: 7, completedTasks: 156, escalationRate: 1.8, performanceScore: 96, workload: 85 },
  { id: "5", name: "David Brown", email: "david.brown@company.com", employeeNumber: "EMP005", position: "Legal Counsel", department: "Legal", activeTasks: 2, completedTasks: 67, escalationRate: 0.9, performanceScore: 98, workload: 30 },
  { id: "6", name: "Emily Taylor", email: "emily.taylor@company.com", employeeNumber: "EMP006", position: "Network Admin", department: "IT Department", activeTasks: 6, completedTasks: 143, escalationRate: 2.7, performanceScore: 92, workload: 80 },
  { id: "7", name: "James Wilson", email: "james.wilson@company.com", employeeNumber: "EMP007", position: "Recruiter", department: "Human Resources", activeTasks: 4, completedTasks: 88, escalationRate: 1.5, performanceScore: 91, workload: 55 },
  { id: "8", name: "Lisa Rodriguez", email: "lisa.rodriguez@company.com", employeeNumber: "EMP008", position: "Financial Analyst", department: "Finance", activeTasks: 5, completedTasks: 134, escalationRate: 2.1, performanceScore: 93, workload: 70 },
];

export const tasks = [
  { id: "T-2401", title: "Server Migration Planning", assignedTo: "John Anderson", department: "IT Department", priority: "Critical", dateAssigned: "2026-06-01", dueDate: "2026-06-10", status: "In Progress", progress: 65, category: "Project Activity", type: "Project Activity" },
  { id: "T-2402", title: "Employee Onboarding Documentation", assignedTo: "Sarah Mitchell", department: "Human Resources", priority: "Medium", dateAssigned: "2026-06-02", dueDate: "2026-06-08", status: "Accepted", progress: 30, category: "Task", type: "Task" },
  { id: "T-2403", title: "Q2 Financial Report", assignedTo: "Michael Chen", department: "Finance", priority: "High", dateAssigned: "2026-06-01", dueDate: "2026-06-05", status: "Overdue", progress: 80, category: "Request", type: "Request" },
  { id: "T-2404", title: "Supply Chain Audit", assignedTo: "Grace Williams", department: "Operations", priority: "High", dateAssigned: "2026-06-03", dueDate: "2026-06-15", status: "In Progress", progress: 45, category: "Investigation", type: "Investigation" },
  { id: "T-2405", title: "Contract Review - Vendor Agreement", assignedTo: "David Brown", department: "Legal", priority: "Medium", dateAssigned: "2026-06-02", dueDate: "2026-06-07", status: "Completed", progress: 100, category: "Task", type: "Task" },
  { id: "T-2406", title: "Network Security Assessment", assignedTo: "Emily Taylor", department: "IT Department", priority: "Critical", dateAssigned: "2026-06-04", dueDate: "2026-06-12", status: "Escalated", progress: 25, category: "Incident", type: "Incident" },
  { id: "T-2407", title: "Benefits Enrollment Support", assignedTo: "James Wilson", department: "Human Resources", priority: "Low", dateAssigned: "2026-06-03", dueDate: "2026-06-20", status: "Pending", progress: 0, category: "Request", type: "Request" },
  { id: "T-2408", title: "Budget Variance Analysis", assignedTo: "Lisa Rodriguez", department: "Finance", priority: "High", dateAssigned: "2026-06-04", dueDate: "2026-06-09", status: "In Progress", progress: 55, category: "Task", type: "Task" },
  { id: "T-2409", title: "Database Performance Tuning", assignedTo: "John Anderson", department: "IT Department", priority: "Medium", dateAssigned: "2026-06-02", dueDate: "2026-06-11", status: "In Progress", progress: 40, category: "Task", type: "Task" },
  { id: "T-2410", title: "Complaint Investigation - Employee Dispute", assignedTo: "Sarah Mitchell", department: "Human Resources", priority: "High", dateAssigned: "2026-06-01", dueDate: "2026-06-06", status: "Escalated", progress: 70, category: "Complaint", type: "Complaint" },
];

export const escalations = [
  { id: "ESC-001", taskId: "T-2406", escalatedBy: "Emily Taylor", department: "IT Department", reason: "Requires additional security clearance and resources", currentStatus: "Pending Review", dateEscalated: "2026-06-04", priority: "Critical" },
  { id: "ESC-002", taskId: "T-2410", escalatedBy: "Sarah Mitchell", department: "Human Resources", reason: "Sensitive HR matter requiring senior management approval", currentStatus: "Under Investigation", dateEscalated: "2026-06-03", priority: "High" },
  { id: "ESC-003", taskId: "T-2403", escalatedBy: "Michael Chen", department: "Finance", reason: "Missing critical data from Operations department", currentStatus: "Awaiting Response", dateEscalated: "2026-06-02", priority: "High" },
];

export const notifications = [
  { id: "1", type: "assignment_created", message: "New assignment created: Server Migration Planning", timestamp: "2026-06-04 09:15 AM", read: false },
  { id: "2", type: "assignment_accepted", message: "John Anderson accepted assignment T-2409", timestamp: "2026-06-04 08:45 AM", read: false },
  { id: "3", type: "escalation_raised", message: "Emily Taylor escalated task T-2406", timestamp: "2026-06-04 07:30 AM", read: true },
  { id: "4", type: "task_completed", message: "David Brown completed assignment T-2405", timestamp: "2026-06-03 04:20 PM", read: true },
  { id: "5", type: "admin_message", message: "New message from HR Department Admin", timestamp: "2026-06-03 02:15 PM", read: true },
  { id: "6", type: "department_referral", message: "Operations Department referred a task to your department", timestamp: "2026-06-03 11:00 AM", read: true },
];

export const activityFeed = [
  { id: "1", user: "John Anderson", action: "accepted task", taskId: "T-2401", timestamp: "2026-06-04 09:30 AM" },
  { id: "2", user: "Sarah Mitchell", action: "updated progress to 65%", taskId: "T-2402", timestamp: "2026-06-04 08:15 AM" },
  { id: "3", user: "Michael Chen", action: "escalated assignment", taskId: "T-2403", timestamp: "2026-06-04 07:45 AM" },
  { id: "4", user: "Grace Williams", action: "completed assignment", taskId: "T-2404", timestamp: "2026-06-03 05:30 PM" },
  { id: "5", user: "Emily Taylor", action: "requested reassignment", taskId: "T-2406", timestamp: "2026-06-03 03:20 PM" },
];

export const auditLogs = [
  { id: "1", user: "Admin User", action: "Task Assigned", details: "Assigned T-2401 to John Anderson", timestamp: "2026-06-01 10:00 AM", previousValue: null as string | null, newValue: "John Anderson" },
  { id: "2", user: "John Anderson", action: "Task Accepted", details: "Accepted assignment T-2401", timestamp: "2026-06-01 10:15 AM", previousValue: "Pending", newValue: "Accepted" },
  { id: "3", user: "Admin User", action: "Task Reassigned", details: "Reassigned T-2408 from David Brown to Lisa Rodriguez", timestamp: "2026-06-02 11:30 AM", previousValue: "David Brown", newValue: "Lisa Rodriguez" },
  { id: "4", user: "Emily Taylor", action: "Task Escalated", details: "Escalated T-2406 to department admin", timestamp: "2026-06-04 07:30 AM", previousValue: "In Progress", newValue: "Escalated" },
  { id: "5", user: "Admin User", action: "Admin Message Sent", details: "Sent message to HR Department Admin regarding employee dispute", timestamp: "2026-06-03 02:00 PM", previousValue: null, newValue: "Message Sent" },
];

export const messages = [
  { id: "1", from: "IT Admin", to: "HR Admin", subject: "Security Clearance Request", message: "Need security clearance approval for network assessment task.", timestamp: "2026-06-04 09:00 AM", read: false },
  { id: "2", from: "Finance Admin", to: "Operations Admin", subject: "Missing Data for Q2 Report", message: "We're missing supply chain data for the quarterly report. Can you provide?", timestamp: "2026-06-03 03:30 PM", read: true },
  { id: "3", from: "HR Admin", to: "Legal Admin", subject: "Employee Dispute Consultation", message: "Need legal consultation on ongoing employee dispute case.", timestamp: "2026-06-03 11:15 AM", read: true },
];

export const kpiData = {
  totalStaff: 61,
  activeAssignments: 174,
  pendingTasks: 12,
  inProgressTasks: 45,
  completedTasks: 289,
  escalatedTasks: 8,
  overdueTasks: 5,
  avgResolutionTime: "3.2 days",
};

export const chartData = {
  weeklyActivity: [
    { day: "Mon", created: 12, completed: 8 },
    { day: "Tue", created: 15, completed: 10 },
    { day: "Wed", created: 18, completed: 14 },
    { day: "Thu", created: 10, completed: 16 },
    { day: "Fri", created: 14, completed: 12 },
  ],
  taskStatusDistribution: [
    { name: "Pending", value: 12 },
    { name: "In Progress", value: 45 },
    { name: "Completed", value: 289 },
    { name: "Escalated", value: 8 },
    { name: "Overdue", value: 5 },
  ],
  departmentProductivity: [
    { department: "IT", score: 92 },
    { department: "HR", score: 88 },
    { department: "Finance", score: 85 },
    { department: "Operations", score: 94 },
    { department: "Legal", score: 96 },
  ],
};
