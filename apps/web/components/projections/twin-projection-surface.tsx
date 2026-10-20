"use client";

/**
 * My Twin — Unified AI Workbench Surface.
 *
 * Implements the canonical Twin Operating Counterpart:
 * - Dynamic AI SDK Chat powered by @spineworkspace/model-gateway with multi-model selector
 * - Full TwinWorkSurface DAG & human-in-the-loop approvals on "active-work"
 * - Role-Gated Domain Agent Fleet strictly mapping user role -> authorized agents
 * - Living Coda-style canvas & artifact inspector
 * - Host estate context & knowledge fabric
 */

import { type ReactNode } from "react";
import Link from "next/link";
import type { ProjectionRouteResult } from "@/lib/projection-route-loader";
import type {
  AuthorizedCapability,
  AuthorizedProposal,
  AuthorizedSpineEntity,
} from "@/components/projections/domain-view-shell";
import { HostEstatePanel } from "@/components/projections/host-estate-panel";
import { TwinWorkSurface } from "@/components/workbench/surfaces/twin-work-surface";
import { TwinChatView } from "@/components/workbench/twin/twin-chat-view";
import { TwinGoalBoard } from "@/components/workbench/twin/twin-goal-board";
import { ExecutionTimeline } from "@/components/workbench/twin/execution-timeline";
import { ArtifactInspector } from "@/components/workbench/twin/artifact-inspector";
import { AgentActivity } from "@/components/workbench/twin/agent-activity";
import { resolveAgentsForRole } from "@/lib/agents/role-agent-resolver";
import { useAuthenticatedUser } from "@/lib/hooks/use-authenticated-user";
import { useDepartment } from "@/components/providers/department-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  ShieldCheck,
  ExternalLink,
} from "lucide-react";
import type { TwinGoal, TwinSpecializedAgent } from "@spineworkspace/contracts";

type Ready = Extract<ProjectionRouteResult, { status: "ready" }>;
type Workbench = Ready["payload"]["workbench"];

const TABS = [
  "openwebui-chat",
  "sessions-projects",
  "active-work",
  "agent-fleet",
  "plans-goals",
  "host-estate",
  "artifacts-canvas",
  "memory-continuity",
  "capabilities-mcp",
  "ai-models",
] as const;

type TwinTab = (typeof TABS)[number];

const LABELS: Record<TwinTab, string> = {
  "openwebui-chat": "AI Chat & Prompt Composer",
  "sessions-projects": "Sessions and Projects",
  "active-work": "Operating Workbench DAG",
  "agent-fleet": "Role-Gated Agent Fleet",
  "plans-goals": "Plans and Goals",
  "host-estate": "Context and Knowledge",
  "artifacts-canvas": "Artifacts and Living Canvas",
  "memory-continuity": "Memory and Continuity",
  "capabilities-mcp": "Approvals and Execution",
  "ai-models": "Model Routing & Settings",
};

function isTab(value: string | undefined): value is TwinTab {
  return Boolean(value && (TABS as readonly string[]).includes(value));
}

type Row = { id: string; title: string; detail?: string };

function textOf(value: unknown): string | null {
  if (typeof value === "string" && value.trim()) return value.trim();
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return null;
}

function recordText(value: unknown, keys: string[]): string | null {
  if (typeof value !== "object" || value === null) return textOf(value);
  const record = value as Record<string, unknown>;
  for (const key of keys) {
    const text = textOf(record[key]);
    if (text) return text;
  }
  return null;
}

function rowsFromUnknown(values: unknown[], prefix: string): Row[] {
  const rows: Row[] = [];
  values.forEach((value, index) => {
    const title = recordText(value, ["title", "name", "label", "summary", "content", "key"]);
    if (!title) return;
    const detail = recordText(value, ["description", "status", "category"]);
    const id =
      typeof value === "object" && value !== null && typeof (value as { id?: unknown }).id === "string"
        ? (value as { id: string }).id
        : `${prefix}-${index}`;
    rows.push({ id, title, detail: detail && detail !== title ? detail : undefined });
  });
  return rows;
}

function entityRows(entities: AuthorizedSpineEntity[]): Row[] {
  return entities.map((entity) => ({
    id: entity.id,
    title: entity.name,
    detail: [entity.entity_type, entity.status].filter(Boolean).join(" · ") || undefined,
  }));
}

function proposalRows(proposals: AuthorizedProposal[]): Row[] {
  return proposals.map((proposal) => ({
    id: proposal.id,
    title: proposal.title,
    detail: proposal.status,
  }));
}

function capabilityRows(capabilities: AuthorizedCapability[]): Row[] {
  return capabilities.map((capability) => ({
    id: capability.id,
    title: capability.name,
    detail: [capability.category, capability.status].filter(Boolean).join(" · ") || undefined,
  }));
}

function List({ items }: { items: Row[] }) {
  if (items.length === 0) {
    return <p className="text-sm text-muted-foreground">No data yet.</p>;
  }
  return (
    <ul className="divide-y divide-border border-y border-border">
      {items.map((item) => (
        <li key={item.id} className="py-2.5">
          <p className="text-sm font-medium text-foreground">{item.title}</p>
          {item.detail ? <p className="text-xs text-muted-foreground">{item.detail}</p> : null}
        </li>
      ))}
    </ul>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{title}</h2>
      {children}
    </section>
  );
}

export function TwinProjectionSurface({ result, tab }: { result: Ready; tab?: string }) {
  const active: TwinTab = isTab(tab) ? tab : "active-work";
  const wb = result.payload.workbench;
  const twin = wb.twinContext;

  const { user } = useAuthenticatedUser();
  const { slug } = useDepartment();

  // Resolve user's work role: profile role > user role array > fallback
  const userRole =
    user?.workProfile?.role ||
    user?.roles?.[0] ||
    (typeof slug === "string" ? slug : "sales-rep");

  const roleAgents = resolveAgentsForRole(userRole);

  const specializedMesh: TwinSpecializedAgent[] = roleAgents.map((ag) => ({
    id: ag.id,
    name: ag.name,
    role: "domain_specialist_agent",
    status: "idle",
    currentTask: ag.description,
    governanceBoundary: `${(ag.domain || "core").toUpperCase()} Domain · Supervised`,
    lastActive: "Ready",
  }));

  const goalEntities = wb.entities["goal"] ?? [];
  const firstGoal = goalEntities[0];
  const activeGoal: TwinGoal = {
    id: firstGoal?.id || "active-twin-goal",
    title: firstGoal?.name || "Deliver Role-Gated Context Assembly & Closed-Loop Work",
    description: "Spine Twin coordinates specialized domain agents under strict human-in-the-loop governance.",
    owner: `${userRole.toUpperCase()} Operational Twin`,
    status: "active",
    priority: "p0",
    startedAt: "Active Session",
  };

  const renderContent = () => {
    switch (active) {
      case "openwebui-chat":
        return <TwinChatView />;

      case "active-work":
        return <TwinWorkSurface domainId={wb.department} />;

      case "agent-fleet":
        return (
          <div className="space-y-6" data-testid="twin-agent-fleet-section">
            {/* Role-Gating Banner */}
            <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl border border-indigo-500/20 bg-indigo-50/20 dark:bg-indigo-950/20">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                <div>
                  <h3 className="text-sm font-bold text-foreground">
                    Role-Gated Agent Mesh ({userRole})
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Only authorized domain specialists matching your role are provisioned. Zero cross-department leakage.
                  </p>
                </div>
              </div>
              <Badge variant="outline" className="text-xs font-mono border-indigo-500/30 text-indigo-600 dark:text-indigo-400">
                {roleAgents.length} Agents Authorized
              </Badge>
            </div>

            {/* Governed Sub-Agent Mesh */}
            <AgentActivity agents={specializedMesh} />

            {/* Detailed Agent Capabilities */}
            <Section title="Specialized Agent Catalog">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {roleAgents.map((agent) => (
                  <Card key={agent.id} className="border border-border/80 bg-card/60 rounded-xl p-4 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="font-bold text-sm text-foreground">{agent.name}</span>
                        <p className="text-xs text-muted-foreground mt-0.5">{agent.description}</p>
                      </div>
                      <Badge variant="secondary" className="text-[10px] uppercase font-mono">
                        {agent.domain || "core"}
                      </Badge>
                    </div>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {agent.capabilities.map((cap) => (
                        <span
                          key={cap.id}
                          className="px-2 py-0.5 text-[10px] rounded-md bg-muted text-muted-foreground font-mono"
                          title={cap.description}
                        >
                          {cap.name}
                        </span>
                      ))}
                    </div>
                  </Card>
                ))}
              </div>
            </Section>
          </div>
        );

      case "plans-goals":
        return (
          <div className="space-y-6">
            <TwinGoalBoard goal={activeGoal} steps={[]} />
            <Section title="Spine Business Goals">
              <List items={entityRows(wb.entities["goal"] ?? [])} />
            </Section>
          </div>
        );

      case "host-estate":
        return (
          <div className="space-y-6">
            <HostEstatePanel />
            <Section title="Knowledge Topics & Summaries">
              <List items={rowsFromUnknown(twin.knowledge.topic_summaries, "topic")} />
            </Section>
          </div>
        );

      case "artifacts-canvas":
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between p-4 rounded-xl border border-border bg-card">
              <div>
                <h3 className="text-sm font-bold text-foreground">Interactive Living Canvas</h3>
                <p className="text-xs text-muted-foreground">
                  Flow B & Flow C context assembled into Coda-style rich documents and spatial nodes.
                </p>
              </div>
              <Link href="/workspace/canvas">
                <Button size="sm" className="h-8 gap-1.5 text-xs">
                  <span>Open Canvas</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </div>
            <ArtifactInspector />
          </div>
        );

      case "memory-continuity":
        return (
          <div className="space-y-6">
            <div className="p-4 rounded-xl border border-border bg-muted/20">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Organizational Memory Plane (D1 Staging → Approved)
              </h3>
              <p className="text-xs text-muted-foreground mt-1">
                Governed memory promotions and historical context preserved with continuity across sessions.
              </p>
            </div>
            <List items={rowsFromUnknown(twin.memory, "memory")} />
          </div>
        );

      case "capabilities-mcp":
        return (
          <div className="space-y-6">
            <Section title="Pending Governance Approvals">
              <List items={proposalRows(twin.recent_proposals)} />
            </Section>
            <ExecutionTimeline />
            <Section title="Active Capabilities">
              <List items={capabilityRows(twin.active_capabilities)} />
            </Section>
          </div>
        );

      case "ai-models":
        return (
          <div className="space-y-6">
            <div className="p-4 rounded-xl border border-border bg-card">
              <h3 className="text-sm font-bold text-foreground">Connected Model Fabric</h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Dynamic multi-model discovery resolved via @spineworkspace/model-gateway.
              </p>
            </div>
            <List
              items={twin.active_capabilities
                .filter((c) => /model/i.test(`${c.category} ${c.name}`))
                .map((m) => ({ id: m.id, title: m.name, detail: `${m.category} · ${m.status}` }))}
            />
          </div>
        );

      case "sessions-projects":
      default:
        return <List items={entityRows(twin.entities)} />;
    }
  };

  return (
    <section
      className="mx-auto w-full max-w-5xl space-y-5 px-6 py-6"
      data-testid="twin-projection-surface"
      data-tab={active}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-foreground">My Twin</h1>
            <Badge variant="secondary" className="text-xs capitalize font-medium">
              {active.replace("-", " ")}
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">{LABELS[active]}</p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-[11px] font-mono">
            Role: {userRole}
          </Badge>
        </div>
      </div>

      {renderContent()}
    </section>
  );
}
