import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuthStore } from "../../store/authStore";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Textarea } from "../../components/ui/textarea";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import api from "../../services/api";

export function CreateAssignment() {
  const navigate = useNavigate();
  const { user: authUser } = useAuthStore();
  const isDeptAdmin = (authUser?.departments?.length ?? 0) > 0;

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    priority: "Medium",
    assignTo: "",
    departmentId: "",
    categoryId: "",
  });

  const { data: users = [] } = useQuery({
    queryKey: ["users"],
    queryFn: async () => (await api.get("/users/")).data,
  });

  const { data: departments = [] } = useQuery({
    queryKey: ["departments"],
    queryFn: async () => (await api.get("/departments/")).data,
  });

  // For dept admins, lock in the only available department automatically
  useEffect(() => {
    if (departments.length === 1 && !formData.departmentId) {
      setFormData(f => ({ ...f, departmentId: departments[0].id }));
    }
  }, [departments]);

  const { data: categories = [] } = useQuery({
    queryKey: ["categories"],
    queryFn: async () => (await api.get("/categories/")).data,
  });

  const createAndAssign = useMutation({
    mutationFn: async () => {
      let deptId = formData.departmentId || (departments[0]?.id ?? "");
      let catId = formData.categoryId || (categories[0]?.id ?? "");

      if (!deptId) throw new Error("Please select a department.");

      if (!catId) {
        const c = await api.post("/categories/", { name: "General Task", department_id: deptId });
        catId = c.data.id;
      }

      const ticket = await api.post("/tickets/", {
        title: formData.title,
        description: formData.description,
        priority: formData.priority,
        department_id: deptId,
        category_id: catId,
      });

      if (formData.assignTo) {
        await api.patch(`/tickets/${ticket.data.id}/assign?assignee_id=${formData.assignTo}`);
      }

      return ticket.data;
    },
    onSuccess: () => {
      toast.success("Assignment created and assigned successfully!");
      navigate("/admin/assignments");
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.detail ?? "Failed to create assignment");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) { toast.error("Title is required"); return; }
    if (!formData.description.trim()) { toast.error("Description is required"); return; }
    createAndAssign.mutate();
  };

  const nonAdminUsers = users.filter((u: any) => u.role?.name !== "Admin");

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Create Assignment Ticket</h1>
          <p className="text-muted-foreground mt-1">Fill in the details to create a new assignment.</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Assignment Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="title">Assignment Title *</Label>
                <Input
                  id="title"
                  placeholder="Enter assignment title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="priority">Priority *</Label>
                <select
                  id="priority"
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  value={formData.priority}
                  onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Critical">Critical</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description *</Label>
              <Textarea
                id="description"
                placeholder="Provide detailed description of the assignment"
                rows={4}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="department">
                  Department {isDeptAdmin && <span className="text-xs text-muted-foreground font-normal">(your department)</span>}
                </Label>
                <select
                  id="department"
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-70 disabled:cursor-not-allowed"
                  value={formData.departmentId}
                  onChange={(e) => setFormData({ ...formData, departmentId: e.target.value, categoryId: "" })}
                  disabled={isDeptAdmin}
                >
                  <option value="">Select department</option>
                  {departments.map((d: any) => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <select
                  id="category"
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  value={formData.categoryId}
                  onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                >
                  <option value="">Select category (or use default)</option>
                  {categories.map((c: any) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="assignTo">Assign To</Label>
              <select
                id="assignTo"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                value={formData.assignTo}
                onChange={(e) => setFormData({ ...formData, assignTo: e.target.value })}
              >
                <option value="">Leave unassigned</option>
                {nonAdminUsers.map((u: any) => (
                  <option key={u.id} value={u.id}>
                    {u.first_name} {u.last_name} — {u.role?.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-4 pt-4">
              <Button type="submit" disabled={createAndAssign.isPending}>
                {createAndAssign.isPending ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
                ) : null}
                {formData.assignTo ? "Create & Assign" : "Create Ticket"}
              </Button>
              <Button type="button" variant="ghost" onClick={() => navigate(-1)}>
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
