import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import { Textarea } from "../../components/ui/textarea";
import { getStatusColor, getPriorityColor } from "../../lib/adminUtils";
import { ArrowLeft, Edit, UserX, AlertTriangle, CheckCircle, Clock, Send } from "lucide-react";
import { toast } from "sonner";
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

export function TaskDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [comment, setComment] = useState("");

  const { data: ticket, isLoading, error } = useQuery({
    queryKey: ["ticket", id],
    queryFn: async () => (await api.get(`/tickets/${id}`)).data,
    enabled: !!id,
  });

  const { data: comments = [] } = useQuery({
    queryKey: ["ticket-comments", id],
    queryFn: async () => (await api.get(`/tickets/${id}/comments`)).data,
    enabled: !!id,
  });

  const updateStatus = useMutation({
    mutationFn: async (status: string) => api.put(`/tickets/${id}`, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ticket", id] });
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
      toast.success("Ticket status updated");
    },
    onError: () => toast.error("Failed to update status"),
  });

  const postComment = useMutation({
    mutationFn: async (content: string) =>
      api.post(`/tickets/${id}/comments`, { content, is_internal: false }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ticket-comments", id] });
      setComment("");
      toast.success("Comment posted");
    },
    onError: () => toast.error("Failed to post comment"),
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !ticket) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <h2 className="text-xl font-bold">Ticket Not Found</h2>
          <p className="text-muted-foreground mt-2">The requested ticket could not be found.</p>
          <Button onClick={() => navigate("/admin/assignments")} className="mt-4">
            Back to Assignments
          </Button>
        </div>
      </div>
    );
  }

  const progress = statusToProgress(ticket.status, ticket.progress_percentage);
  const elapsed = Math.floor((Date.now() - new Date(ticket.created_at).getTime()) / 86400000);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold tracking-tight">{ticket.ticket_number}</h1>
          <p className="text-muted-foreground mt-1">Complete information and activity history.</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {ticket.status !== "Resolved" && ticket.status !== "Closed" && (
            <Button
              variant="outline"
              onClick={() => updateStatus.mutate("Escalated")}
              disabled={updateStatus.isPending}
            >
              <AlertTriangle className="w-4 h-4 mr-2" />
              Escalate
            </Button>
          )}
          {(ticket.status === "Resolved" || ticket.status === "In Progress") && (
            <Button
              onClick={() => updateStatus.mutate("Closed")}
              disabled={updateStatus.isPending}
            >
              <CheckCircle className="w-4 h-4 mr-2" />
              Close Ticket
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Task Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="text-xl font-semibold mb-2">{ticket.title}</h3>
                <div className="flex items-center gap-2 mb-4 flex-wrap">
                  <Badge className={getPriorityColor(ticket.priority)}>{ticket.priority}</Badge>
                  <Badge className={getStatusColor(ticket.status)}>{ticket.status}</Badge>
                  {ticket.category && <Badge variant="outline">{ticket.category.name}</Badge>}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Ticket Number</p>
                  <p className="font-medium">{ticket.ticket_number}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Department</p>
                  <p className="font-medium">{ticket.department?.name ?? "—"}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Created By</p>
                  <p className="font-medium">
                    {ticket.creator
                      ? `${ticket.creator.first_name} ${ticket.creator.last_name}`
                      : "—"}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Assigned To</p>
                  <p className="font-medium">
                    {ticket.assignee
                      ? `${ticket.assignee.first_name} ${ticket.assignee.last_name}`
                      : <span className="text-muted-foreground italic">Unassigned</span>}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Created</p>
                  <p className="font-medium">{new Date(ticket.created_at).toLocaleDateString()}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Last Updated</p>
                  <p className="font-medium">{new Date(ticket.updated_at).toLocaleDateString()}</p>
                </div>
              </div>

              <div>
                <p className="text-sm text-muted-foreground mb-2">Progress</p>
                <div className="flex items-center gap-3">
                  <div className="flex-1 bg-muted rounded-full h-3">
                    <div
                      className="bg-primary h-3 rounded-full transition-all"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <span className="font-medium">{progress}%</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Task Description</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm leading-relaxed whitespace-pre-wrap">{ticket.description}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Comments ({comments.length})</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {comments.map((c: any) => (
                <div key={c.id} className="border border-border rounded-lg p-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium">
                      {c.author ? `${c.author.first_name} ${c.author.last_name}` : "System"}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {new Date(c.created_at).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">{c.content}</p>
                </div>
              ))}

              <div>
                <Textarea
                  placeholder="Add a comment or progress update..."
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  className="mb-3"
                />
                <Button
                  onClick={() => {
                    if (!comment.trim()) return;
                    postComment.mutate(comment);
                  }}
                  disabled={postComment.isPending || !comment.trim()}
                >
                  <Send className="w-4 h-4 mr-2" />
                  Post Comment
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Related Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-2 text-sm">
                <Clock className="w-4 h-4 text-muted-foreground" />
                <span className="text-muted-foreground">Time Elapsed:</span>
                <span className="font-medium">{elapsed} {elapsed === 1 ? "day" : "days"}</span>
              </div>
              {ticket.resolved_at && (
                <div className="flex items-center gap-2 text-sm">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span className="text-muted-foreground">Resolved:</span>
                  <span className="font-medium">{new Date(ticket.resolved_at).toLocaleDateString()}</span>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => updateStatus.mutate("In Progress")}
                disabled={updateStatus.isPending || ticket.status === "In Progress"}
              >
                <Edit className="w-4 h-4 mr-2" />
                Set In Progress
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => updateStatus.mutate("Resolved")}
                disabled={updateStatus.isPending || ticket.status === "Resolved"}
              >
                <CheckCircle className="w-4 h-4 mr-2" />
                Mark Resolved
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => updateStatus.mutate("Escalated")}
                disabled={updateStatus.isPending || ticket.status === "Escalated"}
              >
                <AlertTriangle className="w-4 h-4 mr-2" />
                Escalate
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => updateStatus.mutate("Open")}
                disabled={updateStatus.isPending}
              >
                <UserX className="w-4 h-4 mr-2" />
                Unassign / Reopen
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
