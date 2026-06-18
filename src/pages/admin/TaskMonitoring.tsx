import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { Input } from "../../components/ui/input";
import { Button } from "../../components/ui/button";
import { Eye, RefreshCw } from "lucide-react";
import { getStatusColor, getPriorityColor } from "../../lib/adminUtils";
import api from "../../services/api";

function statusToProgress(status: string, progress_percentage?: number): number {
  if (status === "Resolved" || status === "Completed" || status === "Closed") {
    return 100;
  }
  if (progress_percentage !== undefined && progress_percentage !== null) {
    return progress_percentage;
  }
  const map: Record<string, number> = {
    Open: 0, Pending: 5, "In Progress": 50,
    Escalated: 30, Resolved: 100, Completed: 100, Closed: 100,
  };
  return map[status] ?? 0;
}

export function TaskMonitoring() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");

  const { data: allTickets = [], isLoading, refetch } = useQuery({
    queryKey: ["tickets"],
    queryFn: async () => (await api.get("/tickets/")).data,
  });

  const tickets = allTickets.filter((t: any) => {
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      t.ticket_number.toLowerCase().includes(q) ||
      t.title.toLowerCase().includes(q) ||
      (t.assignee && `${t.assignee.first_name} ${t.assignee.last_name}`.toLowerCase().includes(q));
    const matchStatus = !statusFilter || t.status === statusFilter;
    const matchPriority = !priorityFilter || t.priority === priorityFilter;
    return matchSearch && matchStatus && matchPriority;
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Task Monitoring Center</h1>
          <p className="text-muted-foreground mt-1">
            Monitor all department assignments and track progress in real-time.
          </p>
        </div>
        <Button variant="outline" onClick={() => refetch()}>
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-4">
        <div className="flex-1 w-full">
          <Input
            placeholder="Search by ticket #, title, or assigned user..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <select
            className="h-10 rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All Status</option>
            <option value="Open">Open</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Escalated">Escalated</option>
            <option value="Resolved">Resolved</option>
            <option value="Closed">Closed</option>
          </select>
          <select
            className="h-10 rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
          >
            <option value="">All Priority</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
            <option value="Critical">Critical</option>
          </select>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Active Assignments ({tickets.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4">Ticket</th>
                  <th className="text-left py-3 px-4">Title</th>
                  <th className="text-left py-3 px-4">Assigned To</th>
                  <th className="text-left py-3 px-4">Priority</th>
                  <th className="text-left py-3 px-4">Created</th>
                  <th className="text-left py-3 px-4">Status</th>
                  <th className="text-left py-3 px-4">Progress</th>
                  <th className="text-left py-3 px-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {tickets.map((ticket: any) => {
                  const progress = statusToProgress(ticket.status, ticket.progress_percentage);
                  return (
                    <tr key={ticket.id} className="border-b border-border hover:bg-accent/50">
                      <td className="py-3 px-4 font-medium text-xs">{ticket.ticket_number}</td>
                      <td className="py-3 px-4 max-w-[180px] truncate">{ticket.title}</td>
                      <td className="py-3 px-4 text-sm">
                        {ticket.assignee
                          ? `${ticket.assignee.first_name} ${ticket.assignee.last_name}`
                          : <span className="text-muted-foreground italic">Unassigned</span>}
                      </td>
                      <td className="py-3 px-4">
                        <Badge className={getPriorityColor(ticket.priority)}>{ticket.priority}</Badge>
                      </td>
                      <td className="py-3 px-4 text-sm text-muted-foreground">
                        {new Date(ticket.created_at).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4">
                        <Badge className={getStatusColor(ticket.status)}>{ticket.status}</Badge>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 bg-muted rounded-full h-2 w-20">
                            <div className="bg-primary h-2 rounded-full" style={{ width: `${progress}%` }} />
                          </div>
                          <span className="text-sm">{progress}%</span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <Link to={`/admin/assignments/${ticket.id}`}>
                          <Button variant="ghost" size="icon">
                            <Eye className="w-4 h-4" />
                          </Button>
                        </Link>
                      </td>
                    </tr>
                  );
                })}
                {tickets.length === 0 && (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-sm text-muted-foreground">
                      No tickets match your filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
