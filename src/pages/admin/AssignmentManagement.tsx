import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Badge } from "../../components/ui/badge";
import { Plus, Eye, Trash2 } from "lucide-react";
import { toast } from "sonner";
import api from "../../services/api";
import { getStatusColor, getPriorityColor } from "../../lib/adminUtils";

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

export function AssignmentManagement() {
  const queryClient = useQueryClient();
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const { data: tickets = [], isLoading } = useQuery({
    queryKey: ["tickets"],
    queryFn: async () => (await api.get("/tickets/")).data,
  });

  const closeTicket = useMutation({
    mutationFn: async (ticketId: string) =>
      api.put(`/tickets/${ticketId}`, { status: "Closed" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
      toast.success("Ticket closed");
      setDeletingId(null);
    },
    onError: () => toast.error("Failed to close ticket"),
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
          <h1 className="text-2xl font-bold tracking-tight">Assignment Management</h1>
          <p className="text-muted-foreground mt-1">Create, view, and manage all department assignments.</p>
        </div>
        <Link to="/admin/assignments/create">
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            Create Assignment
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Assignments ({tickets.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4">Ticket #</th>
                  <th className="text-left py-3 px-4">Title</th>
                  <th className="text-left py-3 px-4">Assigned To</th>
                  <th className="text-left py-3 px-4">Department</th>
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
                      <td className="py-3 px-4 max-w-[200px] truncate">{ticket.title}</td>
                      <td className="py-3 px-4 text-sm">
                        {ticket.assignee
                          ? `${ticket.assignee.first_name} ${ticket.assignee.last_name}`
                          : <span className="text-muted-foreground italic">Unassigned</span>}
                      </td>
                      <td className="py-3 px-4 text-sm text-muted-foreground">
                        {ticket.department?.name ?? "—"}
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
                          <span className="text-sm text-muted-foreground">{progress}%</span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1">
                          <Link to={`/admin/assignments/${ticket.id}`}>
                            <Button variant="ghost" size="icon">
                              <Eye className="w-4 h-4" />
                            </Button>
                          </Link>
                          <Button
                            variant="ghost"
                            size="icon"
                            disabled={ticket.status === "Closed" || closeTicket.isPending}
                            onClick={() => {
                              setDeletingId(ticket.id);
                              closeTicket.mutate(ticket.id);
                            }}
                          >
                            <Trash2 className={`w-4 h-4 ${deletingId === ticket.id ? "text-red-400 animate-pulse" : ""}`} />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {tickets.length === 0 && (
                  <tr>
                    <td colSpan={9} className="py-8 text-center text-sm text-muted-foreground">
                      No assignments yet. Create your first assignment.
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
