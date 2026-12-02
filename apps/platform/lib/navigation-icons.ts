import type { ComponentType } from "react";
import {
  Activity, BookOpen, Bot, Boxes, Braces, Building2, Cable, CheckCheck, Code2, Cpu, Database,
  Eye, FileClock, FilePen, FileText, FlaskConical, Gauge, GitBranch, GitCommitHorizontal, Globe,
  HardDrive, History, Home, KeyRound, Layers, LayoutDashboard, ListChecks, Lock, Network, Package,
  Play, PlugZap, Radar, RefreshCw, Repeat, Rocket, Route, Scale, ScrollText, Server, Settings2,
  Share2, ShieldCheck, Shuffle, SlidersHorizontal, Sparkles, Split, Store, TerminalSquare, Users,
  Waypoints, Webhook, Workflow, Wrench,
} from "lucide-react";

type Icon = ComponentType<{ className?: string }>;

/** Group icons, keyed by `NavGroup.icon`. */
export const GROUP_ICONS: Record<string, Icon> = {
  home: Home, plug: PlugZap, sliders: SlidersHorizontal, sparkles: Sparkles,
  boxes: Boxes, database: Database, "git-branch": GitBranch, shield: ShieldCheck,
  code: Code2, settings: Settings2, terminal: TerminalSquare,
};

/**
 * Presentation only. The Figma Make shell gives every destination its own icon. The
 * navigation catalog decides which destinations exist and who may see them; this map only
 * picks how an already-permitted destination looks. Unknown ids fall back to the group icon.
 */
const DESTINATION_ICONS: Record<string, Icon> = {
  overview: LayoutDashboard, access: KeyRound, readiness: ListChecks, activity: History,
  "integration-manager": Cable, marketplace: Store, hosts: Server, activate: Rocket,
  environment: Globe, "workspace-drafts": FilePen, discovery: Radar, schemas: Braces,
  mappings: Shuffle, routes: Route, "config-policies": ShieldCheck, versions: GitCommitHorizontal,
  "configuration-fabric": Layers,
  twin: Sparkles, "twin-agents": Bot, domains: Network, models: Cpu, routing: Split,
  "ai-playground": FlaskConical,
  "capability-manager": Wrench, "mcp-pool": Boxes, "mcp-marketplace": Store, network: Share2,
  assets: Package,
  fabric: Workflow, knowledge: BookOpen, "memory-providers": HardDrive, continuity: RefreshCw,
  graph: Waypoints, files: FileText, help: BookOpen,
  "pipelines-home": GitBranch, runs: Play, workflows: Workflow, reconciliation: Repeat,
  approvals: CheckCheck, policies: Scale, executions: Activity, audit: ScrollText, traces: Eye,
  observability: Gauge,
  "api-reference": FileText, "api-keys": KeyRound, "api-playground": TerminalSquare,
  webhooks: Webhook, logs: FileClock, usage: Gauge,
  organizations: Building2, members: Users, security: Lock,
};

export function groupIcon(name: string): Icon {
  return GROUP_ICONS[name] ?? Home;
}

export function destinationIcon(id: string, group: string): Icon {
  return DESTINATION_ICONS[id] ?? groupIcon(group);
}
