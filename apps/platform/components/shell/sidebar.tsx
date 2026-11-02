"use client";
// Platform Shell Sidebar — System path owned by apps/platform
// Provides Platform group (Activate / Data & Memory / Intelligence / Execution & Control)
//   Integration Manager, Connector Marketplace, Activation Hub, Capability Manager, MCP Pool,
//   AI Models, Knowledge, Memory & Continuity, Automation, Pipelines, Governance, Observability,
//   Administration (Orgs/Users/Roles/Permissions/Audit/Billing/Deployments/API Keys/Security/Paywall)
// Contrasts with Product Workbench sidebar (apps/web/components/shell/domain-workbench-sidebar.tsx,
// User path owned by Product): COMMON (Home/My Work/Communications/Personal) + WORK
// (Role×Dept×Industry projections via ActiveContextBundle) + PLATFORM links.
// System path = Identity/Connector/Governance/Spine Fabric; User path = Workspace/Memory/Agent/Domain UX.

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Home,
  CheckSquare,
  MessageSquare,
  Wrench,
  Network,
  Store,
  ShieldCheck,
  Settings2,
  Shield,
  Inbox,
  ClipboardList,
  FolderOpen,
  Star,
  Bell,
  Mail,
  Calendar,
  Users,
  Phone,
  FileText,
  Layers,
  Database,
  Cpu,
  HardDrive,
  Zap,
  GitBranch,
  Gavel,
  BarChart2,
  Building2,
  UserCheck,
  Key,
  ShieldAlert,
  Activity,
  Server,
  Clock,
  Terminal,
  ChevronRight,
  ChevronDown,
  X,
  Shield as ShieldIcon,
} from "lucide-react";
import type { WorkspaceDiscoveryProjection } from "@spineworkspace/projection-contracts";

// Icon map keyed to discovery nav IDs
const navIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  home: Home,
  "my-work": CheckSquare,
  inbox: Inbox,
  tasks: ClipboardList,
  "my-queue": FolderOpen,
  approvals: ShieldCheck,
  notifications: Bell,
  "recent-work": Clock,
  favorites: Star,
  communications: MessageSquare,
  activity: Activity,
  email: Mail,
  calendar: Calendar,
  meetings: Users,
  chat: MessageSquare,
  calls: Phone,
  "docs-shared": FileText,
  personal: UserCheck,
  notes: FileText,
  "knowledge-base": Database,
  brainstorming: Layers,
  work: Wrench,
  network: Network,
  marketplace: Store,
  governance: ShieldCheck,
  admin: Settings2,
  "integration-manager": Building2,
  "connector-marketplace": Store,
  "activation-hub": Zap,
  "capability-manager": Cpu,
  "mcp-pool": Server,
  "ai-models": Cpu,
  knowledge: Database,
  "memory-continuity": HardDrive,
  automation: Zap,
  pipelines: GitBranch,
  organizations: Building2,
  users: UserCheck,
  roles: Shield,
  permissions: Key,
  audit: ShieldAlert,
  billing: FileText,
  deployments: Server,
  "api-keys": Key,
  security: ShieldAlert,
};

interface NavGroup {
  id: string;
  label: string;
  items: NavItem[];
  defaultOpen?: boolean;
}

interface NavItem {
  id: string;
  label: string;
  route: string;
  mode: "read" | "operate" | "admin";
  kernel?: string;
  badge?: number;
  children?: NavItem[];
}

interface SidebarProps {
  discovery: WorkspaceDiscoveryProjection | null;
  isOpen: boolean;
  onClose: () => void;
}

// Full Platform Control Board navigation structure per spec
const navigationGroups: NavGroup[] = [
  {
    id: "activate",
    label: "Activate",
    defaultOpen: true,
    items: [
      {
        id: "activation-hub",
        label: "Activation Hub",
        route: "/platform/activation-hub",
        mode: "admin",
        kernel: "SPINE",
      },
      {
        id: "connector-marketplace",
        label: "Connected Ecosystem",
        route: "/platform/connector-marketplace",
        mode: "read",
        kernel: "CAPABILITY",
      },
      {
        id: "integration-manager",
        label: "Integration Manager",
        route: "/platform/integration-manager",
        mode: "admin",
        kernel: "SPINE",
      },
    ],
  },
  {
    id: "data-memory",
    label: "Data & Memory",
    defaultOpen: true,
    items: [
      {
        id: "pipelines",
        label: "Pipelines",
        route: "/platform/pipelines",
        mode: "admin",
        kernel: "SYNC",
      },
      {
        id: "knowledge",
        label: "Knowledge",
        route: "/platform/knowledge",
        mode: "admin",
        kernel: "CONTEXT",
      },
      {
        id: "memory-continuity",
        label: "Memory & Continuity",
        route: "/platform/memory-continuity",
        mode: "admin",
        kernel: "CONTINUITY",
      },
    ],
  },
  {
    id: "intelligence",
    label: "Intelligence",
    defaultOpen: false,
    items: [
      {
        id: "capability-manager",
        label: "Capability Manager",
        route: "/platform/capability-manager",
        mode: "admin",
        kernel: "CAPABILITY",
      },
      {
        id: "mcp-pool",
        label: "MCP Pool",
        route: "/platform/mcp-pool",
        mode: "admin",
        kernel: "BRIDGE",
      },
      {
        id: "ai-models",
        label: "AI Models",
        route: "/platform/ai-models",
        mode: "admin",
        kernel: "CAPABILITY",
      },
    ],
  },
  {
    id: "execution-control",
    label: "Execution & Control",
    defaultOpen: false,
    items: [
      {
        id: "automation",
        label: "Automation",
        route: "/platform/automation",
        mode: "admin",
        kernel: "HERMES",
      },
      {
        id: "governance",
        label: "Governance",
        route: "/platform/governance",
        mode: "operate",
        kernel: "GOVERNANCE",
      },
      {
        id: "observability",
        label: "Observability",
        route: "/platform/observability",
        mode: "admin",
        kernel: "SYNC",
      },
    ],
  },
];

function getGroupItemsForProfile(group: NavGroup, profile: string) {
  return group.items.filter((item) => {
    if (item.mode === "admin" && profile !== "admin") return false;
    return true;
  });
}

export function Sidebar({ discovery, isOpen, onClose }: SidebarProps) {
  const pathname = usePathname();
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(
    Object.fromEntries(navigationGroups.map((g) => [g.id, g.defaultOpen ?? false]))
  );

  const profile = discovery?.role?.toLowerCase() || "operator";

  const toggleGroup = (groupId: string) => {
    setOpenGroups((prev) => ({ ...prev, [groupId]: !prev[groupId] }));
  };

  if (!discovery) {
    return (
      <aside
        id="platform-navigation"
        className={`fixed top-0 left-0 z-40 h-dvh w-72 shrink-0 flex-col border-r border-border bg-neutral-950 md:relative ${isOpen ? "flex" : "hidden md:flex"}`}
        aria-label="Primary navigation"
      >
        <div className="flex h-14 items-center gap-2 border-b border-neutral-800 px-4">
          <div className="flex size-8 items-center justify-center rounded-md bg-forest-600">
            <ShieldIcon className="size-4.5 text-white" />
          </div>
          <span className="text-sm font-semibold tracking-tight text-white">SpineWorkspace</span>
          <button
            type="button"
            onClick={onClose}
            className="ml-auto p-2 text-white md:hidden"
            aria-label="Close menu"
          >
            <X className="size-4" />
          </button>
        </div>
        <div className="flex-1 flex items-center justify-center p-4">
          <p className="text-neutral-400 text-sm">Workspace navigation is unavailable.</p>
        </div>
      </aside>
    );
  }

  return (
    <aside
      id="platform-navigation"
      className={`fixed top-0 left-0 z-40 h-dvh w-72 shrink-0 flex-col border-r border-neutral-800 bg-neutral-950 md:relative ${isOpen ? "flex" : "hidden md:flex"}`}
      aria-label="Primary navigation"
    >
      {/* Brand */}
      <div className="flex h-14 items-center gap-2 border-b border-neutral-800 px-4">
        <div className="flex size-8 items-center justify-center rounded-md bg-forest-600">
          <ShieldIcon className="size-4.5 text-white" />
        </div>
        <span className="text-sm font-semibold tracking-tight text-white">SpineWorkspace</span>
        <button
          type="button"
          onClick={onClose}
          className="ml-auto p-2 text-white md:hidden"
          aria-label="Close menu"
        >
          <X className="size-4" />
        </button>
      </div>

      {/* Workspace badge */}
      <div className="border-b border-neutral-800 px-4 py-3">
        <p className="truncate font-mono text-[10px] uppercase tracking-widest text-neutral-500">
          {discovery.tenantId}
        </p>
        <p className="mt-0.5 font-mono text-[10px] text-neutral-600">
          spn·{discovery.workspaceId?.slice(-6) || "0xA1B"}
        </p>
      </div>

      <nav className="flex flex-1 flex-col overflow-y-auto p-3" aria-label="Primary navigation">
        {navigationGroups.map((group) => {
          const items = getGroupItemsForProfile(group, profile);
          if (items.length === 0) return null;

          const isOpen = openGroups[group.id] ?? group.defaultOpen ?? false;

          return (
            <div key={group.id} className="flex flex-col gap-0.5">
              <button
                onClick={() => toggleGroup(group.id)}
                className="flex w-full items-center justify-between px-2 pb-1 pt-2 font-mono text-[10px] uppercase tracking-widest text-neutral-500 hover:text-neutral-200"
                aria-expanded={isOpen}
              >
                <span>{group.label}</span>
                <ChevronDown
                  className={`size-3.5 shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`}
                />
              </button>

              {isOpen && (
                <div className="flex flex-col gap-0.5 pl-2">
                  {items.map((item) => {
                    const Icon = navIcons[item.id] ?? Home;
                    const isActive =
                      item.route === "/" ? pathname === "/" : pathname.startsWith(item.route);
                    return (
                      <Link
                        key={item.id}
                        href={item.route}
                        onClick={onClose}
                        aria-current={isActive ? "page" : undefined}
                        className={`flex items-center gap-2.5 rounded-md px-2 py-1.5 text-sm transition-colors ${
                          isActive
                            ? "bg-forest-900/50 text-white border-l-2 border-forest-500"
                            : "text-neutral-400 hover:bg-neutral-800/50 hover:text-white"
                        }`}
                      >
                        <Icon className="size-4 shrink-0" />
                        <span className="flex-1 truncate">{item.label}</span>
                        {item.badge ? (
                          <span className="rounded-full bg-forest-500/20 px-1.5 py-0.5 font-mono text-[10px] text-forest-400">
                            {item.badge > 99 ? "99+" : item.badge}
                          </span>
                        ) : null}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}

        {/* Mobile close hint */}
        <div className="mt-4 border-t border-neutral-800 pt-3 md:hidden">
          <button
            onClick={onClose}
            className="flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-sm text-neutral-400 hover:bg-neutral-800/50 hover:text-white"
          >
            <MessageSquare className="size-4" />
            <span>Close sidebar</span>
          </button>
        </div>
      </nav>

      {/* Identity footer */}
      <div className="border-t border-neutral-800 p-3">
        <div className="flex items-center gap-2.5 rounded-md px-2 py-1.5">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-neutral-800 text-[11px] font-medium text-white">
            {discovery?.userId?.slice(0, 2).toUpperCase() || "OP"}
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-white">
              {discovery?.userId || "Operator"}
            </p>
            <p className="truncate font-mono text-[10px] text-neutral-500">
              {discovery?.role || "Operator"}
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}
