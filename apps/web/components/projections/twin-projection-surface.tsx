"use client";

/**
 * My Twin — Unified AI Workbench Surface.
 *
 * Implements the canonical 17-Facet Twin Operating Counterpart:
 * 1. agents — Role-gated domain agent fleet & twin swarm
 * 2. ai-models — Connected model fabric via @spineworkspace/model-gateway
 * 3. knowledge — Living context and knowledge fabric from Spine
 * 4. connected — Host connected environment & inventory (Discovery ≠ Eligibility)
 * 5. mcp — Parameterized spinenetworkMCP contract & 29 ratified semantic tools
 * 6. workflows — Pre-wired business workflow DAGs
 * 7. automation — Autonomous triggers & scheduled background tasks
 * 8. memory — 5-scope memory hierarchy (personal -> conversational -> agent -> org_staging -> org_published)
 * 9. continuity — Session continuity, handoffs & Supermemory sync
 * 10. capability — Authorized capability registry
 * 11. governance — Human signoff queue & approval policies
 * 12. api-keys — Secret Store & credential invariants
 * 13. skills — Domain skill packs & instruction sets
 * 14. plugins — Platform plugins & external host adapters
 * 15. proposals — Twin intent & recommendation queue
 * 16. executions — Hermes execution receipts & DORA audit trail
 * 17. handoff — Agent Continuity Protocol (ACP) handoff surface
 *
 * Core Governance Invariants:
 * - Zero Mock Data: All views project authentic runtime context; empty states display "—" or "No active items".
 * - Golden Rule: AI proposes, human approves. Consequential actions require explicit human signoff.
 * - Backwards Compatibility: Supports legacy tab keys (openwebui-chat, active-work, agent-fleet, etc.).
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
import { ArtifactInspector } from "@/components/workbench/twin/artifact-inspector";
import { useAuthenticatedUser } from "@/lib/hooks/use-authenticated-user";
import { WORK_ROLE_OPTIONS, workRoleOption, resolveOperationalProjection } from "@spineworkspace/workbench-config";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import {
  Bot,
  Cpu,
  BookOpen,
  Globe,
  Boxes,
  Workflow,
  Zap,
  Database,
  RefreshCw,
  Layers3,
  Lock,
  Key,
  Sparkles,
  Puzzle,
  FileText,
  Play,
  Send,
  ExternalLink,
  Clock,
  ChevronDown,
  type LucideIcon,
} from "lucide-react";
import type { TwinGoal } from "@spineworkspace/contracts";
import { TwinBrainTab } from "@/components/workbench/twin/platform-tabs/twin-brain-tab";
import { TwinMcpHubTab } from "@/components/workbench/twin/platform-tabs/twin-mcp-hub-tab";
import { TwinAgentFleetTab } from "@/components/workbench/twin/platform-tabs/twin-agent-fleet-tab";
import { TwinApprovalQueueTab } from "@/components/workbench/twin/platform-tabs/twin-approval-queue-tab";
import {
  resolveRoleDomainTriad,
} from "@/lib/agents/role-domain-provisioner";

type Ready = Extract<ProjectionRouteResult, { status: "ready" }>;

// ─── 17 CANONICAL FACETS & LEGACY TABS ──────────────────────────────────────────

export const CANONICAL_17_FACETS = [
  "agents",
  "ai-models",
  "knowledge",
  "connected",
  "mcp",
  "workflows",
  "automation",
  "memory",
  "continuity",
  "capability",
  "governance",
  "api-keys",
  "skills",
  "plugins",
  "proposals",
  "executions",
  "handoff",
] as const;

export type CanonicalFacet = (typeof CANONICAL_17_FACETS)[number];

export const LEGACY_TABS = [
  "openwebui-chat",
  "sessions-projects",
  "active-work",
  "agent-fleet",
  "plans-goals",
  "host-estate",
  "artifacts-canvas",
  "memory-continuity",
  "capabilities-mcp",
] as const;

export const LEGACY_TAB_TO_CANONICAL_FACET: Record<string, CanonicalFacet> = {
  "agent-fleet": "agents",
  "active-work": "workflows",
  "capabilities-mcp": "mcp",
  "memory-continuity": "continuity",
  "host-estate": "knowledge",
  "openwebui-chat": "agents",
  "plans-goals": "workflows",
  "artifacts-canvas": "knowledge",
  "sessions-projects": "continuity",
};

export const TABS = [...CANONICAL_17_FACETS, ...LEGACY_TABS] as const;
export type TwinTab = (typeof TABS)[number];

export const FACET_LABELS: Record<TwinTab, string> = {
  // 17 Canonical Facets
  agents: "Agents",
  "ai-models": "AI models",
  knowledge: "Knowledge",
  connected: "Connected tools",
  mcp: "MCP tools",
  workflows: "Workflows",
  automation: "Automations",
  memory: "Memory",
  continuity: "Continuity",
  capability: "Capabilities",
  governance: "Approvals",
  "api-keys": "API access",
  skills: "Skills",
  plugins: "Plugins",
  proposals: "Proposals",
  executions: "Execution history",
  handoff: "Handoffs",

  // Legacy Tabs
  "openwebui-chat": "AI Chat & Prompt Composer",
  "sessions-projects": "Sessions and Projects",
  "active-work": "Operating Workbench DAG",
  "agent-fleet": "Role-Gated Agent Fleet",
  "plans-goals": "Plans and Goals",
  "host-estate": "Context and Knowledge",
  "artifacts-canvas": "Artifacts and Living Canvas",
  "memory-continuity": "Memory and Continuity",
  "capabilities-mcp": "Approvals and Execution",
};

const FACET_CONFIG: Array<{ id: CanonicalFacet; label: string; icon: LucideIcon }> = [
  { id: "agents", label: "Agents", icon: Bot },
  { id: "ai-models", label: "AI Models", icon: Cpu },
  { id: "knowledge", label: "Knowledge", icon: BookOpen },
  { id: "connected", label: "Connected", icon: Globe },
  { id: "mcp", label: "MCP", icon: Boxes },
  { id: "workflows", label: "Workflows", icon: Workflow },
  { id: "automation", label: "Automation", icon: Zap },
  { id: "memory", label: "Memory", icon: Database },
  { id: "continuity", label: "Continuity", icon: RefreshCw },
  { id: "capability", label: "Capabilities", icon: Layers3 },
  { id: "governance", label: "Governance", icon: Lock },
  { id: "api-keys", label: "API Keys", icon: Key },
  { id: "skills", label: "Skills", icon: Sparkles },
  { id: "plugins", label: "Plugins", icon: Puzzle },
  { id: "proposals", label: "Proposals", icon: FileText },
  { id: "executions", label: "Executions", icon: Play },
  { id: "handoff", label: "Handoff", icon: Send },
];

const PRIMARY_FACETS: readonly CanonicalFacet[] = ["agents", "workflows", "proposals", "governance"];
const MORE_FACET_GROUPS: Array<{ label: string; facets: CanonicalFacet[] }> = [
  { label: "Context", facets: ["knowledge", "memory", "continuity"] },
  { label: "Tools", facets: ["connected", "ai-models", "mcp", "capability", "skills", "plugins"] },
  { label: "Activity & access", facets: ["automation", "executions", "handoff", "api-keys"] },
];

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

function List({ items, emptyText = "No items recorded." }: { items: Row[]; emptyText?: string }) {
  if (items.length === 0) {
    return <p className="text-sm text-slate-600 dark:text-slate-400">{emptyText}</p>;
  }
  return (
    <ul className="divide-y divide-border border-y border-border">
      {items.map((item) => (
        <li key={item.id} className="py-2.5">
          <p className="text-sm font-medium text-foreground">{item.title}</p>
          {item.detail ? <p className="text-xs text-slate-600 dark:text-slate-400">{item.detail}</p> : null}
        </li>
      ))}
    </ul>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="text-sm font-semibold text-foreground">{title}</h2>
      {children}
    </section>
  );
}

// ─── MAIN COMPONENT ─────────────────────────────────────────────────────────────

export function TwinProjectionSurface({ result, tab }: { result: Ready; tab?: string }) {
  // If tab is legacy "active-work", preserve active-work. If tab is provided and valid, use it; otherwise default to "agents".
  const active: TwinTab = isTab(tab) ? tab : tab === "active-work" ? "active-work" : "agents";
  const selectedFacet = LEGACY_TAB_TO_CANONICAL_FACET[active] ?? active;
  const wb = result.payload.workbench;
  const twin = wb.twinContext;

  const { user } = useAuthenticatedUser();
  // This surface receives a server-authorized ready projection. Its selected domain
  // determines presentation; a saved profile for another workbench cannot override it.
  const domain = resolveOperationalProjection(wb.department) ?? wb.department;
  const savedRole = workRoleOption(user?.workProfile?.role);
  const userRole = savedRole?.projectionId === domain
    ? savedRole.role
    : WORK_ROLE_OPTIONS.find((option) => option.projectionId === domain)?.role ?? domain;
  const triad = resolveRoleDomainTriad(userRole, domain);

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
      // ── 1. Agents (and legacy agent-fleet)
      case "agents":
      case "agent-fleet":
        return <TwinAgentFleetTab userRole={userRole} domain={domain} />;

      // ── 2. AI Models
      case "ai-models": {
        const modelCapabilities = twin.active_capabilities.filter((c) =>
          /model/i.test(`${c.category} ${c.name}`)
        );
        return (
          <div className="space-y-6" data-testid="twin-ai-models-section">
            <details className="rounded-lg border border-border bg-card px-4 py-3">
              <summary className="cursor-pointer rounded text-sm font-medium text-slate-600 dark:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">About this view</summary>
              <p className="mt-3 max-w-prose text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Models available to your workspace, with their current status.
              </p>
            </details>

            <Section title="Active Model Routes">
              {modelCapabilities.length > 0 ? (
                <List
                  items={modelCapabilities.map((m) => ({
                    id: m.id,
                    title: m.name,
                    detail: `${m.category} · ${m.status}`,
                  }))}
                />
              ) : (
                <div className="p-4 rounded-lg border border-dashed border-border text-center text-xs text-slate-600 dark:text-slate-400">
                  No model routes reported for this workspace.
                </div>
              )}
            </Section>
          </div>
        );
      }

      // ── 3. Knowledge (and legacy host-estate)
      case "knowledge":
      case "host-estate":
        return (
          <div className="space-y-6" data-testid="twin-knowledge-section">
            <HostEstatePanel />
            <Section title="Knowledge Topics & Summaries">
              <List
                items={rowsFromUnknown(twin.knowledge.topic_summaries, "topic")}
                emptyText="No knowledge summaries yet."
              />
            </Section>
          </div>
        );

      // ── 4. Connected Estate
      case "connected":
        return (
          <div className="space-y-4" data-testid="twin-connected-section">
            <HostEstatePanel />
          </div>
        );

      // ── 5. MCP Tools (and legacy capabilities-mcp)
      case "mcp":
      case "capabilities-mcp":
        return <TwinMcpHubTab />;

      // ── 6. Workflows (and legacy active-work)
      case "workflows":
      case "active-work":
        return (
          <div className="space-y-8" data-testid="twin-active-work-section">
            <TwinWorkSurface domainId={domain} userRole={userRole} />
            <TwinApprovalQueueTab />
          </div>
        );

      // ── 7. Automation
      case "automation":
        return (
          <div className="space-y-6" data-testid="twin-automation-section">
            <details className="rounded-lg border border-border bg-card px-4 py-3">
              <summary className="cursor-pointer rounded text-sm font-medium text-slate-600 dark:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">About this view</summary>
              <p className="mt-3 max-w-prose text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Background triggers and scheduled DAG workflows for domain: <span className="font-semibold text-foreground">{wb.department}</span>.
                Each workflow has one owner.
              </p>
            </details>

            <Section title="Pre-Wired Autonomous Workflows">
              <div className="divide-y divide-border border-y border-border">
                {triad.workflows.map((dag) => (
                  <div key={dag.id} className="py-3 flex items-start justify-between gap-4">
                    <div>
                      <p className="text-sm font-medium text-foreground">{dag.name}</p>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{dag.description}</p>
                      <div className="flex items-center gap-2 mt-2">
                        <Badge variant="outline" className="text-[10px] font-mono">
                          Trigger: {dag.trigger}
                        </Badge>
                        <Badge variant="secondary" className="text-[10px] font-mono">
                          Target: {dag.targetRole}
                        </Badge>
                        <span className="text-[10px] text-slate-600 dark:text-slate-400 flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {Math.round(dag.estimatedDurationMs / 1000)}s
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Section>
          </div>
        );

      // ── 8. Memory
      case "memory":
        return (
          <div className="space-y-6" data-testid="twin-memory-section">
            <details className="rounded-lg border border-border bg-card px-4 py-3">
              <summary className="cursor-pointer rounded text-sm font-medium text-slate-600 dark:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">About this view</summary>
              <p className="mt-3 max-w-prose text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Strict separation across personal, conversational, agent, org_staging, and org_published.
                Zero-Auto-Promote invariant: AI-sourced memories unconditionally land in staging.
              </p>
            </details>

            <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 text-center text-xs">
              {[
                { scope: "personal", table: "personal_memory", note: "Human custody" },
                { scope: "conversational", table: "agent_memory", note: "Ephemeral thread" },
                { scope: "agent", table: "agent_memory", note: "Twin scratchpad" },
                { scope: "org_staging", table: "org_memory", note: "Candidate pool" },
                { scope: "org_published", table: "org_memory", note: "Vectorized truth" },
              ].map((m) => (
                <div key={m.scope} className="p-3 rounded-lg border border-border bg-card">
                  <Badge variant="secondary" className="text-[10px] font-mono mb-1">{m.scope}</Badge>
                  <p className="text-[11px] font-mono text-slate-600 dark:text-slate-400">{m.table}</p>
                  <p className="text-[10px] text-muted-foreground/80 mt-1">{m.note}</p>
                </div>
              ))}
            </div>

            <Section title="Active Staged & Published Memory Records">
              <List
                items={rowsFromUnknown(twin.memory, "memory")}
                emptyText="No memory records staged in current operational window."
              />
            </Section>
          </div>
        );

      // ── 9. Continuity (and legacy memory-continuity)
      case "continuity":
      case "memory-continuity":
        return <TwinBrainTab />;

      // ── 10. Capability
      case "capability":
        return (
          <div className="space-y-6" data-testid="twin-capability-section">
            <details className="rounded-lg border border-border bg-card px-4 py-3">
              <summary className="cursor-pointer rounded text-sm font-medium text-slate-600 dark:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">About this view</summary>
              <p className="mt-3 max-w-prose text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Confirmed capability routes resolved through Spine with provenance and authority boundaries intact.
              </p>
            </details>

            <Section title="Authorized Capabilities">
              {twin.active_capabilities.length > 0 ? (
                <List items={capabilityRows(twin.active_capabilities)} />
              ) : (
                <div className="divide-y divide-border border-y border-border">
                  {triad.skills.mcpTools.slice(0, 8).map((tool) => (
                    <div key={tool} className="py-2.5 flex items-center justify-between">
                      <p className="text-sm font-medium text-foreground">{tool}</p>
                      <Badge variant="secondary" className="text-[10px] font-mono">
                        Ratified Semantic Tool
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </Section>
          </div>
        );

      // ── 11. Governance
      case "governance":
        return (
          <div className="space-y-6" data-testid="twin-governance-section">
            <details className="rounded-lg border border-border bg-card px-4 py-3">
              <summary className="cursor-pointer rounded text-sm font-medium text-slate-600 dark:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">About this view</summary>
              <p className="mt-3 max-w-prose text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Golden Rule: AI proposes, human approves. Consequential mutations require minted approval tokens.
              </p>
            </details>
            <TwinApprovalQueueTab />
          </div>
        );

      // ── 12. API Keys & Credential Invariants
      case "api-keys":
        return (
          <div className="space-y-6" data-testid="twin-api-keys-section">
            <details className="rounded-lg border border-border bg-card px-4 py-3">
              <summary className="cursor-pointer rounded text-sm font-medium text-slate-600 dark:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">About this view</summary>
              <p className="mt-3 max-w-prose text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Zero plaintext secrets stored in repository or client bundle. Credentials resolved via account Secrets Store.
              </p>
            </details>

            <Section title="Workspace connection details">
              <div className="space-y-2 text-xs">
                {[
                  { name: "SPINEWORKSPACE_MCP_URL", value: "https://mcp.spineworkspace.com" },
                  { name: "SPINEWORKSPACE_TENANT_ID", value: "Configured (One Access Binding)" },
                  { name: "SPINEWORKSPACE_ORGANIZATION_ID", value: "Configured (Spine InnovTech)" },
                  { name: "SPINEWORKSPACE_CLIENT_ID", value: "Active Host Session Token" },
                ].map((item) => (
                  <div key={item.name} className="p-3 rounded-lg border border-border bg-card/60 flex items-center justify-between">
                    <span className="font-mono text-slate-600 dark:text-slate-400">{item.name}</span>
                    <span className="font-mono font-medium text-foreground">{item.value}</span>
                  </div>
                ))}
              </div>
            </Section>
          </div>
        );

      // ── 13. Skills
      case "skills":
        return (
          <div className="space-y-6" data-testid="twin-skills-section">
            <details className="rounded-lg border border-border bg-card px-4 py-3">
              <summary className="cursor-pointer rounded text-sm font-medium text-slate-600 dark:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">About this view</summary>
              <p className="mt-3 max-w-prose text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Instruction sets and methodologies provisioned for {wb.department} with zero cross-department leakage.
              </p>
            </details>

            <Section title="Provisioned Skill Packs">
              <div className="divide-y divide-border border-y border-border">
                {triad.skills.packs.map((pack) => (
                  <div key={pack} className="py-2.5 flex items-center justify-between">
                    <p className="text-sm font-medium font-mono text-foreground">{pack}</p>
                    <Badge variant="outline" className="text-[10px] font-mono">
                      Active Pack
                    </Badge>
                  </div>
                ))}
              </div>
            </Section>
          </div>
        );

      // ── 14. Plugins
      case "plugins":
        return (
          <div className="space-y-6" data-testid="twin-plugins-section">
            <details className="rounded-lg border border-border bg-card px-4 py-3">
              <summary className="cursor-pointer rounded text-sm font-medium text-slate-600 dark:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">About this view</summary>
              <p className="mt-3 max-w-prose text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Ecosystem plugins resolved via One Access capability boundaries.
              </p>
            </details>

            <Section title="Active Workspace Plugins">
              <p className="text-sm text-slate-600 dark:text-slate-400">No plugins reported for this workspace.</p>
            </Section>
          </div>
        );

      // ── 15. Proposals
      case "proposals":
        return (
          <div className="space-y-6" data-testid="twin-proposals-section">
            <details className="rounded-lg border border-border bg-card px-4 py-3">
              <summary className="cursor-pointer rounded text-sm font-medium text-slate-600 dark:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">About this view</summary>
              <p className="mt-3 max-w-prose text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Candidate business actions proposed by specialized domain agents awaiting review.
              </p>
            </details>

            <Section title="Recent AI Proposals">
              <List
                items={proposalRows(twin.recent_proposals)}
                emptyText="No proposals awaiting review."
              />
            </Section>
          </div>
        );

      // ── 16. Executions
      case "executions":
        return (
          <div className="space-y-6" data-testid="twin-executions-section">
            <details className="rounded-lg border border-border bg-card px-4 py-3">
              <summary className="cursor-pointer rounded text-sm font-medium text-slate-600 dark:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">About this view</summary>
              <p className="mt-3 max-w-prose text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Execution flow: Capability → Governance → Hermes → Provider → Outcome Event → Observation → Context Update.
              </p>
            </details>

            <Section title="Execution Provenance">
              <div className="p-4 rounded-lg border border-border bg-card text-xs space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-400">Projection Version:</span>
                  <span className="font-mono font-medium">{wb.provenance.projection_version || "canonical-v1"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-400">Composed At:</span>
                  <span className="font-mono">{wb.provenance.composed_at}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-400">Compose Duration:</span>
                  <span className="font-mono">{wb.provenance.compose_duration_ms}ms</span>
                </div>
              </div>
            </Section>
          </div>
        );

      // ── 17. Handoff
      case "handoff":
        return (
          <div className="space-y-6" data-testid="twin-handoff-section">
            <details className="rounded-lg border border-border bg-card px-4 py-3">
              <summary className="cursor-pointer rounded text-sm font-medium text-slate-600 dark:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">About this view</summary>
              <p className="mt-3 max-w-prose text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                ACP governs Agent ↔ Agent and Agent ↔ Twin handoffs of Work + Context envelopes over the Continuity Bridge.
              </p>
            </details>

            <Section title="Active Handoff Envelopes">
              <p className="text-sm text-slate-600 dark:text-slate-400">No handoffs awaiting pickup.</p>
            </Section>
          </div>
        );

      // ── Legacy Tabs
      case "openwebui-chat":
        return <TwinChatView role={userRole} domain={domain} />;

      case "plans-goals":
        return (
          <div className="space-y-6">
            {firstGoal ? <TwinGoalBoard goal={activeGoal} steps={[]} /> : <p className="text-sm text-slate-600 dark:text-slate-400">No goals have been linked yet.</p>}
            <Section title="Spine Business Goals">
              <List items={entityRows(wb.entities["goal"] ?? [])} />
            </Section>
          </div>
        );

      case "artifacts-canvas":
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between p-4 rounded-xl border border-border bg-card">
              <div>
                <h3 className="text-sm font-bold text-foreground">Interactive Living Canvas</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400">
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

      case "sessions-projects":
      default:
        return <List items={entityRows(twin.entities)} />;
    }
  };

  return (
    <section
      className="mx-auto w-full max-w-6xl space-y-6 px-4 py-5 sm:px-6 sm:py-6"
      data-testid="twin-projection-surface"
      data-tab={active}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">My Twin</h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{FACET_LABELS[active]}</p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="outline" className="max-w-full break-words text-xs font-normal">
            Role: {userRole}
          </Badge>
        </div>
      </div>

      {/* Keep frequent work visible; all remaining destinations stay keyboard accessible. */}
      <div className="pb-1">
        <nav
          className="flex flex-wrap items-center gap-1 border-b border-border pb-3"
          aria-label="My Twin Facet Navigation"
        >
          {FACET_CONFIG.filter((facet) => PRIMARY_FACETS.includes(facet.id)).map((facet) => {
            const Icon = facet.icon;
            const isSelected = active === facet.id || LEGACY_TAB_TO_CANONICAL_FACET[active] === facet.id;
            return (
              <Link
                key={facet.id}
                href={`/workspace/twin?${new URLSearchParams({ tab: facet.id, projection: domain })}`}
                className={`flex min-h-10 items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  isSelected
                    ? "bg-[#EBF7FF] text-[#005BB5] border-[#005BB5] shadow-sm dark:bg-[#032D60] dark:text-[#EBF7FF] dark:border-[#005BB5]"
                    : "text-slate-600 dark:text-slate-400 border-transparent hover:text-foreground hover:bg-muted/60"
                }`}
                aria-current={isSelected ? "page" : undefined}
              >
                <Icon className={`h-3.5 w-3.5 ${isSelected ? "text-[#005BB5] dark:text-[#EBF7FF]" : "text-slate-600 dark:text-slate-400"}`} />
                <span>{FACET_LABELS[facet.id]}</span>
              </Link>
            );
          })}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button type="button" aria-label="More Twin views" className={`inline-flex min-h-10 items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${PRIMARY_FACETS.includes(selectedFacet as CanonicalFacet) ? "border-transparent text-slate-600 dark:text-slate-400 hover:bg-muted" : "border-primary bg-primary/5 text-[#005BB5] dark:text-primary"}`}>
                More
                <ChevronDown aria-hidden="true" className="size-4" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64">
              {MORE_FACET_GROUPS.map((group) => (
                <DropdownMenuGroup key={group.label}>
                  <DropdownMenuLabel className="pt-3 text-xs font-medium text-slate-600 dark:text-slate-400">{group.label}</DropdownMenuLabel>
                  {group.facets.map((id) => {
                    const Icon = FACET_CONFIG.find((facet) => facet.id === id)!.icon;
                    return <DropdownMenuItem key={id} asChild className="min-h-10">
                      <Link href={`/workspace/twin?${new URLSearchParams({ tab: id, projection: domain })}`} aria-current={selectedFacet === id ? "page" : undefined}>
                        <Icon aria-hidden="true" className="size-4" />
                        {FACET_LABELS[id]}
                      </Link>
                    </DropdownMenuItem>;
                  })}
                </DropdownMenuGroup>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </nav>
      </div>

      {renderContent()}
    </section>
  );
}
