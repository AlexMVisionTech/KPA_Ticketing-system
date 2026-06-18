import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from "recharts";
import { Download, FileText, TrendingUp } from "lucide-react";
import api from "../../services/api";

const STATUS_COLORS = ["#f59e0b", "#8b5cf6", "#10b981", "#ef4444", "#6b7280", "#3b82f6"];

export function Reports() {
  const { data: stats } = useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: async () => (await api.get("/dashboard/stats")).data,
  });

  const { data: tickets = [] } = useQuery({
    queryKey: ["tickets"],
    queryFn: async () => (await api.get("/tickets/")).data,
  });

  const { data: users = [] } = useQuery({
    queryKey: ["users"],
    queryFn: async () => (await api.get("/users/")).data,
  });

  const totalClosed = (stats?.completed_tickets ?? 0) + (stats?.resolved_tickets ?? 0) + (stats?.closed_tickets ?? 0);
  const completionRate = stats?.total_tickets
    ? ((totalClosed / stats.total_tickets) * 100).toFixed(1)
    : "0.0";
  const escalationRate = stats?.total_tickets
    ? (((stats?.escalated_tickets ?? 0) / stats.total_tickets) * 100).toFixed(1)
    : "0.0";

  // Build workload: tickets assigned per user
  const workloadMap: Record<string, { name: string; count: number }> = {};
  tickets.forEach((t: any) => {
    if (t.assignee) {
      const key = t.assignee.id;
      const name = `${t.assignee.first_name} ${t.assignee.last_name}`;
      if (!workloadMap[key]) workloadMap[key] = { name, count: 0 };
      workloadMap[key].count++;
    }
  });
  const workloadData = Object.values(workloadMap)
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);
  const maxTasks = workloadData[0]?.count || 1;

  // Weekly activity
  const weekDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const now = new Date();
  const weeklyActivity = weekDays.map((day, i) => {
    const dayOffset = (now.getDay() + 7 - ((i + 1) % 7)) % 7;
    return {
      day,
      created: tickets.filter((t: any) => {
        const d = new Date(t.created_at);
        return Math.floor((now.getTime() - d.getTime()) / 86400000) === dayOffset;
      }).length,
      completed: tickets.filter((t: any) => {
        const resolved = t.resolved_at || t.closed_at;
        if (!resolved) return false;
        const d = new Date(resolved);
        return Math.floor((now.getTime() - d.getTime()) / 86400000) === dayOffset;
      }).length,
    };
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Reports & Analytics</h1>
          <p className="text-muted-foreground mt-1">Comprehensive system performance analytics and reports.</p>
        </div>
        <Button variant="outline">
          <Download className="w-4 h-4 mr-2" />
          Export Report
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Tickets</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.total_tickets ?? 0}</div>
            <p className="text-xs text-muted-foreground mt-1">All time</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completionRate}%</div>
            <p className="text-xs text-muted-foreground mt-1">Resolved / total</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Escalation Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{escalationRate}%</div>
            <p className="text-xs text-muted-foreground mt-1">Escalated / total</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Weekly Activity Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyActivity}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="created" fill="#8b5cf6" name="Created" />
                  <Bar dataKey="completed" fill="#10b981" name="Completed" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Status Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats?.status_distribution ?? []}
                    cx="50%"
                    cy="50%"
                    outerRadius={90}
                    dataKey="value"
                    label={(e) => `${e.name}: ${e.value}`}
                  >
                    {(stats?.status_distribution ?? []).map((_: any, i: number) => (
                      <Cell key={i} fill={STATUS_COLORS[i % STATUS_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Workload Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            {workloadData.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">No assignments yet.</p>
            ) : (
              <div className="space-y-4">
                {workloadData.map((u) => {
                  const pct = Math.round((u.count / maxTasks) * 100);
                  return (
                    <div key={u.name} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">{u.name}</span>
                        <span className="text-sm text-muted-foreground">{u.count} tasks</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div className="bg-primary h-2 rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Reports</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {[
                "Daily Activity Report",
                "Weekly Performance Summary",
                "Monthly Productivity Report",
                "User Performance Metrics",
                "Escalation Analysis Report",
              ].map((label) => (
                <Button key={label} variant="outline" className="w-full justify-start text-sm">
                  <FileText className="w-4 h-4 mr-2" />
                  {label}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
