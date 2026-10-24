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
  AuthorizedSpineEntity,
} from "@/components/projections/domain-view-shell";
import { HostEstatePanel } from "@/components/projections/host-estate-panel";
import { TwinWorkSurface } from "@/components/workbench/surfaces/twin-work-surface";
import { TwinChatView } from "@/components/workbench/twin/twin-chat-view";
import { TwinGoalBoard } from "@/components/workbench/twin/twin-goal-board";
import { ArtifactInspector } from "@/components/workbench/twin/artifact-inspector";
import { workRoleOption, BUSINESS_DOMAINS, domainViewPath, workbenchModePath } from "@spineworkspace/workbench-config";
import { resolveRoleDomainTriad } from "@/lib/agents/role-domain-provisioner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ExternalLink,
} from "lucide-react";
import type { TwinGoal } from "@spineworkspace/contracts";
import { TwinBrainTab } from "@/components/workbench/twin/platform-tabs/twin-brain-tab";
import { TwinMcpHubTab } from "@/components/workbench/twin/platform-tabs/twin-mcp-hub-tab";
import { TwinAgentFleetTab } from "@/components/workbench/twin/platform-tabs/twin-agent-fleet-tab";
import { TwinApprovalQueueTab } from "@/components/workbench/twin/platform-tabs/twin-approval-queue-tab";

type Ready = Extract<ProjectionRouteResult, { status: "ready" }>;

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
  "openwebui-chat": "Chat",
  "sessions-projects": "Sessions & Projects",
  "active-work": "Workbench",
  "agent-fleet": "Agents",
  "plans-goals": "Plans & Goals",
  "host-estate": "Context & Knowledge",
  "artifacts-canvas": "Artifacts & Canvas",
  "memory-continuity": "Memory & Continuity",
  "capabilities-mcp": "Approvals & Execution",
  "ai-models": "Settings",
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

  // This ready projection was authorized by the Gateway. Hostnames and a
  // potentially stale client profile cannot choose another Twin's authority.
  const roleIds = result.profile.dimensions.roleIds;
  const userRole = roleIds.find((role) => workRoleOption(role)) ?? roleIds[0] ?? "unresolved";
  const triad = resolveRoleDomainTriad(userRole, wb.department);
  const domain = BUSINESS_DOMAINS.find((item) => item.projections.includes(wb.department));
  const twinName = domain?.id === "customer_success" ? "CSM Twin" : triad.agents.primaryTwin?.name ?? "Spine Twin";
  const canvasUrl = new URL(domain ? domainViewPath(wb.department, result.view.id) : "/work", "https://product.invalid");
  if (result.activeScope) canvasUrl.searchParams.set("scope", result.activeScope);
  if (result.activeTeamId) canvasUrl.searchParams.set("team", result.activeTeamId);
  if (result.activeContext?.selection?.entityId) canvasUrl.searchParams.set("entity", result.activeContext.selection.entityId);
  if (result.profile.dimensions.activeWorkId) canvasUrl.searchParams.set("workId", result.profile.dimensions.activeWorkId);
  const canvasHref = workbenchModePath(canvasUrl.pathname + canvasUrl.search, "canvas") ?? "/work?mode=canvas";

  const goalEntities = wb.entities["goal"] ?? [];
  const firstGoal = goalEntities[0];
  const activeGoal: TwinGoal | null = firstGoal ? {
    id: firstGoal.id,
    title: firstGoal.name,
    description: "Spine Twin coordinates specialized domain agents under strict human-in-the-loop governance.",
    owner: `${userRole.toUpperCase()} Operational Twin`,
    status: "active",
    priority: "p0",
    startedAt: "Active Session",
  } : null;

  const renderContent = () => {
    switch (active) {
      case "openwebui-chat":
        return <TwinChatView role={userRole} domain={wb.department} />;

      case "active-work":
        return (
          <div className="space-y-8" data-testid="twin-active-work-section">
            <TwinWorkSurface domainId={wb.department} />
            <TwinApprovalQueueTab />
          </div>
        );

      case "agent-fleet":
        return <TwinAgentFleetTab userRole={userRole} domain={wb.department} />;

      case "plans-goals":
        return (
          <div className="space-y-6">
            {activeGoal ? <TwinGoalBoard goal={activeGoal} steps={[]} /> : <p className="text-sm text-muted-foreground">No goals yet.</p>}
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
              <Link href={canvasHref}>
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
        return <TwinBrainTab />;

      case "capabilities-mcp":
        return <TwinMcpHubTab />;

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
          <p className="text-xs text-muted-foreground mt-0.5">{twinName} · {LABELS[active]}</p>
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
