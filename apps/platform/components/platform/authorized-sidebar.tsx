"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { LayoutDashboard, Network, PlugZap, Sparkles, Database, HardDrive, Layers, Cpu, Server, Bot, Zap, GitBranch, ShieldCheck, ScrollText, Shield, Building2, Users, KeyRound, CreditCard, Rocket, Key, ShieldAlert, Boxes, ChevronDown, X, Shield as ShieldIcon } from "lucide-react";
import { CUSTOMER_NAV_GROUPS, visibleGroupsForRole } from "@/lib/navigation-catalog";
import { workspaceLoginHref } from "@/lib/runtime-url-bindings";
import type { WorkspaceDiscoveryProjection } from "@spineworkspace/projection-contracts";
const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  overview: LayoutDashboard, "connector-marketplace": Network, "integration-manager": PlugZap, "activation-hub": Sparkles, knowledge: Database, "memory-continuity": HardDrive, "context-assembly": Layers, "configuration-fabric": Boxes, "capability-manager": Cpu, "mcp-pool": Server, "ai-models": Bot, automation: Zap, pipelines: GitBranch, governance: ShieldCheck, approvals: ShieldCheck, audit: ScrollText, policies: Shield, organizations: Building2, users: Users, roles: KeyRound, billing: CreditCard, deployments: Rocket, "api-keys": Key, security: ShieldAlert,
};
interface AuthorizedSidebarProps { discovery: WorkspaceDiscoveryProjection | null; discoveryState: "loading" | "ready" | "unauthenticated" | "no-membership" | "error"; isOpen: boolean; onClose: () => void; }
function SidebarSkeleton() {
  return (<div className="flex flex-col gap-3 p-3">{[1, 2, 3].map((i) => (<div key={i} className="space-y-2"><div className="h-3 w-20 animate-pulse rounded bg-neutral-800" /><div className="h-7 animate-pulse rounded bg-neutral-800/60" /><div className="h-7 animate-pulse rounded bg-neutral-800/60" /></div>))}</div>);
}
export function AuthorizedSidebar({ discovery, discoveryState, isOpen, onClose }: AuthorizedSidebarProps) {
  const pathname = usePathname();
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(() => Object.fromEntries(CUSTOMER_NAV_GROUPS.map((g) => [g.id, g.defaultOpen])));
  const toggleGroup = (groupId: string) => setOpenGroups((prev) => ({ ...prev, [groupId]: !prev[groupId] }));
  const role = discovery?.role?.toLowerCase() ?? "member";
  const groups = discovery ? visibleGroupsForRole(CUSTOMER_NAV_GROUPS, role) : [];
  return (
    <aside id="platform-navigation" aria-label="Primary navigation" className={`fixed top-0 left-0 z-40 flex h-dvh w-72 shrink-0 flex-col border-r border-neutral-800 bg-neutral-950 md:relative ${isOpen ? "flex" : "hidden md:flex"}`}>
      <div className="flex h-14 shrink-0 items-center gap-2 border-b border-neutral-800 px-4">
        <div className="flex size-8 items-center justify-center rounded-md bg-primary"><ShieldIcon className="size-4 text-primary-foreground" /></div>
        <span className="text-sm font-semibold tracking-tight text-white">SpineWorkspace</span>
        <span className="rounded bg-neutral-800 px-1 py-0.5 font-mono text-[9px] uppercase tracking-wider text-neutral-400">Platform</span>
        <button type="button" onClick={onClose} className="ml-auto p-2 text-white md:hidden" aria-label="Close navigation"><X className="size-4" /></button>
      </div>
      {discovery ? (<div className="border-b border-neutral-800 px-4 py-3"><p className="truncate font-mono text-[10px] uppercase tracking-widest text-neutral-500">{discovery.tenantId}</p><p className="mt-0.5 font-mono text-[10px] text-neutral-600">spn·{discovery.workspaceId?.slice(-6) ?? "—"}</p></div>) : null}
      <nav className="flex flex-1 flex-col overflow-y-auto p-3" aria-label="Platform navigation">
        {discoveryState === "loading" ? <SidebarSkeleton /> : discoveryState === "unauthenticated" ? (<div className="flex flex-1 flex-col items-center justify-center gap-2 p-4 text-center"><p className="text-sm text-neutral-400">Sign in to see your workspace navigation.</p><a href={workspaceLoginHref()} className="rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90">Sign in</a></div>) : discoveryState === "no-membership" ? (<div className="flex flex-1 flex-col items-center justify-center gap-2 p-4 text-center"><p className="text-sm text-neutral-400">No workspace membership found for this account.</p><p className="text-xs text-neutral-500">Contact your administrator to be added to a workspace.</p></div>) : discoveryState === "error" ? (<div className="flex flex-1 flex-col items-center justify-center gap-2 p-4 text-center"><p className="text-sm text-neutral-400">Could not load navigation.</p><button type="button" onClick={() => window.location.reload()} className="rounded-md border border-neutral-700 px-3 py-1.5 text-xs text-neutral-300 hover:bg-neutral-800">Retry</button></div>) : (groups.map((group) => {
            const isOpen = openGroups[group.id] ?? group.defaultOpen;
            return (<div key={group.id} className="flex flex-col gap-0.5"><button type="button" onClick={() => toggleGroup(group.id)} aria-expanded={isOpen} className="flex w-full items-center justify-between px-2 pb-1 pt-2 font-mono text-[10px] uppercase tracking-widest text-neutral-500 hover:text-neutral-200"><span>{group.label}</span><ChevronDown className={`size-3.5 shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`} /></button>{isOpen ? (<div className="flex flex-col gap-0.5 pl-1">{group.destinations.map((dest) => { const Icon = iconMap[dest.id] ?? LayoutDashboard; const isActive = dest.route === "/platform" ? pathname === "/platform" || pathname === "/platform/" : pathname === dest.route || pathname.startsWith(`${dest.route}/`); return (<Link key={dest.id} href={dest.route} onClick={onClose} aria-current={isActive ? "page" : undefined} title={dest.description} className={`flex items-center gap-2.5 rounded-md px-2 py-1.5 text-sm transition-colors ${isActive ? "bg-white/10 text-white" : "text-neutral-400 hover:bg-white/5 hover:text-white"}`}><Icon className="size-4 shrink-0" /><span className="flex-1 truncate">{dest.label}</span></Link>); })}</div>) : null}</div>);
          }))}
      </nav>
      {discovery ? (<div className="border-t border-neutral-800 p-3"><div className="flex items-center gap-2.5 rounded-md px-2 py-1.5"><div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-neutral-800 text-[11px] font-medium text-white">{discovery.userId.slice(0, 2).toUpperCase()}</div><div className="min-w-0"><p className="truncate text-xs font-medium text-white">{discovery.userId}</p><p className="truncate font-mono text-[10px] capitalize text-neutral-500">{role}</p></div></div></div>) : null}
    </aside>
  );
}
