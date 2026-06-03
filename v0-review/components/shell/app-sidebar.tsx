"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Sunrise,
  ListOrdered,
  Wrench,
  FolderOpen,
  Database,
  ChevronDown,
  ChevronRight,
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
import { cn } from "@/lib/utils";
import { useState } from "react";

const iconMap: Record<string, React.ElementType> = {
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
};

const surfaceNav = [
  { label: "Overview", href: "/overview", icon: Sunrise, description: "Day orientation" },
  { label: "Priorities", href: "/priorities", icon: ListOrdered, description: "What & when" },
  { label: "Preparation", href: "/preparation", icon: Wrench, description: "Where & how" },
  { label: "Work", href: "/work", icon: FolderOpen, description: "Execute", hasChildren: true },
  { label: "Memory", href: "/memory", icon: Database, description: "Context layer" },
];

const workModuleNav = [
  { label: "Dashboard", href: "/work/dashboard", icon: "LayoutDashboard" },
  { label: "Strategic Hub", href: "/work/strategic-hub", icon: "Target" },
  { label: "Metrics", href: "/work/metrics", icon: "TrendingUp" },
  { label: "Analytics", href: "/work/analytics", icon: "BarChart2" },
  { label: "CRM", href: "/work/crm", icon: "Users" },
  { label: "Sales Hub", href: "/work/sales-hub", icon: "Briefcase" },
  { label: "Clients", href: "/work/clients", icon: "Building2" },
  { label: "Accounts", href: "/work/accounts", icon: "CreditCard" },
  { label: "Tasks", href: "/work/tasks", icon: "CheckSquare" },
  { label: "Documents", href: "/work/documents", icon: "FileText" },
  { label: "Workflows", href: "/work/workflows", icon: "GitBranch" },
  { label: "Calendar", href: "/work/calendar", icon: "Calendar" },
  { label: "Integration Hub", href: "/work/integration-hub", icon: "Plug" },
  { label: "Ops Command", href: "/work/ops-command", icon: "Shield" },
];

export function AppSidebar() {
  const pathname = usePathname();
  const [workExpanded, setWorkExpanded] = useState(pathname.startsWith("/work"));

  return (
    <aside
      className="flex flex-col h-full w-[220px] shrink-0"
      style={{ background: "#0E2218", borderRight: "1px solid rgba(255,255,255,0.07)" }}
    >
      {/* Logo mark */}
      <div className="px-4 pt-5 pb-4" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        <div className="flex items-center gap-2.5">
          {/* Logo mark — exact brand sigil */}
          <div
            className="h-8 w-8 rounded-md flex items-center justify-center shrink-0"
            style={{ background: "#1A3A2A" }}
          >
            <svg
              width="22"
              height="16"
              viewBox="0 0 44 32"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* Left large node */}
              <circle cx="5" cy="16" r="5" fill="#FAF8F5" />
              {/* Top-center pin node */}
              <circle cx="18" cy="5" r="3.5" fill="#FAF8F5" />
              {/* Bottom-center pin node */}
              <circle cx="18" cy="27" r="3.5" fill="#FAF8F5" />
              {/* Center large node */}
              <circle cx="30" cy="16" r="5" fill="#FAF8F5" />
              {/* Right small end node */}
              <circle cx="42" cy="16" r="2.5" fill="#FAF8F5" />
              {/* Left → top pin */}
              <path
                d="M10 16 Q13 5 14.5 5"
                stroke="#FAF8F5"
                strokeWidth="2"
                strokeLinecap="round"
                fill="none"
              />
              {/* Left → bottom pin */}
              <path
                d="M10 16 Q13 27 14.5 27"
                stroke="#FAF8F5"
                strokeWidth="2"
                strokeLinecap="round"
                fill="none"
              />
              {/* Top pin → center node */}
              <path
                d="M21.5 5 Q26 5 25 16"
                stroke="#FAF8F5"
                strokeWidth="2"
                strokeLinecap="round"
                fill="none"
              />
              {/* Bottom pin → center node */}
              <path
                d="M21.5 27 Q26 27 25 16"
                stroke="#FAF8F5"
                strokeWidth="2"
                strokeLinecap="round"
                fill="none"
              />
              {/* Center node → right end */}
              <path
                d="M35 16 Q39 16 39.5 16"
                stroke="#FAF8F5"
                strokeWidth="2"
                strokeLinecap="round"
                fill="none"
              />
            </svg>
          </div>
          <div>
            <p
              className="text-sm font-bold leading-none tracking-tight"
              style={{ color: "#FAF8F5", fontFamily: "Georgia, serif" }}
            >
              IntegrateWise
            </p>
            <p className="text-[10px] mt-0.5" style={{ color: "rgba(255,255,255,0.35)" }}>
              Workday OS
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-2 py-3 space-y-0.5 overflow-y-auto">
        <p
          className="text-[10px] font-semibold uppercase tracking-widest px-2 mb-2.5"
          style={{ color: "rgba(255,255,255,0.25)" }}
        >
          Surfaces
        </p>

        {surfaceNav.map((item) => {
          const Icon = item.icon;
          const isActive = item.hasChildren ? pathname.startsWith("/work") : pathname === item.href;
          const isWork = item.hasChildren;

          return (
            <div key={item.href}>
              {isWork ? (
                <button
                  onClick={() => setWorkExpanded(!workExpanded)}
                  className={cn(
                    "w-full flex items-center justify-between px-2.5 py-2 rounded-md text-sm transition-colors",
                    isActive ? "text-[#FAF8F5]" : "hover:text-[#FAF8F5]"
                  )}
                  style={{
                    background: isActive ? "rgba(184,148,63,0.15)" : "transparent",
                    color: isActive ? "#FAF8F5" : "rgba(255,255,255,0.45)",
                  }}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="font-medium text-sm">{item.label}</span>
                  </span>
                  {workExpanded ? (
                    <ChevronDown className="h-3 w-3" style={{ color: "rgba(255,255,255,0.25)" }} />
                  ) : (
                    <ChevronRight className="h-3 w-3" style={{ color: "rgba(255,255,255,0.25)" }} />
                  )}
                </button>
              ) : (
                <Link
                  href={item.href}
                  className="flex items-center gap-2.5 px-2.5 py-2 rounded-md text-sm transition-colors"
                  style={{
                    background: isActive ? "rgba(184,148,63,0.15)" : "transparent",
                    color: isActive ? "#FAF8F5" : "rgba(255,255,255,0.45)",
                  }}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="font-medium">{item.label}</span>
                  {isActive && (
                    <span
                      className="ml-auto h-1.5 w-1.5 rounded-full shrink-0"
                      style={{ background: "#B8943F" }}
                    />
                  )}
                </Link>
              )}

              {/* Work sub-nav */}
              {isWork && workExpanded && (
                <div
                  className="mt-0.5 ml-3 pl-3 space-y-0.5"
                  style={{ borderLeft: "1px solid rgba(255,255,255,0.08)" }}
                >
                  {workModuleNav.map((mod) => {
                    const ModIcon = iconMap[mod.icon];
                    const isModActive = pathname === mod.href;
                    return (
                      <Link
                        key={mod.href}
                        href={mod.href}
                        className="flex items-center gap-2 px-2 py-1.5 rounded-md text-xs transition-colors"
                        style={{
                          background: isModActive ? "rgba(184,148,63,0.12)" : "transparent",
                          color: isModActive ? "#D4AC58" : "rgba(255,255,255,0.35)",
                        }}
                      >
                        <ModIcon className="h-3.5 w-3.5 shrink-0" />
                        {mod.label}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* User strip */}
      <div className="px-3 py-3" style={{ borderTop: "1px solid rgba(255,255,255,0.07)" }}>
        <div className="flex items-center gap-2.5">
          <div
            className="h-7 w-7 rounded-full flex items-center justify-center text-[11px] font-semibold shrink-0"
            style={{ background: "#B8943F", color: "#0E2218" }}
          >
            NK
          </div>
          <div className="min-w-0">
            <p
              className="text-xs font-semibold truncate"
              style={{ color: "#FAF8F5", fontFamily: "Georgia, serif" }}
            >
              Nirmal K.
            </p>
            <p className="text-[10px] truncate" style={{ color: "rgba(255,255,255,0.3)" }}>
              Founder
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}
