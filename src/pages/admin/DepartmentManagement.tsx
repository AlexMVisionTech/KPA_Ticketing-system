import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Building2, Plus, Pencil, Trash2, Users, X, Check, UserPlus, UserMinus,
} from "lucide-react";
import { toast } from "sonner";
import api from "../../services/api";

// ── Types ──────────────────────────────────────────────────────────────────

interface Dept {
  id: string;
  name: string;
  description: string | null;
  created_at: string;
}

interface UserRecord {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  role: { name: string };
  departments: { id: string; name: string }[];
}

// ── Inline editable row ────────────────────────────────────────────────────

function DeptRow({
  dept,
  members,
  allUsers,
  onEdit,
  onDelete,
  onAddMember,
  onRemoveMember,
}: {
  dept: Dept;
  members: UserRecord[];
  allUsers: UserRecord[];
  onEdit: (id: string, name: string, description: string) => void;
  onDelete: (id: string) => void;
  onAddMember: (deptId: string, userId: string) => void;
  onRemoveMember: (deptId: string, userId: string) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(dept.name);
  const [desc, setDesc] = useState(dept.description ?? "");
  const [addingUser, setAddingUser] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState("");

  const notMembers = allUsers.filter(u => !members.some(m => m.id === u.id));

  const saveEdit = () => {
    if (!name.trim()) return;
    onEdit(dept.id, name.trim(), desc.trim());
    setEditing(false);
  };

  const cancelEdit = () => {
    setName(dept.name);
    setDesc(dept.description ?? "");
    setEditing(false);
  };

  return (
    <div className="border border-border rounded-xl overflow-hidden">
      {/* Header row */}
      <div className="flex items-center gap-4 p-4 bg-card hover:bg-accent/30 transition-colors">
        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
          <Building2 className="w-5 h-5 text-primary" />
        </div>

        {editing ? (
          <div className="flex-1 flex flex-col sm:flex-row gap-2">
            <input
              autoFocus
              value={name}
              onChange={e => setName(e.target.value)}
              className="flex-1 h-8 px-2 text-sm border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder="Department name"
            />
            <input
              value={desc}
              onChange={e => setDesc(e.target.value)}
              className="flex-[2] h-8 px-2 text-sm border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder="Description (optional)"
            />
            <div className="flex gap-1">
              <button onClick={saveEdit} className="p-1.5 text-green-600 hover:bg-green-50 dark:hover:bg-green-950/40 rounded-md">
                <Check className="w-4 h-4" />
              </button>
              <button onClick={cancelEdit} className="p-1.5 text-muted-foreground hover:bg-accent rounded-md">
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-sm">{dept.name}</p>
            {dept.description && (
              <p className="text-xs text-muted-foreground mt-0.5 truncate">{dept.description}</p>
            )}
          </div>
        )}

        {!editing && (
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => setExpanded(v => !v)}
              className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              <Users className="w-3.5 h-3.5" />
              {members.length} member{members.length !== 1 ? "s" : ""}
            </button>
            <button
              onClick={() => { setEditing(true); setExpanded(true); }}
              className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-accent rounded-md transition-colors"
              title="Edit"
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onDelete(dept.id)}
              className="p-1.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-md transition-colors"
              title="Delete"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Members panel */}
      {expanded && (
        <div className="border-t border-border bg-muted/30 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Members</span>
            {!addingUser && (
              <button
                onClick={() => setAddingUser(true)}
                className="flex items-center gap-1.5 text-xs text-primary hover:underline"
              >
                <UserPlus className="w-3.5 h-3.5" /> Add member
              </button>
            )}
          </div>

          {addingUser && (
            <div className="flex gap-2">
              <select
                value={selectedUserId}
                onChange={e => setSelectedUserId(e.target.value)}
                className="flex-1 h-8 px-2 text-sm border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
              >
                <option value="">Select a user…</option>
                {notMembers.map(u => (
                  <option key={u.id} value={u.id}>
                    {u.first_name} {u.last_name} — {u.role.name}
                  </option>
                ))}
              </select>
              <button
                onClick={() => {
                  if (selectedUserId) {
                    onAddMember(dept.id, selectedUserId);
                    setSelectedUserId("");
                    setAddingUser(false);
                  }
                }}
                disabled={!selectedUserId}
                className="px-3 h-8 text-xs font-semibold bg-primary text-primary-foreground rounded-md disabled:opacity-50 hover:bg-primary/90 transition-colors"
              >
                Add
              </button>
              <button
                onClick={() => { setAddingUser(false); setSelectedUserId(""); }}
                className="px-3 h-8 text-xs text-muted-foreground border border-input rounded-md hover:bg-accent transition-colors"
              >
                Cancel
              </button>
            </div>
          )}

          {members.length === 0 ? (
            <p className="text-xs text-muted-foreground">No members yet. Add someone above.</p>
          ) : (
            <div className="space-y-1">
              {members.map(u => (
                <div key={u.id} className="flex items-center gap-3 py-1.5 px-2 rounded-lg hover:bg-accent/50 group">
                  <div className="w-7 h-7 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-semibold shrink-0">
                    {u.first_name[0]}{u.last_name[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">{u.first_name} {u.last_name}</p>
                    <p className="text-xs text-muted-foreground">{u.email} · {u.role.name}</p>
                  </div>
                  <button
                    onClick={() => onRemoveMember(dept.id, u.id)}
                    className="opacity-0 group-hover:opacity-100 p-1 text-muted-foreground hover:text-destructive transition-all"
                    title="Remove from department"
                  >
                    <UserMinus className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ── Main page ──────────────────────────────────────────────────────────────

export function DepartmentManagement() {
  const queryClient = useQueryClient();
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState("");
  const [newDesc, setNewDesc] = useState("");

  const { data: departments = [], isLoading: deptsLoading } = useQuery<Dept[]>({
    queryKey: ["departments"],
    queryFn: async () => (await api.get("/departments/")).data,
  });

  const { data: users = [] } = useQuery<UserRecord[]>({
    queryKey: ["users"],
    queryFn: async () => (await api.get("/users/")).data,
  });

  // ── Mutations ────────────────────────────────────────────────────────────

  const createDept = useMutation({
    mutationFn: async ({ name, description }: { name: string; description: string }) =>
      api.post("/departments/", { name, description: description || null }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["departments"] });
      toast.success("Department created");
      setCreating(false);
      setNewName("");
      setNewDesc("");
    },
    onError: (err: any) => toast.error(err?.response?.data?.detail ?? "Failed to create department"),
  });

  const updateDept = useMutation({
    mutationFn: async ({ id, name, description }: { id: string; name: string; description: string }) =>
      api.put(`/departments/${id}`, { name, description: description || null }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["departments"] });
      toast.success("Department updated");
    },
    onError: (err: any) => toast.error(err?.response?.data?.detail ?? "Failed to update department"),
  });

  const deleteDept = useMutation({
    mutationFn: async (id: string) => api.delete(`/departments/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["departments"] });
      toast.success("Department deleted");
    },
    onError: (err: any) => toast.error(err?.response?.data?.detail ?? "Failed to delete department"),
  });

  const addMember = useMutation({
    mutationFn: async ({ deptId, userId }: { deptId: string; userId: string }) =>
      api.post(`/departments/${deptId}/members/${userId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["departments"] });
      queryClient.invalidateQueries({ queryKey: ["users"] });
      toast.success("Member added");
    },
    onError: (err: any) => toast.error(err?.response?.data?.detail ?? "Failed to add member"),
  });

  const removeMember = useMutation({
    mutationFn: async ({ deptId, userId }: { deptId: string; userId: string }) =>
      api.delete(`/departments/${deptId}/members/${userId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["departments"] });
      queryClient.invalidateQueries({ queryKey: ["users"] });
      toast.success("Member removed");
    },
    onError: (err: any) => toast.error(err?.response?.data?.detail ?? "Failed to remove member"),
  });

  // ── Derived data ─────────────────────────────────────────────────────────

  // Build member list per department from the users response (avoids extra requests)
  const membersByDept = (deptId: string): UserRecord[] =>
    users.filter((u: UserRecord) => u.departments?.some((d: any) => d.id === deptId));

  const unassigned = users.filter((u: UserRecord) => !u.departments || u.departments.length === 0);

  if (deptsLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Department Management</h1>
          <p className="text-muted-foreground mt-1">Create departments and assign staff members.</p>
        </div>
        <button
          onClick={() => setCreating(true)}
          className="flex items-center gap-2 px-4 py-2 text-sm font-semibold bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
        >
          <Plus className="w-4 h-4" /> New Department
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: "Departments", value: departments.length, icon: Building2, color: "text-primary", bg: "bg-primary/10" },
          { label: "Staff Assigned", value: users.length - unassigned.length, icon: Users, color: "text-green-600 dark:text-green-400", bg: "bg-green-50 dark:bg-green-950/40" },
          { label: "Unassigned Users", value: unassigned.length, icon: Users, color: "text-orange-600 dark:text-orange-400", bg: "bg-orange-50 dark:bg-orange-950/40" },
        ].map(s => (
          <div key={s.label} className="bg-card border border-border rounded-xl p-4 flex items-center gap-4">
            <div className={`w-10 h-10 rounded-lg ${s.bg} flex items-center justify-center`}>
              <s.icon className={`w-5 h-5 ${s.color}`} />
            </div>
            <div>
              <p className="text-2xl font-bold">{s.value}</p>
              <p className="text-xs text-muted-foreground">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Create form */}
      {creating && (
        <div className="bg-card border border-primary/40 rounded-xl p-5 space-y-3">
          <h3 className="text-sm font-semibold">New Department</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground">Name *</label>
              <input
                autoFocus
                value={newName}
                onChange={e => setNewName(e.target.value)}
                placeholder="e.g. Information Technology"
                className="w-full h-9 px-3 text-sm border border-input rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground">Description</label>
              <input
                value={newDesc}
                onChange={e => setNewDesc(e.target.value)}
                placeholder="Brief description (optional)"
                className="w-full h-9 px-3 text-sm border border-input rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
          </div>
          <div className="flex gap-2 justify-end">
            <button
              onClick={() => { setCreating(false); setNewName(""); setNewDesc(""); }}
              className="px-4 py-2 text-sm border border-input rounded-lg hover:bg-accent transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={() => { if (newName.trim()) createDept.mutate({ name: newName.trim(), description: newDesc.trim() }); }}
              disabled={!newName.trim() || createDept.isPending}
              className="flex items-center gap-2 px-4 py-2 text-sm font-semibold bg-primary text-primary-foreground rounded-lg disabled:opacity-50 hover:bg-primary/90 transition-colors"
            >
              {createDept.isPending ? <div className="w-3.5 h-3.5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
              Create
            </button>
          </div>
        </div>
      )}

      {/* Department list */}
      {departments.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 border border-dashed border-border rounded-xl text-muted-foreground">
          <Building2 className="w-10 h-10 mb-3 opacity-30" />
          <p className="text-sm">No departments yet.</p>
          <p className="text-xs mt-1">Click "New Department" to get started.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {departments.map(dept => (
            <DeptRow
              key={dept.id}
              dept={dept}
              members={membersByDept(dept.id)}
              allUsers={users}
              onEdit={(id, name, description) => updateDept.mutate({ id, name, description })}
              onDelete={(id) => {
                if (confirm(`Delete department "${dept.name}"? This cannot be undone.`)) {
                  deleteDept.mutate(id);
                }
              }}
              onAddMember={(deptId, userId) => addMember.mutate({ deptId, userId })}
              onRemoveMember={(deptId, userId) => removeMember.mutate({ deptId, userId })}
            />
          ))}
        </div>
      )}

      {/* Unassigned users panel */}
      {unassigned.length > 0 && (
        <div className="bg-card border border-border rounded-xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <Users className="w-4 h-4 text-orange-500" />
            <h3 className="text-sm font-semibold">Unassigned Users ({unassigned.length})</h3>
            <span className="text-xs text-muted-foreground">— not yet added to any department</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {unassigned.map(u => (
              <div key={u.id} className="flex items-center gap-2 px-3 py-1.5 bg-muted rounded-full text-xs">
                <div className="w-5 h-5 rounded-full bg-primary/20 text-primary flex items-center justify-center text-[10px] font-semibold">
                  {u.first_name[0]}{u.last_name[0]}
                </div>
                <span>{u.first_name} {u.last_name}</span>
                <span className="text-muted-foreground">· {u.role.name}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
