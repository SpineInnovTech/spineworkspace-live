'use client'

import { useMemo, useState } from 'react'
import {
  Badge,
  Button,
  HealthBadge,
  PageHeader,
} from '@integratewise/one-access-ui'
import { Search, ShieldCheck, Star } from 'lucide-react'
import { ConnectorShell } from './connector-shell'
import { ARTIFACTS, type ArtifactType } from '../lib/fixtures'

const TYPE_LABEL: Record<ArtifactType, string> = {
  connector: 'Connector',
  'mcp-server': 'MCP server',
  plugin: 'Plugin',
  agent: 'Agent',
  model: 'Model',
  'workbench-template': 'Workbench',
  'automation-template': 'Automation',
}

const FILTERS: Array<{ id: string; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'connector', label: 'Connectors' },
  { id: 'mcp-server', label: 'MCP servers' },
  { id: 'agent', label: 'Agents' },
  { id: 'model', label: 'Models' },
  { id: 'installed', label: 'Installed' },
]

export function Marketplace() {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')

  const results = useMemo(() => {
    return ARTIFACTS.filter((a) => {
      const matchesQuery =
        !query ||
        a.name.toLowerCase().includes(query.toLowerCase()) ||
        a.description.toLowerCase().includes(query.toLowerCase()) ||
        a.publisher.toLowerCase().includes(query.toLowerCase())
      const matchesFilter =
        filter === 'all'
          ? true
          : filter === 'installed'
            ? a.installed
            : a.type === filter
      return matchesQuery && matchesFilter
    })
  }, [query, filter])

  const featured = ARTIFACTS.filter((a) => a.featured)

  return (
    <ConnectorShell active="marketplace">
      <PageHeader
        title="Marketplace"
        description="Connectors, MCP servers, plugins, agents, models, and templates. Browse publicly; protected actions require sign-in."
        actions={
          <Button variant="secondary">
            <ShieldCheck className="h-4 w-4" aria-hidden />
            Sign in to connect
          </Button>
        }
      />

      <div className="flex flex-col gap-6 px-4 py-6 lg:px-6">
        {/* Search + filters */}
        <div className="flex flex-col gap-3">
          <div className="relative max-w-md">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search artifacts, publishers, capabilities…"
              aria-label="Search marketplace"
              className="h-10 w-full rounded-md border border-input bg-card pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                aria-pressed={filter === f.id}
                className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                  filter === f.id
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-border bg-card text-muted-foreground hover:bg-accent/50'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Featured */}
        {filter === 'all' && !query ? (
          <section aria-label="Featured">
            <h2 className="mb-3 flex items-center gap-1.5 text-sm font-semibold">
              <Star className="h-4 w-4 text-primary" aria-hidden />
              Featured
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {featured.map((a) => (
                <ArtifactCard key={a.id} id={a.id} />
              ))}
            </div>
          </section>
        ) : null}

        {/* Results */}
        <section aria-label="All artifacts">
          <h2 className="mb-3 text-sm font-semibold text-muted-foreground">
            {results.length} result{results.length === 1 ? '' : 's'}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {results.map((a) => (
              <ArtifactCard key={a.id} id={a.id} />
            ))}
          </div>
        </section>
      </div>
    </ConnectorShell>
  )
}

function ArtifactCard({ id }: { id: string }) {
  const a = ARTIFACTS.find((x) => x.id === id)
  if (!a) return null
  return (
    <article className="flex flex-col rounded-lg border border-border bg-card p-4 text-card-foreground transition-colors hover:border-primary/40">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-md bg-primary/10 text-sm font-semibold text-primary">
            {a.name[0]}
          </span>
          <div>
            <p className="flex items-center gap-1.5 text-sm font-semibold">
              {a.name}
              {a.verified ? (
                <ShieldCheck className="h-3.5 w-3.5 text-primary" aria-label="Verified" />
              ) : null}
            </p>
            <p className="text-xs text-muted-foreground">{a.publisher}</p>
          </div>
        </div>
        <Badge variant="neutral">{TYPE_LABEL[a.type]}</Badge>
      </div>
      <p className="mt-3 flex-1 text-sm text-muted-foreground leading-6">
        {a.description}
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
        <span>{a.capabilities} capabilities</span>
        <span>{a.auth}</span>
        <span>{a.hosts.length} hosts</span>
      </div>
      <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
        {a.installed ? <HealthBadge status={a.health} /> : <Badge variant="neutral">Available</Badge>}
        <Button variant={a.installed ? 'secondary' : 'primary'} className="h-8 px-3 text-xs">
          {a.installed ? 'Manage' : 'Connect'}
        </Button>
      </div>
    </article>
  )
}
