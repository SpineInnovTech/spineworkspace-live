"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  Check,
  AlertTriangle,
  Plug,
  Settings2,
  Hammer,
  ChevronRight,
  Plus,
  FileCode2,
  Globe,
  Key,
  Cpu,
  Shield,
  LayoutGrid,
  List,
  Zap,
  Network,
  X,
  Share2,
  Copy,
  Activity,
} from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { getConnectorLogo } from "@/lib/connector-logos";
import type { Connector, ConnectorCategory, ConnectorOrigin, ConnectorType } from "@/lib/types";

type ExtendedAuthType = "oauth2" | "api_key" | "mcp";
type ExtendedCategory = "CRM" | "Messaging" | "Dev Tools" | "Storage" | "Finance" | "Productivity" | "Data" | "Support" | "MCP" | "AI" | "Analytics" | "Marketing" | "Commerce" | "HR" | "Design" | "Security" | "Infrastructure" | "Communication";

interface ExtendedConnector {
  id: string;
  name: string;
  description: string;
  category: ExtendedCategory;
  color: string;
  authType: ExtendedAuthType;
  authTags?: ExtendedAuthType[];
  managed?: boolean;
  spineNative?: boolean;
  featured?: boolean;
}

const originLabel: Record<ConnectorOrigin, string> = {
  iw_direct: "IW Direct",
  host_delegated: "Host Delegated",
  host_composed: "Host Composed",
};

const connectorTypeLabel: Record<ConnectorType, string> = {
  managed: "Managed",
  mcp: "MCP",
  oauth: "OAuth",
  api_key: "API Key",
  custom: "Custom",
};

const AUTH_TYPE_TO_CONNECTOR_TYPE: Record<string, ConnectorType> = {
  oauth2: "oauth",
  oauth: "oauth",
  mcp: "mcp",
  api_key: "api_key",
  managed: "managed",
  custom: "custom",
};

function normalizeConnectorType(raw: unknown): ConnectorType {
  return AUTH_TYPE_TO_CONNECTOR_TYPE[String(raw)] ?? "custom";
}

function useConnectors() {
  const [connectors, setConnectors] = useState<Connector[]>([]);
  const [extendedCatalog, setExtendedCatalog] = useState<ExtendedConnector[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/v1/connectors", { credentials: "include" })
      .then((r) => (r.ok ? r.json() : { data: [] }))
      .then((body) => {
        const rows = Array.isArray(body.data) ? body.data : [];
        setConnectors(
          rows.map((row: Record<string, unknown>) => ({
            id: String(row.connector_id ?? row.id ?? ""),
            name: String(row.name ?? row.key ?? ""),
            category: (row.category ?? "Data") as ConnectorCategory,
            type: normalizeConnectorType(row.auth_type ?? "api_key"),
            state: row.status === "active" ? "available" : String(row.status ?? "available"),
            origin: null,
            mcp: false,
          })) as Connector[],
        );
        setExtendedCatalog(
          rows.map((row: Record<string, unknown>) => ({
            id: String(row.connector_id ?? row.id ?? ""),
            name: String(row.name ?? row.key ?? ""),
            description: String(row.description ?? ""),
            category: (row.category ?? "Data") as ExtendedCategory,
            color: "#6b7280",
            authType: (row.auth_type ?? "api_key") as ExtendedAuthType,
            managed: row.auth_type === "oauth2",
            spineNative: false,
          })),
        );
      })
      .catch(() => {
        setConnectors([]);
        setExtendedCatalog([]);
      })
      .finally(() => setLoading(false));
  }, []);

  const extendedCatalogCategories = useMemo(
    () => [...new Set(extendedCatalog.map((c) => c.category))].sort(),
    [extendedCatalog],
  );

  const connectCategoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const c of extendedCatalog) {
      counts[c.category] = (counts[c.category] ?? 0) + 1;
    }
    return counts;
  }, [extendedCatalog]);

  return { connectors, extendedCatalog, extendedCatalogCategories, connectCategoryCounts, loading };
}

// ─── Constants ────────────────────────────────────────────────────────────────

const categories: Array<"All" | ConnectorCategory> = [
  "All",
  "MCP",
  "CRM",
  "Messaging",
  "Dev Tools",
  "Storage",
  "Finance",
  "Productivity",
  "Data",
  "Support",
];

const stateConfig = {
  connected: {
    label: "Connected",
    cls: "border-success/40 bg-success/10 text-success",
    icon: Check,
  },
  available: { label: "Connect", cls: "bg-primary text-primary-foreground", icon: null },
  degraded: {
    label: "Degraded",
    cls: "border-primary/40 bg-primary/10 text-primary",
    icon: AlertTriangle,
  },
  unavailable: {
    label: "Unavailable",
    cls: "border-border bg-muted text-muted-foreground opacity-50",
    icon: null,
  },
};

const originDotColors: Record<ConnectorOrigin, string> = {
  iw_direct: "bg-primary",
  host_delegated: "bg-success",
  host_composed: "bg-muted-foreground",
};

const typeIconMap: Record<ConnectorType, typeof Shield> = {
  managed: Shield,
  mcp: Cpu,
  oauth: Globe,
  api_key: Key,
  custom: FileCode2,
};

const typeColors: Record<ConnectorType, string> = {
  managed: "text-primary border-primary/30 bg-primary/8",
  mcp: "text-[#a78bfa] border-[#a78bfa]/30 bg-[#a78bfa]/8",
  oauth: "text-[#38bdf8] border-[#38bdf8]/30 bg-[#38bdf8]/8",
  api_key: "text-[#fb923c] border-[#fb923c]/30 bg-[#fb923c]/8",
  custom: "text-muted-foreground border-border bg-secondary",
};

// ─── Build surface stubs ──────────────────────────────────────────────────────

const buildPaths = [
  {
    id: "openapi",
    label: "From OpenAPI",
    desc: "Import an OpenAPI 3.x spec to scaffold actions and schemas automatically.",
  },
  {
    id: "mcp",
    label: "From MCP",
    desc: "Wrap an existing MCP server as a managed connector definition.",
  },
  {
    id: "graphql",
    label: "From GraphQL",
    desc: "Point at a GraphQL endpoint to generate typed operations.",
  },
  {
    id: "rest",
    label: "From REST",
    desc: "Manually define REST endpoints, auth, and retry policy.",
  },
  { id: "scratch", label: "From scratch", desc: "Open the Connector Studio with a blank canvas." },
  {
    id: "import",
    label: "Import package",
    desc: "Upload a .iwc connector bundle created by the SDK.",
  },
];

// ─── Shared sub-components ────────────────────────────────────────────────────

function TypeBadge({ type }: { type: ConnectorType }) {
  const Icon = typeIconMap[type] ?? FileCode2;
  const colors = typeColors[type] ?? typeColors.custom;
  const label = connectorTypeLabel[type] ?? type;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider ${colors}`}
    >
      <Icon className="size-2.5" aria-hidden />
      {label}
    </span>
  );
}

function SearchBar({ query, onChange }: { query: string; onChange: (v: string) => void }) {
  return (
    <div className="flex h-9 w-full items-center gap-2 rounded-md border border-border bg-card px-2.5">
      <Search className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />
      <input
        type="search"
        value={query}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search connectors…"
        className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
        aria-label="Search connectors"
      />
    </div>
  );
}

function FilterRow<T extends string>({
  options,
  active,
  onChange,
  label,
}: {
  options: Array<{ value: T; label: string }>;
  active: T;
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div
      className="flex gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none]"
      role="group"
      aria-label={label}
    >
      {options.map(({ value, label: optLabel }) => (
        <button
          key={value}
          type="button"
          onClick={() => onChange(value)}
          aria-pressed={active === value}
          className={`shrink-0 rounded-full border px-2.5 py-1 text-xs transition-colors ${
            active === value
              ? "border-primary/40 bg-primary/10 text-primary"
              : "border-border bg-card text-muted-foreground hover:text-foreground"
          }`}
        >
          {optLabel}
        </button>
      ))}
    </div>
  );
}

// ─── ConnectorCard (legacy — used in Manage tab) ──────────────────────────────

function ConnectorStateCard({ connector }: { connector: Connector }) {
  const [localState, setLocalState] = useState(connector.state);
  const cfg = stateConfig[localState];
  const Icon = cfg.icon;

  return (
    <div className="flex flex-col rounded-lg border border-border bg-card p-3.5">
      <div className="flex items-start justify-between gap-2">
        <BrandLogo id={connector.id} name={connector.name} />
        <div className="flex flex-wrap items-center justify-end gap-1.5">
          <TypeBadge type={connector.type} />
          {connector.origin && (
            <span
              className={`size-1.5 shrink-0 rounded-full ${originDotColors[connector.origin]}`}
              title={originLabel[connector.origin]}
              aria-label={originLabel[connector.origin]}
            />
          )}
        </div>
      </div>
      <h3 className="mt-2.5 text-sm font-medium leading-tight">{connector.name}</h3>
      <p className="mt-0.5 flex-1 text-xs text-muted-foreground">{connector.category}</p>
      <button
        type="button"
        onClick={() => setLocalState((s) => (s === "connected" ? "available" : "connected"))}
        disabled={localState === "unavailable"}
        className={`mt-3 flex items-center justify-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors disabled:cursor-not-allowed ${cfg.cls}`}
      >
        {Icon && <Icon className="size-3.5" />}
        {cfg.label}
      </button>
    </div>
  );
}

// ─── Extended catalog card (Connect tab) ──────────────────────────────────────

function ExtendedCard({
  connector,
  view,
  connected,
  onToggle,
}: {
  connector: ExtendedConnector;
  view: "grid" | "list";
  connected: boolean;
  onToggle: () => void;
}) {
  if (view === "list") {
    const logoUrl = getConnectorLogo(connector.name);
    return (
      <div
        className={`flex items-center gap-3 rounded-lg border px-4 py-3 transition-colors hover:bg-muted/20 ${
          connected ? "border-primary/20 bg-primary/[0.02]" : "border-border/50"
        }`}
      >
        {/* CDN Logo with fallback */}
        {logoUrl ? (
          <img
            src={logoUrl}
            alt={connector.name}
            className="size-8 shrink-0 rounded-md object-contain"
            loading="lazy"
            crossOrigin="anonymous"
            onError={(e) => {
              e.currentTarget.style.display = "none";
              e.currentTarget.nextElementSibling?.classList.remove("hidden");
            }}
          />
        ) : null}
        <div
          className={`flex size-8 shrink-0 items-center justify-center rounded-md text-[10px] font-bold text-white ${logoUrl ? "hidden" : ""}`}
          style={{ backgroundColor: connector.color }}
          aria-hidden="true"
        >
          {connector.name.slice(0, 2).toUpperCase()}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-sm font-medium">{connector.name}</span>
            {connector.spineNative && (
              <span className="inline-flex items-center gap-0.5 rounded-full border border-primary/20 bg-primary/10 px-1.5 py-0.5 text-[9px] font-semibold text-primary">
                <Zap className="size-2" />
                Spine
              </span>
            )}
            {connector.managed && (
              <span className="inline-flex items-center gap-0.5 rounded-full border border-[#22d3ee]/20 bg-[#22d3ee]/10 px-1.5 py-0.5 text-[9px] font-semibold text-[#22d3ee]">
                <Shield className="size-2" />
                Managed
              </span>
            )}
          </div>
          <p className="mt-0.5 truncate text-xs text-muted-foreground">{connector.description}</p>
        </div>
        <div className="hidden shrink-0 items-center gap-1 sm:flex">
          {connector.authTags?.slice(0, 2).map((t) => (
            <span
              key={t}
              className="rounded border border-border bg-secondary px-1.5 py-0.5 text-[10px] text-muted-foreground uppercase"
            >
              {t === "oauth2" ? "OAuth" : t === "api_key" ? "API Key" : "MCP"}
            </span>
          ))}
        </div>
        <button
          type="button"
          onClick={onToggle}
          className={`shrink-0 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
            connected
              ? "border-success/40 bg-success/10 text-success"
              : "border-transparent bg-primary text-primary-foreground hover:opacity-90"
          }`}
        >
          {connected ? (
            <span className="flex items-center gap-1">
              <Check className="size-3" />
              Connected
            </span>
          ) : (
            "Connect"
          )}
        </button>
      </div>
    );
  }

  const logoUrl = getConnectorLogo(connector.name);

  return (
    <div
      className={`group flex flex-col rounded-xl border p-4 transition-all hover:shadow-sm ${
        connected
          ? "border-primary/30 bg-primary/[0.02]"
          : "border-border/50 hover:border-border hover:bg-muted/20"
      }`}
    >
      {/* Header */}
      <div className="mb-3 flex items-start justify-between">
        {logoUrl ? (
          <img
            src={logoUrl}
            alt={connector.name}
            className="size-10 shrink-0 rounded-lg object-contain"
            loading="lazy"
            crossOrigin="anonymous"
            onError={(e) => {
              e.currentTarget.style.display = "none";
              e.currentTarget.nextElementSibling?.classList.remove("hidden");
            }}
          />
        ) : null}
        <div
          className={`flex size-10 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-white ${logoUrl ? "hidden" : ""}`}
          style={{ backgroundColor: connector.color }}
          aria-hidden="true"
        >
          {connector.name.slice(0, 2).toUpperCase()}
        </div>
        <div className="flex flex-col items-end gap-1">
          {connected && (
            <span className="inline-flex items-center gap-1 rounded-full border border-success/30 bg-success/10 px-2 py-0.5 text-[10px] font-semibold text-success">
              <span className="size-1.5 rounded-full bg-success" />
              Connected
            </span>
          )}
          {connector.featured && !connected && (
            <span className="text-[10px] text-muted-foreground">Featured</span>
          )}
        </div>
      </div>

      {/* Name + badges */}
      <div className="mb-1 flex flex-wrap items-center gap-1.5">
        <h3 className="text-sm font-semibold">{connector.name}</h3>
        {connector.spineNative && (
          <span className="inline-flex items-center gap-0.5 rounded-full border border-primary/20 bg-primary/10 px-1.5 py-0.5 text-[9px] font-semibold text-primary">
            <Zap className="size-2.5" />
            Spine
          </span>
        )}
        {connector.managed && (
          <span className="inline-flex items-center gap-0.5 rounded-full border border-[#22d3ee]/20 bg-[#22d3ee]/10 px-1.5 py-0.5 text-[9px] font-semibold text-[#22d3ee]">
            <Shield className="size-2.5" />
            Managed
          </span>
        )}
      </div>

      <p className="mb-3 flex-1 text-xs leading-relaxed text-muted-foreground">
        {connector.description}
      </p>

      {/* Auth tags */}
      <div className="mb-4 flex flex-wrap gap-1">
        <span
          className={`rounded border px-1.5 py-0.5 text-[10px] uppercase ${
            connector.authType === "oauth2"
              ? "border-[#38bdf8]/30 bg-[#38bdf8]/8 text-[#38bdf8]"
              : connector.authType === "mcp"
                ? "border-[#a78bfa]/30 bg-[#a78bfa]/8 text-[#a78bfa]"
                : "border-[#fb923c]/30 bg-[#fb923c]/8 text-[#fb923c]"
          }`}
        >
          {connector.authType === "oauth2"
            ? "OAuth"
            : connector.authType === "mcp"
              ? "MCP"
              : "API Key"}
        </span>
        {connector.authTags?.map((t) => (
          <span
            key={t}
            className={`rounded border px-1.5 py-0.5 text-[10px] uppercase ${
              t === "oauth2"
                ? "border-[#38bdf8]/30 bg-[#38bdf8]/8 text-[#38bdf8]"
                : t === "mcp"
                  ? "border-[#a78bfa]/30 bg-[#a78bfa]/8 text-[#a78bfa]"
                  : "border-[#fb923c]/30 bg-[#fb923c]/8 text-[#fb923c]"
            }`}
          >
            {t === "oauth2" ? "OAuth" : t === "mcp" ? "MCP" : "API Key"}
          </span>
        ))}
      </div>

      {/* Action */}
      <button
        type="button"
        onClick={onToggle}
        className={`flex w-full items-center justify-center gap-1.5 rounded-md border py-2 text-xs font-medium transition-colors ${
          connected
            ? "border-success/40 bg-success/10 text-success"
            : "border-transparent bg-primary text-primary-foreground hover:opacity-90"
        }`}
      >
        {connected && <Check className="size-3.5" />}
        {connected ? "Connected" : "Connect"}
      </button>
    </div>
  );
}

// ─── PublishPanel ─────────────────────────────────────────────────────────────

function PublishPanel({ onClose, extendedCatalog }: { onClose: () => void; extendedCatalog: ExtendedConnector[] }) {
  const [copied, setCopied] = useState(false);
  const mcpUrl = "https://mcp.integratewise.ai/pool";
  const managedCount = extendedCatalog.filter((c) => c.managed).length;
  const mcpCount = extendedCatalog.filter((c) => c.spineNative).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="relative mx-4 w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 text-muted-foreground transition-colors hover:text-foreground"
          aria-label="Close"
        >
          <X className="size-4" />
        </button>
        <div className="mb-5 flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl border border-[#22d3ee]/20 bg-[#22d3ee]/10">
            <Network className="size-5 text-[#22d3ee]" />
          </div>
          <div>
            <h2 className="text-sm font-semibold">Publish IW-Spine-Network</h2>
            <p className="text-xs text-muted-foreground">
              Share your connector pool with any AI runtime
            </p>
          </div>
        </div>

        <div className="space-y-4">
          {/* MCP Pool URL */}
          <div className="space-y-2 rounded-lg border border-border/50 bg-muted/30 p-4">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-semibold uppercase tracking-wider">
                MCP Pool URL
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-success/10 px-2 py-0.5 text-[10px] font-semibold text-success">
                <span className="size-1.5 animate-pulse rounded-full bg-success" />
                Live
              </span>
            </div>
            <div className="flex items-center gap-2">
              <code className="flex-1 truncate rounded-md border border-border bg-background px-3 py-2 text-xs font-mono">
                {mcpUrl}
              </code>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(mcpUrl);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                }}
                className="flex size-9 shrink-0 items-center justify-center rounded-md border border-border bg-transparent transition-colors hover:bg-accent"
                aria-label="Copy URL"
              >
                {copied ? (
                  <Check className="size-3.5 text-success" />
                ) : (
                  <Copy className="size-3.5" />
                )}
              </button>
            </div>
          </div>

          {/* What gets published */}
          <div className="space-y-2">
            <p className="text-xs font-semibold">What gets published</p>
            <div className="space-y-1.5">
              {[
                { icon: Shield, label: "Spine entities & memory (scoped, governed)" },
                { icon: Zap, label: "Connected tool capabilities (tenant-authorized)" },
                { icon: Activity, label: "19 Spine verbs (spine.query, memory.read, …)" },
                {
                  icon: Shield,
                  label: `${managedCount} Vercel-managed connectors (auto token refresh)`,
                },
                { icon: Cpu, label: `${mcpCount} MCP-native connectors (tool schemas exposed)` },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Icon className="size-3.5 shrink-0 text-primary" />
                  {label}
                </div>
              ))}
            </div>
          </div>

          <Link
            href="/network/mcp"
            onClick={onClose}
            className="flex w-full items-center justify-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
          >
            <Share2 className="size-4" />
            Publish to IW-Spine-Network
          </Link>
        </div>
      </div>
    </div>
  );
}

// ─── Connect tab (extended catalog) ──────────────────────────────────────────

function ConnectTab({ extendedCatalog, extendedCatalogCategories }: { extendedCatalog: ExtendedConnector[]; extendedCatalogCategories: ExtendedCategory[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"All" | ExtendedCategory>("All");
  const [statusFilter, setStatus] = useState<"all" | "network" | "spine">("all");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [showPublish, setShowPublish] = useState(false);
  const [localConnected, setLocalConnected] = useState<Set<string>>(() => new Set());

  const allCategories: Array<{ value: "All" | ExtendedCategory; label: string }> = [
    { value: "All", label: `All (${extendedCatalog.length})` },
    ...extendedCatalogCategories.map((cat) => ({
      value: cat,
      label: `${cat} (${extendedCatalog.filter((c) => c.category === cat).length})`,
    })),
  ];

  const statusOptions: Array<{ value: typeof statusFilter; label: string }> = [
    { value: "all", label: "All" },
    { value: "network", label: `Managed (${extendedCatalog.filter((c) => c.managed).length})` },
    { value: "spine", label: `MCP (${extendedCatalog.filter((c) => c.spineNative).length})` },
  ];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return extendedCatalog.filter((c) => {
      if (category !== "All" && c.category !== category) return false;
      if (statusFilter === "network" && !c.managed) return false;
      if (statusFilter === "spine" && !c.spineNative) return false;
      if (q && !c.name.toLowerCase().includes(q) && !c.description.toLowerCase().includes(q))
        return false;
      return true;
    });
  }, [query, category, statusFilter]);

  const managedCount = extendedCatalog.filter((c) => c.managed).length;

  return (
    <div className="flex flex-col gap-3">
      {showPublish && <PublishPanel onClose={() => setShowPublish(false)} extendedCatalog={extendedCatalog} />}

      {/* Stats + actions row */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Globe className="size-3.5 text-muted-foreground" />
            {extendedCatalog.length} connectors
          </span>
          <span className="flex items-center gap-1">
            <Shield className="size-3.5 text-[#22d3ee]" />
            {managedCount} managed
          </span>
        </div>
        <button
          type="button"
          onClick={() => setShowPublish(true)}
          className="flex items-center gap-1.5 rounded-md border border-[#22d3ee]/30 bg-[#22d3ee]/8 px-2.5 py-1.5 text-xs font-medium text-[#22d3ee] transition-colors hover:bg-[#22d3ee]/15"
        >
          <Share2 className="size-3" />
          Publish Network
        </button>
      </div>

      <SearchBar query={query} onChange={setQuery} />

      {/* Category filter */}
      <FilterRow
        options={allCategories}
        active={category}
        onChange={setCategory}
        label="Filter by category"
      />

      {/* Status + view toggle row */}
      <div className="flex items-center gap-2">
        <FilterRow
          options={statusOptions}
          active={statusFilter}
          onChange={setStatus}
          label="Filter by status"
        />
        <div className="ml-auto flex shrink-0 items-center gap-0.5 rounded-lg border border-border bg-card p-0.5">
          <button
            type="button"
            onClick={() => setView("grid")}
            aria-label="Grid view"
            aria-pressed={view === "grid"}
            className={`rounded-md p-1.5 transition-colors ${view === "grid" ? "bg-accent text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
          >
            <LayoutGrid className="size-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setView("list")}
            aria-label="List view"
            aria-pressed={view === "list"}
            className={`rounded-md p-1.5 transition-colors ${view === "list" ? "bg-accent text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
          >
            <List className="size-3.5" />
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="py-10 text-center text-sm text-muted-foreground">
          No connectors match your filters.
        </p>
      ) : view === "list" ? (
        <div className="flex flex-col gap-2">
          {filtered.map((c) => (
            <ExtendedCard
              key={c.id}
              connector={c}
              view="list"
              connected={localConnected.has(c.id)}
              onToggle={() =>
                setLocalConnected((prev) => {
                  const next = new Set(prev);
                  next.has(c.id) ? next.delete(c.id) : next.add(c.id);
                  return next;
                })
              }
            />
          ))}
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((c) => (
            <ExtendedCard
              key={c.id}
              connector={c}
              view="grid"
              connected={localConnected.has(c.id)}
              onToggle={() =>
                setLocalConnected((prev) => {
                  const next = new Set(prev);
                  next.has(c.id) ? next.delete(c.id) : next.add(c.id);
                  return next;
                })
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Manage tab ───────────────────────────────────────────────────────────────

function ManageTab({ connectors }: { connectors: Connector[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"All" | ConnectorCategory>("All");

  const active = connectors.filter((c) => c.state === "connected" || c.state === "degraded");

  const catOptions: Array<{ value: "All" | ConnectorCategory; label: string }> = [
    { value: "All", label: "All" },
    ...(
      [
        "MCP",
        "CRM",
        "Messaging",
        "Dev Tools",
        "Storage",
        "Finance",
        "Productivity",
        "Data",
        "Support",
      ] as ConnectorCategory[]
    ).map((cat) => ({ value: cat, label: cat })),
  ];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return active.filter((c) => {
      if (category !== "All" && c.category !== category) return false;
      if (q && !c.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [query, category, active]);

  return (
    <div className="flex flex-col gap-3">
      <SearchBar query={query} onChange={setQuery} />
      <FilterRow
        options={catOptions}
        active={category}
        onChange={setCategory}
        label="Filter by category"
      />
      {filtered.length === 0 ? (
        <p className="py-10 text-center text-sm text-muted-foreground">No active connections.</p>
      ) : (
        <div className="flex flex-col gap-2">
          {filtered.map((c) => (
            <ManageRow key={c.id} connector={c} />
          ))}
        </div>
      )}
    </div>
  );
}

function ManageRow({ connector }: { connector: Connector }) {
  const cfg = stateConfig[connector.state];
  const Icon = cfg.icon;

  return (
    <div className="flex items-center gap-3 rounded-lg border border-border bg-card px-3.5 py-3">
      <BrandLogo id={connector.id} name={connector.name} size="sm" />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="truncate text-sm font-medium">{connector.name}</span>
          <TypeBadge type={connector.type} />
        </div>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {connector.category}
          {connector.origin ? ` · ${originLabel[connector.origin]}` : ""}
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <span
          className={`flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium ${cfg.cls}`}
        >
          {Icon && <Icon className="size-2.5" />}
          {cfg.label}
        </span>
        <button
          type="button"
          aria-label={`Manage ${connector.name}`}
          className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        >
          <ChevronRight className="size-4" />
        </button>
      </div>
    </div>
  );
}

// ─── Build tab ────────────────────────────────────────────────────────────────

function BuildTab() {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs text-muted-foreground">
        Build a connector definition once — then it appears in the Connect catalog for
        click-to-connect provisioning. Private connectors are only visible within this workspace.
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        {buildPaths.map((path) => (
          <button
            key={path.id}
            type="button"
            className="flex flex-col items-start gap-2 rounded-lg border border-border bg-card p-4 text-left transition-colors hover:border-primary/30 hover:bg-accent/40"
          >
            <div className="flex size-8 items-center justify-center rounded-md bg-secondary">
              <Hammer className="size-4 text-muted-foreground" />
            </div>
            <div>
              <p className="text-sm font-medium">{path.label}</p>
              <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{path.desc}</p>
            </div>
            <span className="mt-auto flex items-center gap-1 text-xs text-primary">
              <Plus className="size-3" />
              Start
            </span>
          </button>
        ))}
      </div>
      {/* MCP hub link */}
      <div className="mt-1 rounded-lg border border-[#a78bfa]/20 bg-[#a78bfa]/5 p-4">
        <p className="text-xs font-medium text-[#a78bfa]">Connect AI tools via MCP</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Claude, Cursor, ChatGPT, and any MCP-compatible client can connect to your Spine in one
          step.
        </p>
        <Link
          href="/network/mcp"
          className="mt-3 flex items-center gap-1.5 text-xs font-medium text-[#a78bfa] hover:underline"
        >
          <Cpu className="size-3.5" />
          Open MCP Connection Hub
        </Link>
      </div>
    </div>
  );
}

// ─── Root export ──────────────────────────────────────────────────────────────

type Tab = "connect" | "manage" | "build";

const tabs: Array<{ id: Tab; label: string; icon: typeof Plug }> = [
  { id: "connect", label: "Connect", icon: Plug },
  { id: "manage", label: "Manage", icon: Settings2 },
  { id: "build", label: "Build", icon: Hammer },
];

export function NetworkCatalog() {
  const { connectors, extendedCatalog, extendedCatalogCategories, connectCategoryCounts, loading } = useConnectors();
  const [tab, setTab] = useState<Tab>("connect");

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16 text-sm text-muted-foreground">
        Loading network catalog...
      </div>
    );
  }

  const activeCount = connectors.filter(
    (c) => c.state === "connected" || c.state === "degraded"
  ).length;
  const catalogCount = extendedCatalog.length;

  const tabCounts: Record<Tab, number | null> = {
    connect: catalogCount,
    manage: activeCount,
    build: null,
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Tab bar */}
      <div
        className="flex gap-0.5 rounded-lg border border-border bg-card p-1"
        role="tablist"
        aria-label="Connector surfaces"
      >
        {tabs.map(({ id, label, icon: Icon }) => {
          const count = tabCounts[id];
          const active = tab === id;
          return (
            <button
              key={id}
              role="tab"
              aria-selected={active}
              type="button"
              onClick={() => setTab(id)}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-md px-3 py-2 text-xs font-medium transition-colors ${
                active
                  ? "bg-accent text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon className="size-3.5 shrink-0" aria-hidden />
              <span>{label}</span>
              {count !== null && (
                <span
                  className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] tabular-nums ${
                    active ? "bg-primary/15 text-primary" : "bg-secondary text-muted-foreground"
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Tab panels */}
      {tab === "connect" && <ConnectTab extendedCatalog={extendedCatalog} extendedCatalogCategories={extendedCatalogCategories} />}
      {tab === "manage" && <ManageTab connectors={connectors} />}
      {tab === "build" && <BuildTab />}
    </div>
  );
}
