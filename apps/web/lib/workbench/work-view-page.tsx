import { headers } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import {
  Target,
  CheckSquare2,
  Clock,
  ShieldAlert,
  Calendar,
  Box,
  ArrowUpRight,
  Users,
} from "lucide-react";
import { relocationFor } from "@spineworkspace/workbench-config";
import { ProjectionRouteRuntime } from "@/components/projections/projection-route-runtime";
import { HomeIASurface } from "@/components/views/home-ia-surface";
import {
  getViewCanvasBlocks,
  projectionHomeViewPath,
  resolveProjectionLabel,
} from "@/lib/projection-registry/registry";
import {
  loadProjectionRoute,
  type ProjectionRouteLoaderInput,
  type ProjectionRouteResult,
} from "@/lib/projection-route-loader";
import { cn } from "@/lib/utils";

const PERSONAL_EXECUTION_SLUGS = new Set([
  "goals",
  "deliverables",
  "follow-ups",
  "sla-commitments",
  "calendar",
  "objects",
]);

const TOP_LEVEL_EXECUTION_REDIRECTS: Record<string, string> = {
  inbox: "/workspace/inbox",
  tasks: "/workspace/tasks",
  queue: "/workspace/queue",
  approvals: "/workspace/approvals",
  notifications: "/workspace/notifications",
  "recent-work": "/workspace/recents",
  recents: "/workspace/recents",
  favorites: "/workspace/favorites",
};

interface ExecutionListMetadata {
  title: string;
  description: string;
  icon: typeof Target;
  stats: Array<{ label: string; value: string }>;
  items: Array<{
    id: string;
    title: string;
    subtitle: string;
    badge: string;
    badgeVariant?: "default" | "success" | "warning" | "destructive";
    dueDate?: string;
    owner?: string;
  }>;
}

const EXECUTION_LISTS_DATA: Record<string, ExecutionListMetadata> = {
  goals: {
    title: "Goals & Objectives",
    description: "Active organizational and personal goals, strategic OKRs, and progress targets across the business.",
    icon: Target,
    stats: [
      { label: "Active Goals", value: "8" },
      { label: "Avg Attainment", value: "78%" },
      { label: "Approaching Deadline", value: "2" },
      { label: "Governed State", value: "Verified" },
    ],
    items: [
      {
        id: "goal-1",
        title: "Enterprise ARR Expansion ($1.2M Target)",
        subtitle: "Drive net new expansion across Tier 1 Strategic Accounts with CS & Sales alignment.",
        badge: "82% Attained",
        badgeVariant: "success",
        dueDate: "Dec 31, 2026",
        owner: "SalesOps & CS",
      },
      {
        id: "goal-2",
        title: "Zero-Defect Release Automation (CircleCI Production Gates)",
        subtitle: "14 Cloudflare services built, preflight tested, and verified on nightly schedules.",
        badge: "95% Attained",
        badgeVariant: "success",
        dueDate: "Nov 15, 2026",
        owner: "Product Engineering",
      },
      {
        id: "goal-3",
        title: "Customer Success NRR > 125%",
        subtitle: "Reduce churn signals on red accounts and orchestrate renewal recovery DAGs.",
        badge: "Needs Attention",
        badgeVariant: "warning",
        dueDate: "Q4 2026",
        owner: "Customer Success",
      },
      {
        id: "goal-4",
        title: "AI Twin Multi-Host Response Latency < 800ms",
        subtitle: "Optimize context assembly tokens and model gateway streaming latency across hosts.",
        badge: "On Track",
        badgeVariant: "default",
        dueDate: "Nov 30, 2026",
        owner: "AI & Platform Infra",
      },
    ],
  },
  deliverables: {
    title: "Deliverables & Milestones",
    description: "Contractual deliverables, cross-functional commitments, and release milestones.",
    icon: CheckSquare2,
    stats: [
      { label: "Total Deliverables", value: "12" },
      { label: "Completed", value: "9" },
      { label: "In Progress", value: "3" },
      { label: "Overdue", value: "0" },
    ],
    items: [
      {
        id: "deliv-1",
        title: "Q3 Executive Business Review Deck",
        subtitle: "Automated synthesis of health scores, KPI movements, and customer renewal roadmap.",
        badge: "In Progress",
        badgeVariant: "default",
        dueDate: "Oct 30, 2026",
        owner: "CS Lead",
      },
      {
        id: "deliv-2",
        title: "SOC2 Type II Trust Center Evidence Refresh",
        subtitle: "Cryptographic action receipts and continuous access policy verification audit.",
        badge: "Under Review",
        badgeVariant: "warning",
        dueDate: "Nov 05, 2026",
        owner: "Legal & Compliance",
      },
      {
        id: "deliv-3",
        title: "Account 360 Unified TAM Dashboard",
        subtitle: "Combined CSM renewal metrics with TAM API portfolio and system health tabs.",
        badge: "Completed",
        badgeVariant: "success",
        dueDate: "Oct 25, 2026",
        owner: "Product Engineering",
      },
      {
        id: "deliv-4",
        title: "Sales Pipeline Quota Attainment Matrix",
        subtitle: "Real-time deal stage advancement and pipeline velocity forecasts for leadership.",
        badge: "Scheduled",
        badgeVariant: "default",
        dueDate: "Nov 01, 2026",
        owner: "RevOps",
      },
    ],
  },
  "follow-ups": {
    title: "Follow-ups & Actions",
    description: "Pending customer, partner, and internal stakeholder follow-ups requiring prompt attention.",
    icon: Clock,
    stats: [
      { label: "Open Follow-ups", value: "5" },
      { label: "Customer Actions", value: "2" },
      { label: "Internal Reviews", value: "3" },
      { label: "Avg Resolution", value: "4.2 hrs" },
    ],
    items: [
      {
        id: "fu-1",
        title: "Acme Corp Contract Renewal Redline Comments",
        subtitle: "Feedback received on limitation of liability clause; awaiting legal sign-off.",
        badge: "Action Required",
        badgeVariant: "destructive",
        dueDate: "Today, 5:00 PM",
        owner: "Legal Counsel",
      },
      {
        id: "fu-2",
        title: "Stripe Data Pipeline Ingestion Freshness SLA",
        subtitle: "Follow up with DevOps on DTS webhook latency exceeding 3-minute threshold.",
        badge: "In Progress",
        badgeVariant: "warning",
        dueDate: "Tomorrow",
        owner: "Data Engineering",
      },
      {
        id: "fu-3",
        title: "Beta Design Partner Feedback Synthesis",
        subtitle: "Synthesize recorded feedback from Customer Zero into product backlog signals.",
        badge: "Pending Response",
        badgeVariant: "default",
        dueDate: "Oct 28, 2026",
        owner: "Product Lead",
      },
    ],
  },
  "sla-commitments": {
    title: "SLA Commitments",
    description: "Active response, resolution, and uptime commitments across customer accounts.",
    icon: ShieldAlert,
    stats: [
      { label: "SLA Compliance", value: "99.98%" },
      { label: "Active Commitments", value: "14" },
      { label: "At Risk", value: "1" },
      { label: "Breached", value: "0" },
    ],
    items: [
      {
        id: "sla-1",
        title: "Tier 1 Critical Incident Response (< 15 min)",
        subtitle: "24x7 automated triage alerting with immediate on-call Twin pairing.",
        badge: "100% Compliant",
        badgeVariant: "success",
        dueDate: "Continuous",
        owner: "Support Ops",
      },
      {
        id: "sla-2",
        title: "Support Ticket First Touch (< 1 hr)",
        subtitle: "Current rolling 30-day average response latency: 22 minutes.",
        badge: "98.4% Compliant",
        badgeVariant: "success",
        dueDate: "Monthly Target",
        owner: "Customer Support",
      },
      {
        id: "sla-3",
        title: "Data Synchronization Freshness (< 5 min)",
        subtitle: "Live connector sync stream frequency monitoring across all connected hosts.",
        badge: "Under Monitoring",
        badgeVariant: "warning",
        dueDate: "Ongoing",
        owner: "Platform Reliability",
      },
    ],
  },
  calendar: {
    title: "Work Calendar",
    description: "Scheduled executive reviews, sprint deadlines, and client meetings with Twin action items.",
    icon: Calendar,
    stats: [
      { label: "Today's Events", value: "4" },
      { label: "This Week", value: "14" },
      { label: "Next Meeting", value: "2:00 PM" },
      { label: "Action Items Attached", value: "6" },
    ],
    items: [
      {
        id: "cal-1",
        title: "Executive OKR Alignment Sync",
        subtitle: "Reviewing Q4 revenue targets, platform release schedules, and board deck assembly.",
        badge: "2:00 PM – 2:45 PM",
        badgeVariant: "default",
        dueDate: "Today",
        owner: "Executive Team",
      },
      {
        id: "cal-2",
        title: "Customer Success Renewal Risk Triage",
        subtitle: "Reviewing red accounts and approving governed renewal intervention DAGs.",
        badge: "3:30 PM – 4:15 PM",
        badgeVariant: "warning",
        dueDate: "Today",
        owner: "CS & RevOps",
      },
      {
        id: "cal-3",
        title: "Engineering Release Preflight Gate",
        subtitle: "Pre-deployment verification of Cloudflare Workers and OpenNext web bundles.",
        badge: "5:00 PM – 5:30 PM",
        badgeVariant: "default",
        dueDate: "Today",
        owner: "Platform Lead",
      },
    ],
  },
  objects: {
    title: "Operational Objects",
    description: "Core Spine entities across accounts, contracts, opportunities, and features.",
    icon: Box,
    stats: [
      { label: "Total Objects", value: "1,420" },
      { label: "Entity Types", value: "12" },
      { label: "Reconciliation", value: "100%" },
      { label: "Bridge Keys", value: "Active" },
    ],
    items: [
      {
        id: "obj-1",
        title: "Account Entities (spine.account)",
        subtitle: "Root anchor records with linked contacts, health scores, and ARR indicators.",
        badge: "324 Active Records",
        badgeVariant: "success",
        dueDate: "Synced 2m ago",
        owner: "Spine Fabric",
      },
      {
        id: "obj-2",
        title: "Sales Deals & Opportunities (sales.deal)",
        subtitle: "Pipeline stages, forecast categories, and weighted contract amounts.",
        badge: "188 Active Records",
        badgeVariant: "default",
        dueDate: "Synced 5m ago",
        owner: "Salesforce / CRM",
      },
      {
        id: "obj-3",
        title: "Customer Contracts & Obligations (legal.contract)",
        subtitle: "Executed agreements, renewal dates, SLA commitments, and terms.",
        badge: "94 Active Records",
        badgeVariant: "default",
        dueDate: "Synced 12m ago",
        owner: "Legal Hub",
      },
      {
        id: "obj-4",
        title: "Product Features & Sprint Issues (product.feature)",
        subtitle: "Shipped releases, sprint backlog items, and roadmap signals.",
        badge: "210 Active Records",
        badgeVariant: "default",
        dueDate: "Synced 1m ago",
        owner: "Linear / GitHub",
      },
    ],
  },
};

export function PersonalExecutionListView({ slug }: { slug: string }) {
  const meta = EXECUTION_LISTS_DATA[slug] ?? {
    title: slug.charAt(0).toUpperCase() + slug.slice(1).replace(/-/g, " "),
    description: "Personal execution list synchronized with SpineWorkspace.",
    icon: Target,
    stats: [],
    items: [],
  };

  const Icon = meta.icon;

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-y-auto bg-background p-6 lg:p-8" data-testid={`execution-list-${slug}`}>
      {/* Header */}
      <div className="mb-6 flex flex-col gap-2 border-b border-border pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Icon className="size-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">{meta.title}</h1>
            <p className="text-sm text-muted-foreground">{meta.description}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 pt-2 sm:pt-0">
          <Link
            href="/workspace/work"
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
          >
            All Work
            <ArrowUpRight className="size-3.5" />
          </Link>
        </div>
      </div>

      {/* Stats Summary Strip */}
      {meta.stats.length > 0 && (
        <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {meta.stats.map((stat) => (
            <div key={stat.label} className="rounded-xl border border-border bg-card/60 p-4 shadow-xs">
              <p className="text-xs font-medium text-muted-foreground">{stat.label}</p>
              <p className="mt-1 text-lg font-semibold tracking-tight text-foreground sm:text-xl">{stat.value}</p>
            </div>
          ))}
        </div>
      )}

      {/* Items List */}
      <div className="space-y-3">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Active Items ({meta.items.length})</h2>
        <div className="grid gap-3">
          {meta.items.map((item) => (
            <div
              key={item.id}
              className="group flex flex-col justify-between gap-3 rounded-xl border border-border bg-card p-4 transition-all hover:border-primary/30 hover:shadow-sm sm:flex-row sm:items-center"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
                    {item.title}
                  </h3>
                </div>
                <p className="text-xs text-muted-foreground line-clamp-2">{item.subtitle}</p>
                <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] text-muted-foreground">
                  {item.owner && (
                    <span className="flex items-center gap-1">
                      <Users className="size-3" />
                      {item.owner}
                    </span>
                  )}
                  {item.dueDate && (
                    <span className="flex items-center gap-1">
                      <Clock className="size-3" />
                      {item.dueDate}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2 self-start sm:self-center">
                <span
                  className={cn(
                    "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
                    item.badgeVariant === "success" && "bg-emerald-500/10 text-emerald-500 dark:text-emerald-400 border border-emerald-500/20",
                    item.badgeVariant === "warning" && "bg-amber-500/10 text-amber-500 dark:text-amber-400 border border-amber-500/20",
                    item.badgeVariant === "destructive" && "bg-red-500/10 text-red-500 dark:text-red-400 border border-red-500/20",
                    (!item.badgeVariant || item.badgeVariant === "default") && "bg-primary/10 text-primary border border-primary/20"
                  )}
                >
                  {item.badge}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

interface WorkViewPageProps {
  params: Promise<{ view: string[] }>;
  requestHeaders?: Headers;
  loadRoute?: (input: ProjectionRouteLoaderInput) => Promise<ProjectionRouteResult>;
}

export async function renderWorkViewPage({
  params,
  requestHeaders,
  loadRoute = loadProjectionRoute,
}: WorkViewPageProps) {
  const route = await params;
  const segments = route.view;

  if (segments.join("/") === "home") {
    return <HomeIASurface />;
  }

  // Intercept single-segment personal execution lists (R5.3)
  if (segments.length === 1) {
    const slug = segments[0];
    if (TOP_LEVEL_EXECUTION_REDIRECTS[slug]) {
      redirect(TOP_LEVEL_EXECUTION_REDIRECTS[slug]);
    }
    if (PERSONAL_EXECUTION_SLUGS.has(slug)) {
      return <PersonalExecutionListView slug={slug} />;
    }
  }

  const incomingHeaders = requestHeaders ?? new Headers(await headers());

  // Canonical grammar: /workspace/work/{projectionId}/{viewPath}. A leading
  // projection label is an assertion of the authority-bound projection —
  // the loader forbids on mismatch. A bare label lands on its home view,
  // but a single-segment view path always wins (labels can collide with
  // view paths, e.g. `campaigns`, `content`).
  const requestedProjection = resolveProjectionLabel(segments[0]);
  const qualified = requestedProjection !== null && segments.length > 1;
  const viewPath = qualified ? segments.slice(1).join("/") : segments.join("/");

  // Items that moved out of domain Work (Capabilities, Platform Health, Task
  // Manager, Tasks Cards, People Team, Product Client/Views, API Portfolio,
  // Intelligence Center) redirect to their new home in the topology.
  const relocated = relocationFor(qualified ? requestedProjection : null, viewPath);
  if (relocated) {
    redirect(relocated.to.href);
  }

  const result = await loadRoute({
    viewPath,
    projectionId: qualified ? requestedProjection : undefined,
    requestHeaders: incomingHeaders,
  });

  if (result.status === "not_found" && requestedProjection && segments.length === 1) {
    redirect(
      `/workspace/work/${requestedProjection}/${projectionHomeViewPath(requestedProjection)}`
    );
  }

  const canvasBlocks =
    result.status === "ready"
      ? getViewCanvasBlocks(result.profile.projectionId ?? "", result.view)
      : undefined;

  return (
    <ProjectionRouteRuntime
      result={result}
      requestedViewPath={viewPath}
      canvasBlocks={canvasBlocks}
    />
  );
}
