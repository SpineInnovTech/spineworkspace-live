"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Target,
  TrendingUp,
  BarChart2,
  Users,
  Briefcase,
  Building2,
  CreditCard,
  CheckSquare,
  FileText,
  GitBranch,
  Calendar,
  Plug,
  Shield,
} from "lucide-react";

const modules = [
  { label: "Dashboard", href: "/work/dashboard", icon: LayoutDashboard },
  { label: "Strategic Hub", href: "/work/strategic-hub", icon: Target },
  { label: "Metrics", href: "/work/metrics", icon: TrendingUp },
  { label: "Analytics", href: "/work/analytics", icon: BarChart2 },
  { label: "CRM", href: "/work/crm", icon: Users },
  { label: "Sales Hub", href: "/work/sales-hub", icon: Briefcase },
  { label: "Clients", href: "/work/clients", icon: Building2 },
  { label: "Accounts", href: "/work/accounts", icon: CreditCard },
  { label: "Tasks", href: "/work/tasks", icon: CheckSquare },
  { label: "Documents", href: "/work/documents", icon: FileText },
  { label: "Workflows", href: "/work/workflows", icon: GitBranch },
  { label: "Calendar", href: "/work/calendar", icon: Calendar },
  { label: "Integration Hub", href: "/work/integration-hub", icon: Plug },
  { label: "Ops Command", href: "/work/ops-command", icon: Shield },
];

export default function WorkLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="flex h-full">
      {/* Module sub-nav */}
      <aside
        className="w-44 shrink-0 overflow-y-auto py-3"
        style={{ background: "#F5F2EB", borderRight: "1px solid #DDD8CE" }}
      >
        <p
          className="text-[10px] font-semibold uppercase tracking-widest px-3 mb-2"
          style={{ color: "#B8C8C0" }}
        >
          Modules
        </p>
        {modules.map((mod) => {
          const Icon = mod.icon;
          const isActive = pathname === mod.href;
          return (
            <Link
              key={mod.href}
              href={mod.href}
              className="flex items-center gap-2 px-3 py-2 text-xs transition-colors"
              style={{
                background: isActive ? "#EAF0EC" : "transparent",
                color: isActive ? "#1A3A2A" : "#8A9E94",
                borderRight: isActive ? "2px solid #1A3A2A" : "2px solid transparent",
                fontWeight: isActive ? 600 : 400,
              }}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              {mod.label}
            </Link>
          );
        })}
      </aside>

      {/* Module content */}
      <div className="flex-1 overflow-y-auto" style={{ background: "#FAF8F5" }}>
        {children}
      </div>
    </div>
  );
}
