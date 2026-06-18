import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useAuthStore } from '../../store/authStore';
import { useThemeStore } from '../../store/themeStore';
import type { UserTask, UserNotification, DashboardUser } from '../../types/userDashboard';
import { mapTicket, mapNotification } from '../../lib/mappers';
import api from '../../services/api';
import { UserSidebar, type UserView } from '../../components/user/UserSidebar';
import { UserTopNav } from '../../components/user/UserTopNav';
import { KPICards } from '../../components/user/KPICards';
import { TaskTable } from '../../components/user/TaskTable';
import { TaskDetailPage } from '../../components/user/TaskDetailPage';
import { NotificationsCenter } from '../../components/user/NotificationsCenter';
import { UserAnalytics } from '../../components/user/UserAnalytics';
import { ProgressUpdateModal, type ProgressData } from '../../components/user/modals/ProgressUpdateModal';
import { EscalationModal, type EscalationData } from '../../components/user/modals/EscalationModal';
import { CompletionModal, type CompletionData } from '../../components/user/modals/CompletionModal';
import { ReassignModal, type ReassignData } from '../../components/user/modals/ReassignModal';

type Modal = 'progress' | 'escalate' | 'complete' | 'reassign' | null;

export function UserDashboard() {
  const { user: authUser, logout, isAuthenticated } = useAuthStore();
  const { darkMode, toggleTheme } = useThemeStore();
  const queryClient = useQueryClient();

  const [view, setView] = useState<UserView>('dashboard');
  const [selectedTaskBackendId, setSelectedTaskBackendId] = useState<string | null>(null);
  const [activeModal, setActiveModal] = useState<Modal>(null);
  const [modalBackendId, setModalBackendId] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (!isAuthenticated || !authUser) {
    return <Navigate to="/login" replace />;
  }
  if (authUser.role?.name === 'Admin') {
    return <Navigate to="/admin" replace />;
  }

  const dashboardUser: DashboardUser = {
    id: authUser.id,
    name: `${authUser.first_name} ${authUser.last_name}`,
    email: authUser.email,
    department: 'Information Technology',
    role: authUser.role?.name ?? 'User',
    avatar: `${authUser.first_name[0] ?? ''}${authUser.last_name[0] ?? ''}`.toUpperCase(),
    position: 'Staff Member',
  };

  // ── Queries ────────────────────────────────────────────────────────────────

  const { data: tasks = [], isLoading: tasksLoading } = useQuery<UserTask[]>({
    queryKey: ['userTickets'],
    queryFn: async () => (await api.get('/tickets/')).data.map(mapTicket),
    refetchInterval: 30_000,
  });

  const { data: notifications = [], isLoading: notifsLoading } = useQuery<UserNotification[]>({
    queryKey: ['userNotifications'],
    queryFn: async () => (await api.get('/notifications/')).data.map(mapNotification),
    refetchInterval: 15_000,
  });

  // ── Mutations ──────────────────────────────────────────────────────────────

  const updateTicket = useMutation({
    mutationFn: async ({ backendId, data }: { backendId: string; data: Record<string, unknown> }) =>
      (await api.put(`/tickets/${backendId}`, data)).data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userTickets'] });
      queryClient.invalidateQueries({ queryKey: ['userNotifications'] });
    },
  });

  const markRead = useMutation({
    mutationFn: async (id: string) => api.patch(`/notifications/${id}/read`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['userNotifications'] }),
  });

  const markAllRead = useMutation({
    mutationFn: async () => api.post('/notifications/mark-all-read'),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['userNotifications'] }),
  });

  // ── Helpers ────────────────────────────────────────────────────────────────

  const selectedTask = tasks.find(t => t.backendId === selectedTaskBackendId);
  const modalTask = tasks.find(t => t.backendId === (modalBackendId ?? selectedTaskBackendId));
  const unreadCount = notifications.filter(n => !n.read).length;

  const navigateTo = (v: UserView) => {
    setView(v);
    setSidebarOpen(false);
    if (v !== 'taskDetail') setSelectedTaskBackendId(null);
  };

  // taskId received from child components is the display ticket_number (e.g. TKT-XXXXX)
  const openTask = (taskDisplayId: string) => {
    const task = tasks.find(t => t.id === taskDisplayId) ?? tasks.find(t => t.backendId === taskDisplayId);
    if (task) {
      setSelectedTaskBackendId(task.backendId);
      setView('taskDetail');
      setSidebarOpen(false);
    }
  };

  const openModal = (modal: Modal, backendId: string) => {
    setModalBackendId(backendId);
    setActiveModal(modal);
  };

  const closeModal = () => {
    setActiveModal(null);
    setModalBackendId(null);
  };

  // ── Action handlers ────────────────────────────────────────────────────────

  const handleAccept = (backendId: string) => {
    updateTicket.mutate(
      { backendId, data: { status: 'Accepted' } },
      {
        onSuccess: () => toast.success('Task accepted'),
        onError: () => toast.error('Failed to accept task'),
      },
    );
  };

  const handleProgressSubmit = (data: ProgressData) => {
    if (!modalBackendId) return;
    updateTicket.mutate(
      { backendId: modalBackendId, data: { status: 'In Progress', progress_percentage: data.progressPercentage } },
      {
        onSuccess: () => { toast.success('Progress updated'); closeModal(); },
        onError: () => toast.error('Failed to update progress'),
      },
    );
  };

  const handleEscalateSubmit = (_data: EscalationData) => {
    if (!modalBackendId) return;
    updateTicket.mutate(
      { backendId: modalBackendId, data: { status: 'Escalated' } },
      {
        onSuccess: () => { toast.warning('Task escalated — administrator notified'); closeModal(); },
        onError: () => toast.error('Failed to escalate task'),
      },
    );
  };

  const handleCompleteSubmit = (_data: CompletionData) => {
    if (!modalBackendId) return;
    updateTicket.mutate(
      { backendId: modalBackendId, data: { status: 'Resolved', progress_percentage: 100 } },
      {
        onSuccess: () => { toast.success('Task marked as completed — awaiting admin approval'); closeModal(); },
        onError: () => toast.error('Failed to complete task'),
      },
    );
  };

  const handleReassignSubmit = (_data: ReassignData) => {
    closeModal();
    toast.info('Reassignment request submitted to administrator');
  };

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good Morning';
    if (h < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  return (
    <div className="h-screen flex flex-col bg-slate-50 dark:bg-slate-950 overflow-hidden">
      <UserTopNav
        user={dashboardUser}
        darkMode={darkMode}
        onToggleDark={toggleTheme}
        notifications={notifications}
        onViewNotifications={() => navigateTo('notifications')}
        onViewDashboard={() => navigateTo('dashboard')}
        onViewAnalytics={() => navigateTo('analytics')}
        sidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen(s => !s)}
        onLogout={logout}
      />

      <div className="flex flex-1 overflow-hidden">
        <UserSidebar
          currentView={view}
          onNavigate={navigateTo}
          tasks={tasks}
          unreadCount={unreadCount}
          open={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          userRole={dashboardUser.role}
        />

        <main className="flex-1 overflow-hidden flex flex-col">
          {view === 'dashboard' && (
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="text-xl font-bold text-slate-900 dark:text-white">
                    {greeting()}, {dashboardUser.name.split(' ')[0]}
                  </h1>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                    {dashboardUser.position} · {dashboardUser.department} · {new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="px-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">Role</span>
                    <span className="text-xs font-bold text-blue-600 dark:text-blue-400">{dashboardUser.role}</span>
                  </div>
                  <div className="px-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">Session</span>
                    <span className="text-xs font-bold text-green-600 dark:text-green-400">Active</span>
                  </div>
                </div>
              </div>

              {tasksLoading ? (
                <div className="flex justify-center py-16">
                  <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                </div>
              ) : (
                <>
                  <KPICards tasks={tasks} />
                  <TaskTable
                    tasks={tasks}
                    onViewTask={openTask}
                    onAccept={(displayId) => {
                      const task = tasks.find(t => t.id === displayId);
                      if (task) handleAccept(task.backendId);
                    }}
                    onReassign={(displayId) => {
                      const task = tasks.find(t => t.id === displayId);
                      if (task) openModal('reassign', task.backendId);
                    }}
                    onEscalate={(displayId) => {
                      const task = tasks.find(t => t.id === displayId);
                      if (task) openModal('escalate', task.backendId);
                    }}
                  />
                </>
              )}
            </div>
          )}

          {view === 'taskDetail' && selectedTask && (
            <TaskDetailPage
              task={selectedTask}
              onBack={() => navigateTo('dashboard')}
              onAccept={() => handleAccept(selectedTask.backendId)}
              onReassign={() => openModal('reassign', selectedTask.backendId)}
              onEscalate={() => openModal('escalate', selectedTask.backendId)}
              onUpdateProgress={() => openModal('progress', selectedTask.backendId)}
              onComplete={() => openModal('complete', selectedTask.backendId)}
            />
          )}

          {view === 'notifications' && (
            <NotificationsCenter
              notifications={notifications}
              isLoading={notifsLoading}
              onBack={() => navigateTo('dashboard')}
              onMarkRead={(id) => markRead.mutate(id)}
              onMarkAllRead={() => markAllRead.mutate()}
              onViewTask={(ticketId) => {
                const task = tasks.find(t => t.backendId === ticketId);
                if (task) openTask(task.id);
              }}
            />
          )}

          {view === 'analytics' && (
            <UserAnalytics darkMode={darkMode} user={dashboardUser} tasks={tasks} />
          )}
        </main>
      </div>

      {activeModal === 'progress' && modalTask && (
        <ProgressUpdateModal task={modalTask} onClose={closeModal} onSubmit={handleProgressSubmit} />
      )}
      {activeModal === 'escalate' && modalTask && (
        <EscalationModal task={modalTask} onClose={closeModal} onSubmit={handleEscalateSubmit} />
      )}
      {activeModal === 'complete' && modalTask && (
        <CompletionModal task={modalTask} onClose={closeModal} onSubmit={handleCompleteSubmit} userName={dashboardUser.name} />
      )}
      {activeModal === 'reassign' && modalTask && (
        <ReassignModal task={modalTask} onClose={closeModal} onSubmit={handleReassignSubmit} />
      )}
    </div>
  );
}
