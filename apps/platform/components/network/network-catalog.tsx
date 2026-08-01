'use client'

import { useMemo, useState } from 'react'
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
} from 'lucide-react'
import { BrandLogo } from '@/components/brand-logo'
import {
  connectors,
  originLabel,
  connectorTypeLabel,
  type Connector,
  type ConnectorCategory,
  type ConnectorOrigin,
  type ConnectorType,
} from '@/lib/data'

// ─── Constants ────────────────────────────────────────────────────────────────

const categories: Array<'All' | ConnectorCategory> = [
  'All', 'MCP', 'CRM', 'Messaging', 'Dev Tools', 'Storage',
  'Finance', 'Productivity', 'Data', 'Support',
]

const stateConfig = {
  connected:   { label: 'Connected',   cls: 'border-success/40 bg-success/10 text-success',            icon: Check },
  available:   { label: 'Connect',     cls: 'bg-primary text-primary-foreground',                       icon: null },
  degraded:    { label: 'Degraded',    cls: 'border-primary/40 bg-primary/10 text-primary',             icon: AlertTriangle },
  unavailable: { label: 'Unavailable', cls: 'border-border bg-muted text-muted-foreground opacity-50', icon: null },
}

const originDotColors: Record<ConnectorOrigin, string> = {
  iw_direct:      'bg-primary',
  host_delegated: 'bg-success',
  host_composed:  'bg-muted-foreground',
}

const typeIconMap: Record<ConnectorType, typeof Shield> = {
  managed: Shield,
  mcp:     Cpu,
  oauth:   Globe,
  api_key: Key,
  custom:  FileCode2,
}

const typeColors: Record<ConnectorType, string> = {
  managed: 'text-primary border-primary/30 bg-primary/8',
  mcp:     'text-[#a78bfa] border-[#a78bfa]/30 bg-[#a78bfa]/8',
  oauth:   'text-[#38bdf8] border-[#38bdf8]/30 bg-[#38bdf8]/8',
  api_key: 'text-[#fb923c] border-[#fb923c]/30 bg-[#fb923c]/8',
  custom:  'text-muted-foreground border-border bg-secondary',
}

// ─── Build surface stubs ──────────────────────────────────────────────────────

const buildPaths = [
  { id: 'openapi',   label: 'From OpenAPI',   desc: 'Import an OpenAPI 3.x spec to scaffold actions and schemas automatically.' },
  { id: 'mcp',       label: 'From MCP',       desc: 'Wrap an existing MCP server as a managed connector definition.' },
  { id: 'graphql',   label: 'From GraphQL',   desc: 'Point at a GraphQL endpoint to generate typed operations.' },
  { id: 'rest',      label: 'From REST',      desc: 'Manually define REST endpoints, auth, and retry policy.' },
  { id: 'scratch',   label: 'From scratch',   desc: 'Open the Connector Studio with a blank canvas.' },
  { id: 'import',    label: 'Import package', desc: 'Upload a .iwc connector bundle created by the SDK.' },
]

// ─── Sub-components ───────────────────────────────────────────────────────────

function TypeBadge({ type }: { type: ConnectorType }) {
  const Icon = typeIconMap[type]
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider ${typeColors[type]}`}
    >
      <Icon className="size-2.5" aria-hidden />
      {connectorTypeLabel[type]}
    </span>
  )
}

function ConnectorCard({ connector }: { connector: Connector }) {
  const [localState, setLocalState] = useState(connector.state)
  const cfg = stateConfig[localState]
  const Icon = cfg.icon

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
        onClick={() =>
          setLocalState((s) => (s === 'connected' ? 'available' : 'connected'))
        }
        disabled={localState === 'unavailable'}
        className={`mt-3 flex items-center justify-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors disabled:cursor-not-allowed ${cfg.cls}`}
      >
        {Icon && <Icon className="size-3.5" />}
        {cfg.label}
      </button>
    </div>
  )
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
  )
}

function CategoryFilters({
  active,
  onChange,
}: {
  active: 'All' | ConnectorCategory
  onChange: (cat: 'All' | ConnectorCategory) => void
}) {
  return (
    <div className="flex gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none]" role="group" aria-label="Filter by category">
      {categories.map((cat) => (
        <button
          key={cat}
          type="button"
          onClick={() => onChange(cat)}
          aria-pressed={active === cat}
          className={`shrink-0 rounded-full border px-2.5 py-1 text-xs transition-colors ${
            active === cat
              ? 'border-primary/40 bg-primary/10 text-primary'
              : 'border-border bg-card text-muted-foreground hover:text-foreground'
          }`}
        >
          {cat}
        </button>
      ))}
    </div>
  )
}

// ─── Connect tab ──────────────────────────────────────────────────────────────

function ConnectTab() {
  const [query, setQuery]       = useState('')
  const [category, setCategory] = useState<'All' | ConnectorCategory>('All')
  const [typeFilter, setTypeFilter] = useState<'All' | ConnectorType>('All')

  const available = connectors.filter((c) => c.state !== 'connected')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return available.filter((c) => {
      if (category !== 'All' && c.category !== category) return false
      if (typeFilter !== 'All' && c.type !== typeFilter) return false
      if (q && !c.name.toLowerCase().includes(q)) return false
      return true
    })
  }, [query, category, typeFilter, available])

  const types: Array<'All' | ConnectorType> = ['All', 'managed', 'mcp', 'oauth', 'api_key', 'custom']

  return (
    <div className="flex flex-col gap-3">
      <SearchBar query={query} onChange={setQuery} />
      <CategoryFilters active={category} onChange={setCategory} />
      {/* Type filter row */}
      <div className="flex gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none]" role="group" aria-label="Filter by connector type">
        {types.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTypeFilter(t)}
            aria-pressed={typeFilter === t}
            className={`shrink-0 rounded-full border px-2.5 py-1 text-xs transition-colors ${
              typeFilter === t
                ? 'border-primary/40 bg-primary/10 text-primary'
                : 'border-border bg-card text-muted-foreground hover:text-foreground'
            }`}
          >
            {t === 'All' ? 'All types' : connectorTypeLabel[t]}
          </button>
        ))}
      </div>
      {filtered.length === 0 ? (
        <p className="py-10 text-center text-sm text-muted-foreground">No connectors match your filters.</p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((c) => <ConnectorCard key={c.id} connector={c} />)}
        </div>
      )}
    </div>
  )
}

// ─── Manage tab ───────────────────────────────────────────────────────────────

function ManageTab() {
  const [query, setQuery]       = useState('')
  const [category, setCategory] = useState<'All' | ConnectorCategory>('All')

  const active = connectors.filter((c) => c.state === 'connected' || c.state === 'degraded')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return active.filter((c) => {
      if (category !== 'All' && c.category !== category) return false
      if (q && !c.name.toLowerCase().includes(q)) return false
      return true
    })
  }, [query, category, active])

  return (
    <div className="flex flex-col gap-3">
      <SearchBar query={query} onChange={setQuery} />
      <CategoryFilters active={category} onChange={setCategory} />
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
  )
}

function ManageRow({ connector }: { connector: Connector }) {
  const cfg = stateConfig[connector.state]
  const Icon = cfg.icon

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
          {connector.origin ? ` · ${originLabel[connector.origin]}` : ''}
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
  )
}

// ─── Build tab ────────────────────────────────────────────────────────────────

function BuildTab() {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs text-muted-foreground">
        Build a connector definition once — then it appears in the Connect catalog for click-to-connect
        provisioning. Private connectors are only visible within this workspace.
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
    </div>
  )
}

// ─── Root export ──────────────────────────────────────────────────────────────

type Tab = 'connect' | 'manage' | 'build'

const tabs: Array<{ id: Tab; label: string; icon: typeof Plug }> = [
  { id: 'connect', label: 'Connect', icon: Plug },
  { id: 'manage',  label: 'Manage',  icon: Settings2 },
  { id: 'build',   label: 'Build',   icon: Hammer },
]

export function NetworkCatalog() {
  const [tab, setTab] = useState<Tab>('connect')

  const activeCount  = connectors.filter((c) => c.state === 'connected' || c.state === 'degraded').length
  const availableCount = connectors.filter((c) => c.state === 'available' || c.state === 'unavailable').length

  const tabCounts: Record<Tab, number | null> = {
    connect: availableCount,
    manage:  activeCount,
    build:   null,
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Tab bar */}
      <div className="flex gap-0.5 rounded-lg border border-border bg-card p-1" role="tablist" aria-label="Connector surfaces">
        {tabs.map(({ id, label, icon: Icon }) => {
          const count = tabCounts[id]
          const active = tab === id
          return (
            <button
              key={id}
              role="tab"
              aria-selected={active}
              type="button"
              onClick={() => setTab(id)}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-md px-3 py-2 text-xs font-medium transition-colors ${
                active
                  ? 'bg-accent text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Icon className="size-3.5 shrink-0" aria-hidden />
              <span>{label}</span>
              {count !== null && (
                <span
                  className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] tabular-nums ${
                    active ? 'bg-primary/15 text-primary' : 'bg-secondary text-muted-foreground'
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          )
        })}
      </div>

      {/* Tab panels */}
      {tab === 'connect' && <ConnectTab />}
      {tab === 'manage'  && <ManageTab />}
      {tab === 'build'   && <BuildTab />}
    </div>
  )
}
