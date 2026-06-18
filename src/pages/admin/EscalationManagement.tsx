import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import { getPriorityColor } from "../../lib/adminUtils";
import { AlertTriangle, ArrowRight, UserX, Forward } from "lucide-react";
import { toast } from "sonner";
import api from "../../services/api";

export function EscalationManagement() {
  const queryClient = useQueryClient();

  const { data: escalations = [], isLoading } = useQuery({
    queryKey: ["tickets", "Escalated"],
    queryFn: async () => (await api.get("/tickets/?status=Escalated")).data,
  });

  const updateStatus = useMutation({
    mutationFn: async ({ ticketId, status }: { ticketId: string; status: string }) =>
      api.put(`/tickets/${ticketId}`, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
      toast.success("Ticket status updated");
    },
    onError: () => toast.error("Failed to update ticket"),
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
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Escalation Management</h1>
        <p className="text-muted-foreground mt-1">Review and manage all escalated assignments.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Escalations</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{escalations.length}</div>
            <p className="text-xs text-muted-foreground mt-1">Requires review</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Critical Priority</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {escalations.filter((e: any) => e.priority === "Critical").length}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Immediate attention</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">High Priority</CardTitle>
            <AlertTriangle className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {escalations.filter((e: any) => e.priority === "High").length}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Needs review soon</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Escalated Tickets</CardTitle>
        </CardHeader>
        <CardContent>
          {escalations.length === 0 ? (
            <div className="text-center py-12 text-sm text-muted-foreground">
              No escalated tickets at this time.
            </div>
          ) : (
            <div className="space-y-4">
              {escalations.map((ticket: any) => (
                <div key={ticket.id} className="border border-border rounded-lg p-4">
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2 flex-wrap">
                        <h3 className="font-semibold text-lg">{ticket.ticket_number}</h3>
                        <Badge className={getPriorityColor(ticket.priority)}>{ticket.priority}</Badge>
                        <Badge variant="outline">{ticket.status}</Badge>
                      </div>
                      <p className="font-medium mb-1">{ticket.title}</p>
                      {ticket.assignee && (
                        <p className="text-sm mb-1">
                          <span className="font-medium">Assigned To:</span>{" "}
                          {ticket.assignee.first_name} {ticket.assignee.last_name}
                        </p>
                      )}
                      {ticket.department && (
                        <p className="text-sm mb-1">
                          <span className="font-medium">Department:</span> {ticket.department.name}
                        </p>
                      )}
                      <p className="text-sm text-muted-foreground">
                        Created {new Date(ticket.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex flex-row lg:flex-col gap-2 flex-wrap">
                      <Button
                        size="sm"
                        onClick={() => updateStatus.mutate({ ticketId: ticket.id, status: "In Progress" })}
                        disabled={updateStatus.isPending}
                      >
                        <AlertTriangle className="w-4 h-4 mr-2" />
                        Return to Progress
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => updateStatus.mutate({ ticketId: ticket.id, status: "Resolved" })}
                        disabled={updateStatus.isPending}
                      >
                        <ArrowRight className="w-4 h-4 mr-2" />
                        Mark Resolved
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => updateStatus.mutate({ ticketId: ticket.id, status: "Open" })}
                        disabled={updateStatus.isPending}
                      >
                        <UserX className="w-4 h-4 mr-2" />
                        Reassign
                      </Button>
                      <Button size="sm" variant="outline">
                        <Forward className="w-4 h-4 mr-2" />
                        Forward
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
