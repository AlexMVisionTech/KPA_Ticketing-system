import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link, Outlet } from 'react-router-dom';
import { QueryClient, QueryClientProvider, useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { PlusCircle, User as UserIcon, Ticket as TicketIcon, LogOut, Layers, Moon, Sun, Users } from 'lucide-react';
import { useAuthStore } from './store/authStore';
import ProtectedRoute from './routes/ProtectedRoute';
import api from './services/api';
import type { Ticket, Comment } from './types';

// ─── Auth Pages ───
import LoginPage from './pages/auth/LoginPage';
import AdminLoginPage from './pages/auth/AdminLoginPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import EmailVerificationPage from './pages/auth/EmailVerificationPage';

// ─── Admin Pages ───
import CreateUserPage from './pages/admin/CreateUserPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: false,
    },
  },
});

function App() {
  const [darkMode, setDarkMode] = useState(true);

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200">
        <QueryClientProvider client={queryClient}>
          <BrowserRouter
            future={{
              v7_startTransition: true,
              v7_relativeSplatPath: true,
            }}
          >
            <Routes>
              {/* ─── Public Auth Routes ─── */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/admin/login" element={<AdminLoginPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/verify-email" element={<EmailVerificationPage />} />

              {/* ─── Protected Routes ─── */}
              <Route element={<ProtectedRoute />}>
                <Route path="/dashboard" element={<DashboardLayout darkMode={darkMode} setDarkMode={setDarkMode} />}>
                  <Route index element={<TicketsQueueView />} />
                  <Route path="ticket/:id" element={<TicketDetailView />} />
                  <Route path="users/create" element={<CreateUserPage />} />
                </Route>
              </Route>

              {/* ─── Catch-all redirect ─── */}
              <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
          </BrowserRouter>
        </QueryClientProvider>
      </div>
    </div>
  );
}

// ─── Dashboard Layout ───

interface DashboardLayoutProps {
  darkMode: boolean;
  setDarkMode: (v: boolean) => void;
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({ darkMode, setDarkMode }) => {
  const { user, logout } = useAuthStore();
  const isAdmin = user?.role?.name === 'Admin';
  
  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-slate-100 flex flex-col border-r border-slate-850">
        <div className="p-6 border-b border-slate-800 flex items-center gap-2">
          <Layers className="text-blue-500" size={24} />
          <span className="font-bold text-lg tracking-wide">ServiceDesk Pro</span>
        </div>
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          <Link
            to="/dashboard"
            className="flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-800 text-white font-medium transition-colors"
          >
            <TicketIcon size={20} />
            <span>Tickets Queue</span>
          </Link>
          {isAdmin && (
            <Link
              to="/dashboard/users/create"
              className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:bg-slate-800 hover:text-white font-medium transition-colors"
            >
              <Users size={20} />
              <span>Create User</span>
            </Link>
          )}
        </nav>
        <div className="p-4 border-t border-slate-800 space-y-4">
          {/* Theme Toggle */}
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="w-full flex items-center gap-3 px-4 py-2 text-sm text-slate-400 hover:bg-slate-800 rounded-xl transition-colors"
          >
            {darkMode ? <Sun size={16} /> : <Moon size={16} />}
            <span>{darkMode ? 'Light Mode' : 'Dark Mode'}</span>
          </button>

          <div className="flex items-center gap-3 px-2">
            <div className="bg-blue-600 p-2 rounded-full text-white">
              <UserIcon size={16} />
            </div>
            <div className="truncate">
              <p className="text-sm font-semibold truncate">{user?.first_name} {user?.last_name}</p>
              <p className="text-xs text-slate-400 truncate">{user?.role?.name}</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-400 hover:bg-slate-800 rounded-xl transition-colors"
          >
            <LogOut size={16} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Workspace */}
      <main className="flex-1 flex flex-col overflow-hidden bg-slate-50 dark:bg-slate-950">
        <header className="h-16 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-8 bg-white dark:bg-slate-900">
          <h1 className="text-xl font-bold tracking-tight">Ticketing Operations Console</h1>
          <div className="flex items-center gap-4">
            <span className="px-3 py-1 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-xs font-semibold rounded-full border border-blue-200 dark:border-blue-800">
              Role: {user?.role?.name}
            </span>
          </div>
        </header>
        <div className="flex-1 overflow-y-auto p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

// ─── Tickets Queue View ───

const TicketsQueueView = () => {
  const queryClient = useQueryClient();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [isSubmitOpen, setIsSubmitOpen] = useState(false);

  // Fetch Tickets
  const { data: tickets = [], isLoading } = useQuery<Ticket[]>({
    queryKey: ['tickets'],
    queryFn: async () => {
      const res = await api.get('/tickets');
      return res.data;
    },
  });

  // Create Ticket Mutation
  const createTicketMutation = useMutation({
    mutationFn: async () => {
      // Mock default category/department UUIDs for client ticket creation
      const dummyId = 'a9a3b909-cd9b-449e-88ee-eb9ff18a221f';
      return api.post('/tickets', {
        title,
        description,
        priority,
        category_id: dummyId,
        department_id: dummyId
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tickets'] });
      setTitle('');
      setDescription('');
      setPriority('Medium');
      setIsSubmitOpen(false);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createTicketMutation.mutate();
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold tracking-tight">Active Tickets</h2>
        <button
          onClick={() => setIsSubmitOpen(!isSubmitOpen)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold transition-colors"
        >
          <PlusCircle size={18} />
          <span>New Ticket</span>
        </button>
      </div>

      {isSubmitOpen && (
        <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4 shadow-sm">
          <h3 className="font-bold text-lg">Submit New Ticket</h3>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-semibold mb-1 block">Subject</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg bg-slate-50 dark:bg-slate-850 border-slate-300 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="text-sm font-semibold mb-1 block">Description</label>
              <textarea
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                className="w-full px-3 py-2 border rounded-lg bg-slate-50 dark:bg-slate-850 border-slate-300 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="text-sm font-semibold mb-1 block">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg bg-slate-50 dark:bg-slate-850 border-slate-300 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </select>
            </div>
          </div>
          <div className="flex gap-3 justify-end">
            <button
              type="button"
              onClick={() => setIsSubmitOpen(false)}
              className="px-4 py-2 rounded-lg text-sm border hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createTicketMutation.isPending}
              className="px-4 py-2 rounded-lg text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700"
            >
              Submit Ticket
            </button>
          </div>
        </form>
      )}

      {isLoading ? (
        <div className="text-center py-12">Loading tickets...</div>
      ) : tickets.length === 0 ? (
        <div className="text-center py-12 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-500">
          No active tickets in queue. Submit a ticket to get started.
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 text-slate-500 text-xs font-semibold uppercase tracking-wider">
                  <th className="p-4">Ticket ID</th>
                  <th className="p-4">Subject</th>
                  <th className="p-4">Priority</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Created At</th>
                  <th className="p-4">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {tickets.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-850/50 transition-colors">
                    <td className="p-4 font-mono font-bold text-xs text-blue-600 dark:text-blue-400">{t.ticket_number}</td>
                    <td className="p-4 font-semibold">{t.title}</td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                        t.priority === 'Critical' ? 'bg-red-100 text-red-800 dark:bg-red-950/30 dark:text-red-400' :
                        t.priority === 'High' ? 'bg-orange-100 text-orange-800 dark:bg-orange-950/30 dark:text-orange-400' :
                        t.priority === 'Medium' ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/30 dark:text-blue-400' :
                        'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-400'
                      }`}>
                        {t.priority}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                        t.status === 'Resolved' || t.status === 'Closed' ? 'bg-green-100 text-green-800 dark:bg-green-950/30 dark:text-green-400' :
                        t.status === 'In Progress' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-950/30 dark:text-yellow-400' :
                        'bg-blue-100 text-blue-800 dark:bg-blue-950/30 dark:text-blue-400'
                      }`}>
                        {t.status}
                      </span>
                    </td>
                    <td className="p-4 text-sm text-slate-500">{new Date(t.created_at).toLocaleDateString()}</td>
                    <td className="p-4">
                      <Link
                        to={`ticket/${t.id}`}
                        className="text-sm font-semibold text-blue-600 hover:text-blue-500"
                      >
                        Manage
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

// ─── Ticket Detail View ───

const TicketDetailView = () => {
  const queryClient = useQueryClient();
  const ticketId = window.location.pathname.split('/').pop() || '';
  const { user } = useAuthStore();
  const [commentText, setCommentText] = useState('');
  const [isInternal, setIsInternal] = useState(false);

  // Fetch single ticket details
  const { data: ticket, isLoading } = useQuery<Ticket>({
    queryKey: ['ticket', ticketId],
    queryFn: async () => {
      const res = await api.get(`/tickets/${ticketId}`);
      return res.data;
    },
  });

  // Fetch comments
  const { data: comments = [] } = useQuery<Comment[]>({
    queryKey: ['comments', ticketId],
    queryFn: async () => {
      const res = await api.get(`/tickets/${ticketId}/comments`);
      return res.data;
    },
  });

  // Add Comment Mutation
  const addCommentMutation = useMutation({
    mutationFn: async () => {
      return api.post(`/tickets/${ticketId}/comments`, {
        content: commentText,
        is_internal: isInternal,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', ticketId] });
      setCommentText('');
      setIsInternal(false);
    },
  });

  // Resolve Ticket Mutation
  const updateStatusMutation = useMutation({
    mutationFn: async (status: string) => {
      return api.put(`/tickets/${ticketId}`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ticket', ticketId] });
      queryClient.invalidateQueries({ queryKey: ['tickets'] });
    },
  });

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addCommentMutation.mutate();
  };

  if (isLoading) {
    return <div className="text-center py-12">Loading ticket details...</div>;
  }

  if (!ticket) {
    return <div className="text-center py-12">Ticket not found</div>;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link to="/dashboard" className="text-sm font-semibold text-slate-500 hover:text-slate-700 dark:hover:text-slate-350">
          &larr; Back to queue
        </Link>
      </div>

      <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-6 shadow-sm">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <span className="font-mono text-xs font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 px-2 py-0.5 rounded border border-blue-200 dark:border-blue-800">
                {ticket.ticket_number}
              </span>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                ticket.status === 'Resolved' || ticket.status === 'Closed' ? 'bg-green-100 text-green-800 dark:bg-green-950/30 dark:text-green-400' :
                'bg-blue-100 text-blue-800 dark:bg-blue-950/30 dark:text-blue-400'
              }`}>
                {ticket.status}
              </span>
            </div>
            <h2 className="text-2xl font-bold mt-2">{ticket.title}</h2>
          </div>
          <div className="flex gap-2">
            {ticket.status !== 'Resolved' && (
              <button
                onClick={() => updateStatusMutation.mutate('Resolved')}
                className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-xl text-sm font-semibold transition-colors"
              >
                Resolve Ticket
              </button>
            )}
          </div>
        </div>

        <hr className="border-slate-200 dark:border-slate-800" />

        <div className="space-y-2">
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Description</h3>
          <p className="text-slate-700 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-slate-200/50 dark:border-slate-850">
            {ticket.description}
          </p>
        </div>
      </div>

      {/* Discussion Timeline */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold">Discussion & Activities</h3>
        <div className="space-y-4">
          {comments.map((c) => (
            <div
              key={c.id}
              className={`p-5 rounded-2xl border ${
                c.is_internal
                  ? 'bg-amber-50/50 dark:bg-amber-950/10 border-amber-200/65 dark:border-amber-900/40'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
              }`}
            >
              <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <UserIcon size={12} />
                  Staff Member {c.is_internal && <span className="text-amber-600 dark:text-amber-400 font-bold bg-amber-100 dark:bg-amber-900/30 px-1.5 py-0.5 rounded text-[10px] uppercase">Internal Note</span>}
                </span>
                <span>{new Date(c.created_at).toLocaleString()}</span>
              </div>
              <p className="text-sm text-slate-750 dark:text-slate-250 leading-relaxed">{c.content}</p>
            </div>
          ))}
        </div>

        {/* Reply Area */}
        <form onSubmit={handleCommentSubmit} className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4 shadow-sm">
          <textarea
            required
            placeholder="Write a response..."
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            rows={3}
            className="w-full px-3 py-2 border rounded-lg bg-slate-50 dark:bg-slate-850 border-slate-300 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
          />
          <div className="flex items-center justify-between">
            {user?.role?.name !== 'Client' ? (
              <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={isInternal}
                  onChange={(e) => setIsInternal(e.target.checked)}
                  className="rounded text-blue-600"
                />
                <span>Post as Internal Note</span>
              </label>
            ) : <div />}
            <button
              type="submit"
              disabled={addCommentMutation.isPending}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold transition-colors"
            >
              Post Comment
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default App;
export { queryClient };
