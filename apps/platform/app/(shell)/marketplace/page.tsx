import {
  Store,
  Terminal,
  ArrowUpRight,
  Puzzle,
  Wrench,
  Check,
  Cpu,
  Network,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { resolveActor } from "@/lib/server/session";
import { fetchDiscovery, fetchConnectorRegistry } from "@/lib/server/gateway";

export const metadata = {
  title: "Marketplace — Spine Workspace",
};

const mcpTools = [
  { name: "spine.search", desc: "AI Search across all connected sources" },
  { name: "spine.connectors.list", desc: "Enumerate the connector catalog" },
  { name: "omni.execute", desc: "Run an approved action through the Omni Router" },
  { name: "workspace.blocks.crud", desc: "Read and propose workspace block edits" },
  { name: "gateway.health", desc: "Live health of spine workers and routes" },
  { name: "memory.recall", desc: "Recall user, org, or agent memory" },
  { name: "twin.ask", desc: "Query active context; returns grounded draft" },
  { name: "twin.assign", desc: "Create a governed assignment proposal" },
  { name: "governance.approve", desc: "Record human approval token for a proposal" },
  { name: "entity.read", desc: "Read a canonical entity projection" },
  { name: "entity.propose", desc: "Propose a governed entity mutation" },
  { name: "connector.status", desc: "Check health of a connected tool" },
  { name: "workspace.page.read", desc: "Read a Workbench canvas page" },
  { name: "workspace.page.propose", desc: "Propose a page block change" },
  { name: "inbox.read", desc: "Read cross-channel communications projection" },
  { name: "signal.list", desc: "List recent classified signals" },
  { name: "memory.promote", desc: "Propose an operational-memory candidate" },
  { name: "audit.query", desc: "Query immutable governance audit log" },
  { name: "handoff.create", desc: "Create a secure one-time Workbench handoff" },
];

export default async function MarketplacePage() {
  const actor = await resolveActor(new Request("http://localhost"));

  let connectorCount = 0;
  let managedCount = 0;
  let mcpCount = 0;
  let installationCount = 0;

  if (actor) {
    const [discoveryResult, registryResult] = await Promise.all([
      fetchDiscovery(actor),
      fetchConnectorRegistry(actor),
    ]);

    if (discoveryResult.ok) {
      installationCount = discoveryResult.data.marketplaceInstallations?.length ?? 0;
    }
    if (registryResult.ok) {
      const rows = registryResult.data.data ?? [];
      connectorCount = rows.length;
      managedCount = rows.filter((c) => c.auth_type === "oauth2").length;
      mcpCount = rows.filter((c) => c.auth_type === "mcp").length;
    }
  }

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-8 p-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Marketplace</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Two activation paths: install plugins into your workspace, or expose platform capabilities
          to any agent via MCP.
        </p>
      </div>

      {/* Catalog stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { icon: Store, label: "Connectors", value: connectorCount },
          { icon: Zap, label: "Managed", value: managedCount },
          { icon: Cpu, label: "MCP-native", value: mcpCount },
          { icon: Network, label: "Spine tools", value: mcpTools.length },
        ].map(({ icon: Icon, label, value }) => (
          <div
            key={label}
            className="flex flex-col gap-1 rounded-lg border border-border bg-card px-4 py-3"
          >
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <Icon className="size-3.5" />
              <span className="font-mono text-[10px] uppercase tracking-wider">{label}</span>
            </div>
            <span className="text-xl font-semibold tabular-nums">{value}</span>
          </div>
        ))}
      </div>

      {/* MCP Connection Hub callout */}
      <div className="flex items-center justify-between gap-4 rounded-xl border border-[var(--primary)]/20 bg-[var(--primary)]/5 px-4 py-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <Cpu className="size-4 text-[var(--primary)]" />
            <span className="text-sm font-medium text-[var(--primary)]">MCP Connection Hub</span>
            <span className="inline-flex items-center gap-1 rounded-full border border-[var(--primary)]/30 bg-[var(--primary)]/10 px-2 py-0.5 text-[9px] font-medium text-[var(--primary)]">
              <span className="size-1.5 animate-pulse rounded-full bg-[var(--primary)]" />
              Live
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            Connect Claude, Cursor, ChatGPT, and any MCP-compatible AI tool to your Spine in one
            step.
          </p>
        </div>
        <Link
          href="/network/mcp"
          className="flex shrink-0 items-center gap-1.5 rounded-lg border border-[var(--primary)]/30 bg-[var(--primary)]/10 px-3 py-2 text-xs font-medium text-[var(--primary)] transition-colors hover:bg-[var(--primary)]/20"
        >
          Connect AI
          <ArrowUpRight className="size-3.5" />
        </Link>
      </div>

      {/* Marketplace status */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <Puzzle className="size-4 text-primary" />
          <h2 className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
            Installed packages — {installationCount}
          </h2>
        </div>
        {installationCount === 0 ? (
          <p className="rounded-lg border border-border bg-card px-4 py-6 text-center text-sm text-muted-foreground">
            No marketplace packages installed yet. Browse the connector catalog in Network to get started.
          </p>
        ) : (
          <p className="text-sm text-muted-foreground">
            {installationCount} package{installationCount === 1 ? "" : "s"} installed in this workspace.
          </p>
        )}
      </section>

      {/* MCP manifest */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Wrench className="size-4 text-primary" />
            <h2 className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
              IW-Spine-Network MCP — {mcpTools.length} tools published
            </h2>
          </div>
          <a
            href="https://mcp.integratewise.ai"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1 text-xs text-primary hover:underline"
          >
            mcp.integratewise.ai
            <ArrowUpRight className="size-3" />
          </a>
        </div>
        <div className="overflow-hidden rounded-lg border border-border bg-card">
          <div className="flex items-center gap-2 border-b border-border bg-muted/50 px-4 py-2">
            <Terminal className="size-3.5 text-muted-foreground" />
            <span className="font-mono text-[11px] text-muted-foreground">mcp/server.json</span>
          </div>
          <ul className="divide-y divide-border">
            {mcpTools.map((tool) => (
              <li
                key={tool.name}
                className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-2.5"
              >
                <code className="font-mono text-xs text-primary">{tool.name}</code>
                <span className="text-xs text-muted-foreground">{tool.desc}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
