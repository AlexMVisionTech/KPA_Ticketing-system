import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  ClipboardList,
  ListTodo,
  AlertTriangle,
  Users,
  Building2,
  MessageSquare,
  BarChart3,
  FileText,
  Bell,
  LogOut,
} from "lucide-react";
import { cn } from "../../lib/utils";
import { useAuthStore } from "../../store/authStore";

const BASE_NAVIGATION = [
  { name: "Dashboard", to: "/admin", icon: LayoutDashboard, end: true, superAdminOnly: false },
  { name: "Assignments", to: "/admin/assignments", icon: ClipboardList, superAdminOnly: false },
  { name: "Task Monitoring", to: "/admin/monitoring", icon: ListTodo, superAdminOnly: false },
  { name: "Escalations", to: "/admin/escalations", icon: AlertTriangle, superAdminOnly: false },
  { name: "User Management", to: "/admin/users", icon: Users, superAdminOnly: false },
  { name: "Departments", to: "/admin/departments", icon: Building2, superAdminOnly: true },
  { name: "Communication", to: "/admin/communication", icon: MessageSquare, superAdminOnly: false },
  { name: "Reports & Analytics", to: "/admin/reports", icon: BarChart3, superAdminOnly: false },
  { name: "Audit Trail", to: "/admin/audit", icon: FileText, superAdminOnly: false },
  { name: "Notifications", to: "/admin/notifications", icon: Bell, superAdminOnly: false },
];

export function AdminSidebar() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  // Admins with at least one department are scoped; super admins have none.
  const isSuperAdmin = !user?.departments || user.departments.length === 0;
  const navigation = BASE_NAVIGATION.filter(item => !item.superAdminOnly || isSuperAdmin);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="w-64 bg-card border-r border-border flex flex-col">
      <div className="p-6">
        <h1 className="text-xl font-semibold">Admin Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">IT Department</p>
      </div>

      <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
        {navigation.map((item) => (
          <NavLink
            key={item.name}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors",
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              )
            }
          >
            <item.icon className="w-5 h-5" />
            <span>{item.name}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-border space-y-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-medium">
            {user?.first_name?.[0]}{user?.last_name?.[0]}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">
              {user?.first_name} {user?.last_name}
            </p>
            <p className="text-xs text-muted-foreground truncate">
              {user?.role?.name || "Admin"}
            </p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2 text-sm text-red-500 hover:bg-accent rounded-md transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
}
