'use client'

import { useMemo, useState } from 'react'
import { Search, Plug, Check, AlertTriangle } from 'lucide-react'
import {
  connectors,
  originLabel,
  type Connector,
  type ConnectorCategory,
  type ConnectorOrigin,
} from '@/lib/data'

const categories: Array<'All' | ConnectorCategory> = [
  'All', 'CRM', 'Messaging', 'Dev Tools', 'Storage', 'Finance', 'Productivity', 'Data', 'Support',
]

const stateConfig = {
  connected: { label: 'Connected', cls: 'border-success/40 bg-success/10 text-success', icon: Check },
  available: { label: 'Connect', cls: 'bg-primary text-primary-foreground', icon: null },
  degraded: { label: 'Degraded', cls: 'border-primary/40 bg-primary/10 text-primary', icon: AlertTriangle },
  unavailable: { label: 'Unavailable', cls: 'border-border bg-muted text-muted-foreground', icon: null },
}

const originDotColors: Record<ConnectorOrigin, string> = {
  iw_direct: 'bg-primary',
  host_delegated: 'bg-success',
  host_composed: 'bg-muted-foreground',
}

export function NetworkCatalog() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<'All' | ConnectorCategory>('All')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return connectors.filter((c) => {
      if (category !== 'All' && c.category !== category) return false
      if (q && !c.name.toLowerCase().includes(q)) return false
      return true
    })
  }, [query, category])

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex h-9 w-full max-w-xs items-center gap-2 rounded-md border border-border bg-card px-2.5">
          <Search className="size-3.5 shrink-0 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search connectors…"
            className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            aria-label="Search connectors"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              aria-pressed={category === cat}
              className={`rounded-full border px-2.5 py-1 text-xs transition-colors ${
                category === cat
                  ? 'border-primary/40 bg-primary/10 text-primary'
                  : 'border-border bg-card text-muted-foreground hover:text-foreground'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="py-12 text-center text-sm text-muted-foreground">
          No connectors match your filters.
        </p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((connector) => (
            <ConnectorCard key={connector.id} connector={connector} />
          ))}
        </div>
      )}
    </div>
  )
}

function ConnectorCard({ connector }: { connector: Connector }) {
  const [localState, setLocalState] = useState(connector.state)
  const cfg = stateConfig[localState]
  const Icon = cfg.icon

  return (
    <div className="flex flex-col rounded-lg border border-border bg-card p-4">
      <div className="flex items-center justify-between">
        <div className="flex size-8 items-center justify-center rounded-md bg-secondary">
          <Plug className="size-4 text-muted-foreground" />
        </div>
        <div className="flex items-center gap-2">
          {connector.mcp && (
            <span className="rounded-full border border-border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              MCP
            </span>
          )}
          {connector.origin && (
            <span
              className={`size-1.5 rounded-full ${originDotColors[connector.origin]}`}
              title={originLabel[connector.origin]}
              aria-label={originLabel[connector.origin]}
            />
          )}
        </div>
      </div>
      <h3 className="mt-3 text-sm font-medium">{connector.name}</h3>
      <p className="mt-0.5 flex-1 text-xs text-muted-foreground">{connector.category}</p>
      <button
        type="button"
        onClick={() =>
          setLocalState((s) => (s === 'connected' ? 'available' : 'connected'))
        }
        disabled={localState === 'unavailable'}
        className={`mt-3 flex items-center justify-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${cfg.cls}`}
      >
        {Icon && <Icon className="size-3.5" />}
        {cfg.label}
      </button>
    </div>
  )
}
