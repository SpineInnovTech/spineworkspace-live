"use client";

/**
 * My Twin. Sidebar tabs only choose which authorized slice to show.
 * Missing slices stay empty. No chat transcript, model, or playbook is invented.
 */

import type { ReactNode } from "react";
import type { ProjectionRouteResult } from "@/lib/projection-route-loader";
import type {
  AuthorizedCapability,
  AuthorizedProposal,
  AuthorizedSpineEntity,
} from "@/components/projections/domain-view-shell";
import { HostEstatePanel } from "@/components/projections/host-estate-panel";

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
  "openwebui-chat": "Chat",
  "sessions-projects": "Sessions and projects",
  "active-work": "Workbench",
  "agent-fleet": "Agents",
  "plans-goals": "Plans and goals",
  "host-estate": "Context and knowledge",
  "artifacts-canvas": "Artifacts and canvas",
  "memory-continuity": "Memory and continuity",
  "capabilities-mcp": "Approvals and execution",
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
        <li key={item.id} className="py-2">
          <p className="text-sm font-medium text-foreground">{item.title}</p>
          {item.detail ? <p className="text-xs text-muted-foreground">{item.detail}</p> : null}
        </li>
      ))}
    </ul>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-2">
      <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{title}</h2>
      {children}
    </section>
  );
}

function renderSlice(tab: TwinTab, wb: Workbench): ReactNode {
  const twin = wb.twinContext;
  if (tab === "openwebui-chat") {
    return <List items={rowsFromUnknown(twin.knowledge.recent_conversations, "conversation")} />;
  }
  if (tab === "sessions-projects") {
    return <List items={entityRows(twin.entities)} />;
  }
  if (tab === "active-work") {
    const work = wb.entities["work"] ?? wb.entities["work_item"] ?? [];
    return (
      <div className="space-y-6">
        <Section title="Work">
          <List items={entityRows(work)} />
        </Section>
        <Section title="Proposals">
          <List items={proposalRows(twin.recent_proposals)} />
        </Section>
      </div>
    );
  }
  if (tab === "agent-fleet") {
    return <List items={capabilityRows(twin.active_capabilities)} />;
  }
  if (tab === "plans-goals") {
    return <List items={entityRows(wb.entities["goal"] ?? [])} />;
  }
  if (tab === "host-estate") {
    return (
      <div className="space-y-6">
        <HostEstatePanel />
        <Section title="Knowledge">
          <List items={rowsFromUnknown(twin.knowledge.topic_summaries, "topic")} />
        </Section>
      </div>
    );
  }
  if (tab === "artifacts-canvas") {
    const artifacts = Object.values(wb.entities)
      .flat()
      .filter((entity) => /document|artifact|file|note|canvas/i.test(entity.entity_type));
    return <List items={entityRows(artifacts)} />;
  }
  if (tab === "memory-continuity") {
    return <List items={rowsFromUnknown(twin.memory, "memory")} />;
  }
  if (tab === "capabilities-mcp") {
    return (
      <div className="space-y-6">
        <Section title="Approvals">
          <List items={proposalRows(twin.recent_proposals)} />
        </Section>
        <Section title="Capabilities">
          <List items={capabilityRows(twin.active_capabilities)} />
        </Section>
      </div>
    );
  }
  const models = twin.active_capabilities.filter((capability) => /model/i.test(`${capability.category} ${capability.name}`));
  return <List items={capabilityRows(models)} />;
}

export function TwinProjectionSurface({ result, tab }: { result: Ready; tab?: string }) {
  const active: TwinTab = isTab(tab) ? tab : "active-work";
  return (
    <section className="mx-auto w-full max-w-4xl space-y-4 px-6 py-6" data-testid="twin-projection-surface" data-tab={active}>
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-foreground">My Twin</h1>
        <p className="text-sm text-muted-foreground">{LABELS[active]}</p>
      </div>
      {renderSlice(active, result.payload.workbench)}
    </section>
  );
}
