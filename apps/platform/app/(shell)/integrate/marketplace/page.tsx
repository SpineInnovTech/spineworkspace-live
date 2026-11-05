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
import { MCP_GATEWAY_URL } from "@/lib/runtime-url-bindings";
import { marketplace, extendedCatalog, spineTools } from "@/lib/data";

export const metadata = {
  title: "Marketplace — SpineWorkspace Platform",
};

const mcpTools = [
  { name: "spine.search", desc: "AI Search across all connected sources" },
  { name: "spine.connectors.list", desc: "Enumerate the 64-connector catalog" },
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

const plugins = marketplace.filter((m) => m.lane === "plugin");
const mcpListings = marketplace.filter((m) => m.lane === "mcp");
const managedCount = extendedCatalog.filter((c) => c.managed).length;
const mcpCount = extendedCatalog.filter((c) => c.spineNative).length;

export default function MarketplacePage() {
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
          { icon: Store, label: "Connectors", value: extendedCatalog.length },
          { icon: Zap, label: "Managed", value: managedCount },
          { icon: Cpu, label: "MCP-native", value: mcpCount },
          { icon: Network, label: "Spine tools", value: spineTools.length },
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

      {/* MCP listings */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <Wrench className="size-4 text-primary" />
          <h2 className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
            MCP packages
          </h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {mcpListings.map((listing) => (
            <div
              key={listing.id}
              className="flex flex-col rounded-lg border border-border bg-card p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-secondary">
                  <Terminal className="size-4 text-muted-foreground" />
                </div>
                <div className="flex flex-wrap items-center justify-end gap-1.5">
                  <span className="inline-flex items-center gap-1 rounded-full border border-[var(--primary)]/30 bg-[var(--primary)]/8 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-[var(--primary)]">
                    <Cpu className="size-2.5" aria-hidden />
                    MCP
                  </span>
                  {listing.tools && (
                    <span className="font-mono text-[11px] text-muted-foreground">
                      {listing.tools} tools
                    </span>
                  )}
                  <span className="font-mono text-[11px] text-muted-foreground">
                    {listing.installs.toLocaleString()} installs
                  </span>
                </div>
              </div>
              <h3 className="mt-3 text-sm font-medium">{listing.name}</h3>
              <p className="mt-1 flex-1 text-xs leading-relaxed text-muted-foreground">
                {listing.summary}
              </p>
              <button
                type="button"
                className={`mt-3 flex items-center justify-center gap-1.5 self-start rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                  listing.installed
                    ? "border-success/40 bg-success/10 text-success"
                    : "border-transparent bg-primary text-primary-foreground hover:opacity-90"
                }`}
              >
                {listing.installed && <Check className="size-3.5" />}
                {listing.installed ? "Installed" : "Install"}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Plugin listings */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <Puzzle className="size-4 text-primary" />
          <h2 className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
            Plugin marketplace
          </h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {plugins.map((listing) => (
            <div
              key={listing.id}
              className="flex flex-col rounded-lg border border-border bg-card p-4"
            >
              <div className="flex items-center justify-between">
                <div className="flex size-8 items-center justify-center rounded-md bg-secondary">
                  <Store className="size-4 text-muted-foreground" />
                </div>
                <span className="font-mono text-[11px] text-muted-foreground">
                  {listing.installs.toLocaleString()} installs
                </span>
              </div>
              <h3 className="mt-3 text-sm font-medium">{listing.name}</h3>
              <p className="mt-1 flex-1 text-xs leading-relaxed text-muted-foreground">
                {listing.summary}
              </p>
              <button
                type="button"
                className={`mt-3 flex items-center justify-center gap-1.5 self-start rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                  listing.installed
                    ? "border-success/40 bg-success/10 text-success"
                    : "border-transparent bg-primary text-primary-foreground hover:opacity-90"
                }`}
              >
                {listing.installed && <Check className="size-3.5" />}
                {listing.installed ? "Installed" : "Install plugin"}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* 19-tool MCP manifest */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Wrench className="size-4 text-primary" />
            <h2 className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
              IW-Spine-Network MCP — {mcpTools.length} tools published
            </h2>
          </div>
          <a
            href={MCP_GATEWAY_URL}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1 text-xs text-primary hover:underline"
          >
            {new URL(MCP_GATEWAY_URL).host}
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
