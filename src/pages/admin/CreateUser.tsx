import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, User, Mail, Lock, Shield, Eye, EyeOff, UserPlus } from "lucide-react";
import { toast } from "sonner";
import api from "../../services/api";

const ROLE_DESCRIPTIONS: Record<string, string> = {
  Admin: "Full system access — can manage users, tickets, departments and reports.",
  Agent: "Can view and update assigned tickets, post internal notes.",
  Client: "Can only see and update tickets assigned to them.",
};

export function CreateUser() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    email: "",
    password: "",
    confirmPassword: "",
    role_id: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const { data: roles = [] } = useQuery({
    queryKey: ["roles"],
    queryFn: async () => (await api.get("/roles/")).data,
  });

  const createUser = useMutation({
    mutationFn: async (payload: typeof form) => {
      const { confirmPassword, ...rest } = payload;
      return (await api.post("/users/", rest)).data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      toast.success(`Account created for ${data.first_name} ${data.last_name}`);
      navigate("/admin/users");
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.detail ?? "Failed to create user");
    },
  });

  const set = (field: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm(f => ({ ...f, [field]: e.target.value }));
    setErrors(e => ({ ...e, [field]: "" }));
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.first_name.trim()) e.first_name = "First name is required.";
    if (!form.last_name.trim()) e.last_name = "Last name is required.";
    if (!form.email.trim()) e.email = "Email is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "Invalid email address.";
    if (!form.password) e.password = "Password is required.";
    else if (form.password.length < 8) e.password = "Password must be at least 8 characters.";
    if (form.password !== form.confirmPassword) e.confirmPassword = "Passwords do not match.";
    if (!form.role_id) e.role_id = "Please select a role.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) createUser.mutate(form);
  };

  const selectedRole = roles.find((r: any) => r.id === form.role_id);

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate("/admin/users")}
          className="p-2 hover:bg-accent rounded-lg transition-colors text-muted-foreground"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Create User Account</h1>
          <p className="text-muted-foreground text-sm mt-0.5">Add a new user to the system.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Personal Info */}
        <div className="bg-card border border-border rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2 mb-1">
            <User className="w-4 h-4 text-muted-foreground" />
            <h2 className="text-sm font-semibold">Personal Information</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium">First Name</label>
              <input
                type="text"
                value={form.first_name}
                onChange={set("first_name")}
                placeholder="John"
                className={`w-full h-10 px-3 rounded-lg border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring transition-colors ${errors.first_name ? "border-destructive" : "border-input"}`}
              />
              {errors.first_name && <p className="text-xs text-destructive">{errors.first_name}</p>}
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Last Name</label>
              <input
                type="text"
                value={form.last_name}
                onChange={set("last_name")}
                placeholder="Doe"
                className={`w-full h-10 px-3 rounded-lg border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring transition-colors ${errors.last_name ? "border-destructive" : "border-input"}`}
              />
              {errors.last_name && <p className="text-xs text-destructive">{errors.last_name}</p>}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="email"
                value={form.email}
                onChange={set("email")}
                placeholder="john.doe@company.com"
                className={`w-full h-10 pl-9 pr-3 rounded-lg border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring transition-colors ${errors.email ? "border-destructive" : "border-input"}`}
              />
            </div>
            {errors.email && <p className="text-xs text-destructive">{errors.email}</p>}
          </div>
        </div>

        {/* Security */}
        <div className="bg-card border border-border rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2 mb-1">
            <Lock className="w-4 h-4 text-muted-foreground" />
            <h2 className="text-sm font-semibold">Security</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={form.password}
                  onChange={set("password")}
                  placeholder="Min. 8 characters"
                  className={`w-full h-10 px-3 pr-10 rounded-lg border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring transition-colors ${errors.password ? "border-destructive" : "border-input"}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-destructive">{errors.password}</p>}
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Confirm Password</label>
              <div className="relative">
                <input
                  type={showConfirm ? "text" : "password"}
                  value={form.confirmPassword}
                  onChange={set("confirmPassword")}
                  placeholder="Re-enter password"
                  className={`w-full h-10 px-3 pr-10 rounded-lg border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring transition-colors ${errors.confirmPassword ? "border-destructive" : "border-input"}`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.confirmPassword && <p className="text-xs text-destructive">{errors.confirmPassword}</p>}
            </div>
          </div>

          {/* Password strength indicator */}
          {form.password && (
            <div className="space-y-1">
              <div className="flex gap-1">
                {[1, 2, 3, 4].map((level) => {
                  const strength =
                    (form.password.length >= 8 ? 1 : 0) +
                    (/[A-Z]/.test(form.password) ? 1 : 0) +
                    (/[0-9]/.test(form.password) ? 1 : 0) +
                    (/[^A-Za-z0-9]/.test(form.password) ? 1 : 0);
                  const colors = ["bg-destructive", "bg-orange-500", "bg-yellow-500", "bg-green-500"];
                  return (
                    <div
                      key={level}
                      className={`h-1 flex-1 rounded-full transition-colors ${level <= strength ? colors[strength - 1] : "bg-muted"}`}
                    />
                  );
                })}
              </div>
              <p className="text-[11px] text-muted-foreground">
                {["", "Weak", "Fair", "Good", "Strong"][
                  (form.password.length >= 8 ? 1 : 0) +
                  (/[A-Z]/.test(form.password) ? 1 : 0) +
                  (/[0-9]/.test(form.password) ? 1 : 0) +
                  (/[^A-Za-z0-9]/.test(form.password) ? 1 : 0)
                ] ?? ""} password
              </p>
            </div>
          )}
        </div>

        {/* Role */}
        <div className="bg-card border border-border rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2 mb-1">
            <Shield className="w-4 h-4 text-muted-foreground" />
            <h2 className="text-sm font-semibold">Role &amp; Permissions</h2>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium">Assign Role</label>
            <select
              value={form.role_id}
              onChange={set("role_id")}
              className={`w-full h-10 px-3 rounded-lg border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring transition-colors ${errors.role_id ? "border-destructive" : "border-input"}`}
            >
              <option value="">Select a role…</option>
              {roles.map((r: any) => (
                <option key={r.id} value={r.id}>{r.name}</option>
              ))}
            </select>
            {errors.role_id && <p className="text-xs text-destructive">{errors.role_id}</p>}
          </div>

          {selectedRole && (
            <div className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg border border-border">
              <Shield className="w-4 h-4 text-primary mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-medium">{selectedRole.name}</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {ROLE_DESCRIPTIONS[selectedRole.name] ?? selectedRole.description ?? "Custom role."}
                </p>
                {selectedRole.permissions?.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {selectedRole.permissions.map((p: any) => (
                      <span key={p.id} className="text-[10px] px-2 py-0.5 bg-primary/10 text-primary rounded-full font-medium">
                        {p.name}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate("/admin/users")}
            className="px-4 py-2 text-sm font-medium rounded-lg border border-input bg-background hover:bg-accent transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={createUser.isPending}
            className="flex items-center gap-2 px-5 py-2 text-sm font-semibold rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {createUser.isPending ? (
              <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
            ) : (
              <UserPlus className="w-4 h-4" />
            )}
            Create Account
          </button>
        </div>
      </form>
    </div>
  );
}
