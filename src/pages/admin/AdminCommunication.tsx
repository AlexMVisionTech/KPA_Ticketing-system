import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "../../store/authStore";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Textarea } from "../../components/ui/textarea";
import { Badge } from "../../components/ui/badge";
import { Send, MessageSquare, ArrowLeft, Inbox, SendHorizontal } from "lucide-react";
import { toast } from "sonner";
import api from "../../services/api";

// ── Helpers ────────────────────────────────────────────────────────────────

/** Returns the root notification ID from any message in a thread. */
function rootId(notif: any): string {
  return notif.thread_id ?? notif.id;
}

// ── Thread panel ───────────────────────────────────────────────────────────

function ThreadPanel({ notif, onBack }: { notif: any; onBack: () => void }) {
  const { user: me } = useAuthStore();
  const queryClient = useQueryClient();
  const [replyText, setReplyText] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const myId = String(me?.id ?? "");

  // Always resolve to root — pass any message ID, backend resolves to root thread
  const threadNotifId = notif.id;

  const { data: thread = [], isLoading } = useQuery({
    queryKey: ["admin-thread", rootId(notif)],
    queryFn: async () => (await api.get(`/notifications/${threadNotifId}/thread`)).data,
    refetchInterval: 8_000,
  });

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [(thread as any[]).length]);

  const sendReply = useMutation({
    mutationFn: async (content: string) =>
      api.post(`/notifications/${threadNotifId}/reply`, { content }),
    onSuccess: () => {
      setReplyText("");
      queryClient.invalidateQueries({ queryKey: ["admin-thread", rootId(notif)] });
      queryClient.invalidateQueries({ queryKey: ["admin-notifications"] });
      queryClient.invalidateQueries({ queryKey: ["admin-sent"] });
    },
    onError: (err: any) => toast.error(err?.response?.data?.detail ?? "Failed to send reply"),
  });

  // Determine conversation title / subtitle
  const root: any = (thread as any[]).find((m: any) => !m.thread_id) ?? notif;
  const otherParty =
    root.sender_id === myId
      ? root.user   // admin sent it → other party is the user (recipient)
      : root.sender; // admin received it → other party is the sender

  const otherName = otherParty
    ? `${otherParty.first_name} ${otherParty.last_name}`
    : "Unknown";

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center gap-3 pb-3 border-b border-border mb-3 shrink-0">
        <button
          onClick={onBack}
          className="p-1.5 rounded-md hover:bg-accent text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-sm truncate">{root.title ?? notif.title}</p>
          <p className="text-xs text-muted-foreground">Conversation with {otherName}</p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-3 min-h-0 pr-1">
        {isLoading ? (
          <div className="flex justify-center py-8">
            <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (thread as any[]).length === 0 ? (
          <p className="text-xs text-muted-foreground text-center py-8">No messages yet.</p>
        ) : (
          (thread as any[]).map((msg: any) => {
            const isMine = String(msg.sender_id) === myId;
            const senderObj = msg.sender;
            const senderName = senderObj
              ? `${senderObj.first_name} ${senderObj.last_name}`
              : isMine ? "You" : otherName;
            return (
              <div key={msg.id} className={`flex gap-2 ${isMine ? "flex-row-reverse" : "flex-row"}`}>
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 ${
                  isMine ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                }`}>
                  {senderName.split(" ").map((w: string) => w[0] ?? "").join("").slice(0, 2).toUpperCase()}
                </div>
                <div className="max-w-[78%]">
                  <div className={`px-3 py-2 rounded-xl text-sm leading-relaxed ${
                    isMine
                      ? "bg-primary text-primary-foreground rounded-tr-sm"
                      : "bg-muted text-foreground rounded-tl-sm"
                  }`}>
                    {msg.content}
                  </div>
                  <p className={`text-[10px] text-muted-foreground mt-0.5 ${isMine ? "text-right" : "text-left"}`}>
                    {senderName} · {new Date(msg.created_at).toLocaleString()}
                  </p>
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      {/* Reply box */}
      <div className="pt-3 border-t border-border mt-3 shrink-0">
        <div className="flex items-end gap-2">
          <textarea
            value={replyText}
            onChange={e => setReplyText(e.target.value)}
            onKeyDown={e => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                const t = replyText.trim();
                if (t) sendReply.mutate(t);
              }
            }}
            placeholder="Reply… (Enter to send, Shift+Enter for new line)"
            rows={2}
            className="flex-1 resize-none px-3 py-2 text-sm rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-ring transition-colors"
          />
          <button
            onClick={() => { const t = replyText.trim(); if (t) sendReply.mutate(t); }}
            disabled={!replyText.trim() || sendReply.isPending}
            className="flex items-center justify-center w-9 h-9 rounded-lg bg-primary text-primary-foreground disabled:opacity-40 hover:bg-primary/90 transition-colors shrink-0"
          >
            {sendReply.isPending
              ? <div className="w-3.5 h-3.5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
              : <Send className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Message item ───────────────────────────────────────────────────────────

function MessageItem({ n, myId, onOpen }: { n: any; myId: string; onOpen: () => void }) {
  const isUnread = n.status !== "Read";
  const isMsg = n.type === "Admin Message" || n.type === "User Reply";
  const isSent = String(n.sender_id) === myId;

  // Show who the other party is
  const otherParty = isSent ? n.user : n.sender;
  const otherName = otherParty
    ? `${otherParty.first_name} ${otherParty.last_name}`
    : null;

  return (
    <div
      className={`border border-border rounded-lg p-3 transition-colors ${isUnread && !isSent ? "bg-accent/30" : ""} ${isMsg ? "cursor-pointer hover:bg-accent/50" : ""}`}
      onClick={() => isMsg && onOpen()}
    >
      <div className="flex items-start justify-between gap-2 mb-1">
        <div className="flex items-center gap-2 min-w-0">
          <p className="font-medium text-sm truncate">{n.title}</p>
          {isUnread && !isSent && <Badge variant="destructive" className="text-xs shrink-0">New</Badge>}
        </div>
        <p className="text-xs text-muted-foreground shrink-0">
          {new Date(n.created_at).toLocaleDateString()}
        </p>
      </div>
      {otherName && (
        <p className="text-xs text-muted-foreground mb-1">
          {isSent ? `To: ${otherName}` : `From: ${otherName}`}
        </p>
      )}
      <p className="text-xs text-muted-foreground line-clamp-2">{n.content}</p>
      {isMsg && (
        <p className="text-[10px] text-primary mt-1 font-medium">Open conversation →</p>
      )}
    </div>
  );
}

// ── Main page ──────────────────────────────────────────────────────────────

export function AdminCommunication() {
  const { user: me } = useAuthStore();
  const queryClient = useQueryClient();
  const myId = String(me?.id ?? "");

  const [tab, setTab] = useState<"inbox" | "sent">("inbox");
  const [newMessage, setNewMessage] = useState({ toUserId: "", subject: "", message: "" });
  const [activeThread, setActiveThread] = useState<any | null>(null);

  const { data: allUsers = [] } = useQuery({
    queryKey: ["users"],
    queryFn: async () => (await api.get("/users/")).data,
  });

  const { data: departments = [] } = useQuery({
    queryKey: ["departments"],
    queryFn: async () => (await api.get("/departments/")).data,
  });

  const { data: inbox = [], isLoading: inboxLoading } = useQuery({
    queryKey: ["admin-notifications"],
    queryFn: async () => (await api.get("/notifications/")).data,
    refetchInterval: 15_000,
  });

  const { data: sent = [], isLoading: sentLoading } = useQuery({
    queryKey: ["admin-sent"],
    queryFn: async () => (await api.get("/notifications/sent")).data,
    refetchInterval: 15_000,
  });

  const unread = (inbox as any[]).filter((n: any) => n.status !== "Read").length;

  const sendMessage = useMutation({
    mutationFn: async () =>
      api.post("/notifications/", {
        user_id: newMessage.toUserId,
        title: newMessage.subject,
        content: newMessage.message,
        type: "Admin Message",
      }),
    onSuccess: () => {
      toast.success("Message sent!");
      setNewMessage({ toUserId: "", subject: "", message: "" });
      queryClient.invalidateQueries({ queryKey: ["admin-notifications"] });
      queryClient.invalidateQueries({ queryKey: ["admin-sent"] });
    },
    onError: (err: any) => toast.error(err?.response?.data?.detail ?? "Failed to send message"),
  });

  const handleSend = () => {
    if (!newMessage.toUserId) { toast.error("Please select a recipient"); return; }
    if (!newMessage.subject.trim()) { toast.error("Subject is required"); return; }
    if (!newMessage.message.trim()) { toast.error("Message is required"); return; }
    sendMessage.mutate();
  };

  const otherUsers = (allUsers as any[]).filter((u: any) => u.id !== me?.id);
  const usersByDept = (departments as any[]).map((d: any) => ({
    dept: d,
    users: otherUsers.filter((u: any) => u.departments?.some((ud: any) => ud.id === d.id)),
  }));
  const unassignedUsers = otherUsers.filter((u: any) => !u.departments || u.departments.length === 0);

  const activeList = tab === "inbox" ? (inbox as any[]) : (sent as any[]);
  const isLoading = tab === "inbox" ? inboxLoading : sentLoading;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Communication Hub</h1>
        <p className="text-muted-foreground mt-1">Send messages and hold conversations with staff and users.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {[
          { label: "Inbox", value: (inbox as any[]).length, icon: Inbox },
          { label: "Unread", value: unread, icon: MessageSquare, red: true },
          { label: "Sent", value: (sent as any[]).length, icon: SendHorizontal },
        ].map((s) => (
          <Card key={s.label}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{s.label}</CardTitle>
              <s.icon className={`h-4 w-4 ${s.red ? "text-destructive" : "text-muted-foreground"}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{s.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Compose */}
        <Card>
          <CardHeader><CardTitle>New Message</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">To</label>
                <select
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  value={newMessage.toUserId}
                  onChange={(e) => setNewMessage({ ...newMessage, toUserId: e.target.value })}
                >
                  <option value="">Select recipient…</option>
                  {usersByDept.filter(g => g.users.length > 0).map((g: any) => (
                    <optgroup key={g.dept.id} label={g.dept.name}>
                      {g.users.map((u: any) => (
                        <option key={u.id} value={u.id}>
                          {u.first_name} {u.last_name} · {u.role.name}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                  {unassignedUsers.length > 0 && (
                    <optgroup label="(No Department)">
                      {unassignedUsers.map((u: any) => (
                        <option key={u.id} value={u.id}>
                          {u.first_name} {u.last_name} · {u.role.name}
                        </option>
                      ))}
                    </optgroup>
                  )}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Subject</label>
                <Input
                  placeholder="Message subject"
                  value={newMessage.subject}
                  onChange={(e) => setNewMessage({ ...newMessage, subject: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Message</label>
                <Textarea
                  placeholder="Type your message…"
                  rows={5}
                  value={newMessage.message}
                  onChange={(e) => setNewMessage({ ...newMessage, message: e.target.value })}
                />
              </div>
              <Button onClick={handleSend} disabled={sendMessage.isPending}>
                {sendMessage.isPending
                  ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
                  : <Send className="w-4 h-4 mr-2" />}
                Send Message
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Inbox / Sent / Thread */}
        <Card className="flex flex-col" style={{ minHeight: 480 }}>
          <CardHeader className="shrink-0 pb-2">
            {activeThread ? (
              <CardTitle>Conversation</CardTitle>
            ) : (
              <div className="flex items-center gap-1">
                {(["inbox", "sent"] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setTab(t)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                      tab === t
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:bg-accent"
                    }`}
                  >
                    {t === "inbox" ? <Inbox className="w-3.5 h-3.5" /> : <SendHorizontal className="w-3.5 h-3.5" />}
                    {t === "inbox" ? `Inbox${unread > 0 ? ` (${unread})` : ""}` : "Sent"}
                  </button>
                ))}
              </div>
            )}
          </CardHeader>

          <CardContent className="flex-1 min-h-0 flex flex-col overflow-hidden">
            {activeThread ? (
              <ThreadPanel notif={activeThread} onBack={() => setActiveThread(null)} />
            ) : isLoading ? (
              <div className="flex justify-center py-8">
                <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              </div>
            ) : activeList.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">
                {tab === "inbox" ? "No messages received." : "No messages sent yet."}
              </p>
            ) : (
              <div className="space-y-2 overflow-y-auto flex-1">
                {activeList.slice(0, 30).map((n: any) => (
                  <MessageItem
                    key={n.id}
                    n={n}
                    myId={myId}
                    onOpen={() => setActiveThread(n)}
                  />
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
