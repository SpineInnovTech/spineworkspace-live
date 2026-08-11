"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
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
  GitBranch,
  Workflow,
  Activity,
  UsersRound,
  Cable,
  Server,
  BrainCircuit,
  LayoutDashboard,
} from "lucide-react";
import { discovery, type NavItem } from "@/lib/data";

// Icon map keyed to discovery nav IDs
const navIcons: Record<string, typeof Home> = {
  home: Home,
  "my-work": CheckSquare,
  communications: MessageSquare,
  workbench: Wrench,
  network: Network,
  marketplace: Store,
  governance: ShieldCheck,
  admin: Settings2,
  "control-overview": LayoutDashboard,
  "control-marketplace": Store,
  "control-connectors": Cable,
  "control-mcp-servers": Server,
  "control-agents": BrainCircuit,
  "control-pipelines": GitBranch,
  "control-automations": Workflow,
  "control-observability": Activity,
  "control-governance": ShieldCheck,
  "control-settings": Settings2,
  "control-organizations": UsersRound,
  "control-users": UsersRound,
};

const controlNavItems: NavItem[] = [
  { id: "control-overview", label: "Overview", route: "/control/overview", mode: "admin" },
  { id: "control-marketplace", label: "Marketplace", route: "/control/marketplace", mode: "admin" },
  { id: "control-connectors", label: "Connectors", route: "/control/connectors", mode: "admin" },
  { id: "control-mcp-servers", label: "MCP Servers", route: "/control/mcp-servers", mode: "admin" },
  { id: "control-agents", label: "Agents", route: "/control/agents", mode: "admin" },
  { id: "control-pipelines", label: "Pipelines", route: "/control/pipelines", mode: "admin" },
  { id: "control-automations", label: "Automations", route: "/control/automations", mode: "admin" },
  {
    id: "control-observability",
    label: "Observability",
    route: "/control/observability",
    mode: "admin",
  },
  { id: "control-governance", label: "Governance", route: "/control/governance", mode: "admin" },
  { id: "control-settings", label: "Settings", route: "/control/settings", mode: "admin" },
  {
    id: "control-organizations",
    label: "Organizations",
    route: "/control/organizations",
    mode: "admin",
  },
  { id: "control-users", label: "Users", route: "/control/users", mode: "admin" },
];

export function Sidebar() {
  const pathname = usePathname();

  const operateItems = discovery.navigation.filter(
    (n) => n.mode === "read" || n.mode === "operate"
  );
  const adminItems = [
    ...discovery.navigation.filter((n) => n.mode === "admin"),
    ...controlNavItems,
  ];

  return (
    <aside className="hidden w-56 shrink-0 flex-col border-r border-border bg-card md:flex">
      {/* Brand */}
      <div className="flex h-14 items-center gap-2 border-b border-border px-4">
        <div className="flex size-6 items-center justify-center rounded-sm bg-primary">
          <Shield className="size-3.5 text-primary-foreground" />
        </div>
        <span className="text-sm font-semibold tracking-tight">IntegrateWise</span>
      </div>

      {/* Workspace badge */}
      <div className="border-b border-border px-4 py-2">
        <p className="truncate font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
          {discovery.tenant.name}
        </p>
        <p className="mt-0.5 font-mono text-[10px] text-muted-foreground/60">
          spn·{discovery.spineNetworkId.slice(-6)}
        </p>
      </div>

      <nav className="flex flex-1 flex-col overflow-y-auto p-3" aria-label="Primary navigation">
        <div className="flex flex-col gap-0.5">
          <span className="px-2 pb-1 pt-2 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            Workspace
          </span>
          {operateItems.map((item) => {
            const Icon = navIcons[item.id] ?? Home;
            const active = item.route === "/" ? pathname === "/" : pathname.startsWith(item.route);
            return (
              <Link
                key={item.id}
                href={item.route}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-2.5 rounded-md px-2 py-1.5 text-sm transition-colors ${
                  active
                    ? "bg-accent text-foreground"
                    : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"
                }`}
              >
                <Icon className="size-4 shrink-0" />
                <span className="flex-1 truncate">{item.label}</span>
                {item.badge ? (
                  <span className="rounded-full bg-primary/15 px-1.5 py-0.5 font-mono text-[10px] text-primary">
                    {item.badge}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </div>

        {adminItems.length > 0 && (
          <div className="mt-4 flex flex-col gap-0.5">
            <span className="px-2 pb-1 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              Admin
            </span>
            {adminItems.map((item) => {
              const Icon = navIcons[item.id] ?? Settings2;
              const active =
                item.route === "/"
                  ? pathname === "/"
                  : pathname === item.route || pathname.startsWith(`${item.route}/`);
              return (
                <Link
                  key={item.id}
                  href={item.route}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center gap-2.5 rounded-md px-2 py-1.5 text-sm transition-colors ${
                    active
                      ? "bg-accent text-foreground"
                      : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"
                  }`}
                >
                  <Icon className="size-4 shrink-0" />
                  <span className="flex-1 truncate">{item.label}</span>
                </Link>
              );
            })}
          </div>
        )}
      </nav>

      {/* Identity footer */}
      <div className="border-t border-border p-3">
        <div className="flex items-center gap-2.5 rounded-md px-2 py-1.5">
          <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-secondary text-[10px] font-medium">
            {discovery.identity.name.slice(0, 2).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-medium">{discovery.identity.name}</p>
            <p className="truncate font-mono text-[10px] text-muted-foreground">
              {discovery.identity.role}
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}
