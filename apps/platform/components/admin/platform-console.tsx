'use client'

import { useMemo, useState } from 'react'
import {
  Activity,
  ArrowUpRight,
  BookOpen,
  BrainCircuit,
  Cable,
  Check,
  CloudUpload,
  Cpu,
  Database,
  GitBranch,
  Globe2,
  Gauge,
  LayoutDashboard,
  LockKeyhole,
  MoreHorizontal,
  Plug,
  Rocket,
  Search,
  Server,
  ShieldCheck,
  Sparkles,
  Store,
  UsersRound,
  Workflow,
  X,
} from 'lucide-react'
import type { ConsoleRecord, ConsoleView } from '@/lib/admin-data'
import { cn } from '@/lib/utils'
import { Card } from '@/components/admin/card'
import { DataTable } from '@/components/admin/data-table'
import { StatusPill } from '@/components/admin/status-pill'

// Logo mapping for external services/products using CDN URLs
const logoMap: Record<string, string> = {
  Slack: 'https://cdn.worldvectorlogo.com/logos/slack-new-logo.svg',
  GitHub: 'https://cdn.worldvectorlogo.com/logos/github-icon-1.svg',
  Salesforce: 'https://cdn.worldvectorlogo.com/logos/salesforce-2.svg',
  Okta: 'https://cdn.worldvectorlogo.com/logos/okta.svg',
  Sentry: 'https://cdn.worldvectorlogo.com/logos/sentry.svg',
  Vercel: 'https://cdn.worldvectorlogo.com/logos/vercel.svg',
  Anthropic: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8a/Claude_Logo.svg/1024px-Claude_Logo.svg.png',
  'GitHub Copilot MCP': 'https://github.githubassets.com/images/modules/copilot/copilot-icon.svg',
  'Sentry MCP': 'https://cdn.worldvectorlogo.com/logos/sentry.svg',
}

const iconMap = {
  Activity,
  BookOpen,
  BrainCircuit,
  Cable,
  CloudUpload,
  Database,
  Gauge,
  GitBranch,
  Globe2,
  LayoutDashboard,
  LockKeyhole,
  Plug,
  Rocket,
  Server,
  ShieldCheck,
  Sparkles,
  Store,
  UsersRound,
  Workflow,
}

const statuses: Array<'All' | ConsoleRecord['status']> = [
  'All',
  'Healthy',
  'Active',
  'Degraded',
  'Pending',
  'Paused',
  'Revoked',
]

type TableRecord = ConsoleRecord & Record<string, unknown>

function SurfaceProvenance({ view }: { view: ConsoleView }) {
  const items = [
    {
      icon: <Database className="h-3.5 w-3.5" />,
      label: 'APIs',
      values: view.apis,
    },
    {
      icon: <Cpu className="h-3.5 w-3.5" />,
      label: 'Services',
      values: view.services,
    },
    {
      icon: <BrainCircuit className="h-3.5 w-3.5" />,
      label: 'Agents',
      values: view.agents,
    },
    {
      icon: <Workflow className="h-3.5 w-3.5" />,
      label: 'Spine',
      values: view.spineEntity ? [view.spineEntity] : undefined,
    },
  ]

  const hasData = items.some((group) => group.values && group.values.length > 0)
  if (!hasData) return null

  return (
    <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted-foreground">
      {items.map((group) =>
        group.values && group.values.length > 0 ? (
          <div key={group.label} className="flex items-center gap-1.5">
            <span className="text-muted-foreground/70">{group.icon}</span>
            <span className="font-medium uppercase tracking-wider">
              {group.label}
            </span>
            <span className="font-mono text-[10px]">
              {group.values.join(', ')}
            </span>
          </div>
        ) : null,
      )}
    </div>
  )
}

function ConfirmDialog({
  record,
  onClose,
  onConfirm,
}: {
  record: ConsoleRecord | null
  onClose: () => void
  onConfirm: () => void
}) {
  if (!record) return null
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      role="presentation"
      onMouseDown={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-2xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-destructive">
              Destructive action
            </p>
            <h2 id="confirm-title" className="mt-2 text-lg font-semibold">
              Revoke {record.name}?
            </h2>
          </div>
          <button
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
            onClick={onClose}
            aria-label="Close confirmation"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          This will immediately revoke access and stop new activity for this resource.
          Existing data will remain available for audit.
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <button
            className="rounded-lg border border-border px-3 py-2 text-sm hover:bg-muted"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            className="rounded-lg bg-destructive px-3 py-2 text-sm font-medium text-destructive-foreground hover:opacity-90"
            onClick={onConfirm}
          >
            Revoke resource
          </button>
        </div>
      </div>
    </div>
  )
}

function DetailPanel({
  record,
  onRevoke,
}: {
  record: ConsoleRecord
  onRevoke: () => void
}) {
  return (
    <Card className="lg:sticky lg:top-6 lg:self-start">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
            Selected resource
          </p>
          <h2 className="mt-2 text-lg font-semibold">{record.name}</h2>
        </div>
        <div className="relative">
          <button
            aria-label="More actions"
            className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
            onClick={() => {
              // Dropdown could be expanded here; keeping it dependency-free.
            }}
          >
            <MoreHorizontal className="h-4 w-4" />
          </button>
        </div>
      </div>
      <div className="mt-4">
        <StatusPill status={record.status} />
      </div>
      <p className="mt-4 text-sm leading-6 text-muted-foreground">
        {record.detail}
      </p>
      <div className="mt-5 space-y-3 border-t border-border/70 pt-4">
        {record.meta.map((item, idx) => (
          <div
            key={`${item}-${idx}`}
            className="flex items-center justify-between gap-3 text-sm"
          >
            <span className="text-muted-foreground">
              {item.includes(' ') ? 'Signal' : 'Scope'}
            </span>
            <span className="text-right font-medium">{item}</span>
          </div>
        ))}
      </div>
      <div className="mt-6 border-t border-border/70 pt-4">
        <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
          Recent activity
        </p>
        <div className="mt-3 space-y-3">
          <div className="flex gap-3 text-sm">
            <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-success" />
            <p>
              <span className="font-medium">Health check passed</span>
              <span className="block text-xs text-muted-foreground">
                2 minutes ago
              </span>
            </p>
          </div>
          <div className="flex gap-3 text-sm">
            <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary" />
            <p>
              <span className="font-medium">Configuration synced</span>
              <span className="block text-xs text-muted-foreground">
                18 minutes ago
              </span>
            </p>
          </div>
        </div>
      </div>
      <div className="mt-6 flex items-center gap-2">
        <button className="flex flex-1 items-center justify-center rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:opacity-90">
          Open details <ArrowUpRight className="ml-1 inline h-3.5 w-3.5" />
        </button>
        <button
          onClick={onRevoke}
          className="rounded-lg border border-destructive/30 px-3 py-2 text-sm text-destructive hover:bg-destructive/10"
        >
          Revoke
        </button>
      </div>
    </Card>
  )
}

export function PlatformConsole({ view }: { view: ConsoleView }) {
  const Icon =
    iconMap[view.icon as keyof typeof iconMap] ?? LayoutDashboard
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<'All' | ConsoleRecord['status']>('All')
  const [selected, setSelected] = useState<ConsoleRecord | null>(
    view.records[0] ?? null,
  )
  const [revokeTarget, setRevokeTarget] = useState<ConsoleRecord | null>(null)
  const [notice, setNotice] = useState('')

  const filtered = useMemo(() => {
    return view.records.filter((record) => {
      const haystack = `${record.name} ${record.type} ${record.owner}`.toLowerCase()
      return (
        haystack.includes(query.toLowerCase()) &&
        (status === 'All' || record.status === status)
      )
    })
  }, [query, status, view.records])

  const rows = filtered as TableRecord[]

  const handleConfirm = () => {
    setNotice(`${revokeTarget?.name} was queued for revocation.`)
    setRevokeTarget(null)
  }

  return (
    <div className="mx-auto max-w-[1500px] space-y-6 p-6">
      {notice && (
        <div className="flex items-center justify-between rounded-lg border border-success/20 bg-success/10 px-4 py-3 text-sm text-success">
          <span className="flex items-center gap-2">
            <Check className="h-4 w-4" />
            {notice}
          </span>
          <button
            onClick={() => setNotice('')}
            className="text-success/80 hover:text-success"
            aria-label="Dismiss notice"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="flex flex-col justify-between gap-4 xl:flex-row xl:items-end">
        <div>
          <div className="mb-3 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-primary">
            <Icon className="h-4 w-4" />
            {view.eyebrow}
          </div>
          <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
            {view.title}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
            {view.description}
          </p>
          <SurfaceProvenance view={view} />
        </div>
        <button className="w-fit rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground shadow-sm hover:opacity-90">
          {view.action} <span className="ml-1">+</span>
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {view.metrics.map((metric) => (
          <Card key={metric.label} className="p-4">
            <p className="text-xs text-muted-foreground">{metric.label}</p>
            <div className="mt-2 flex items-end justify-between gap-3">
              <p className="text-2xl font-semibold tracking-tight">
                {metric.value}
              </p>
              <span className="text-xs font-medium text-success">
                {metric.change}
              </span>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <Card className="min-w-0" padding={false}>
          <div className="border-b border-border/70 p-4">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="font-semibold">Resources</h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  {filtered.length} of {view.records.length} records shown
                </p>
              </div>
              <label className="relative">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search resources"
                  className="h-9 w-full rounded-lg border border-border bg-background pl-9 pr-3 text-sm outline-none placeholder:text-muted-foreground focus:ring-2 focus:ring-primary/30 md:w-60"
                />
              </label>
            </div>
            <div
              className="mt-4 flex flex-wrap gap-2"
              aria-label="Filter by status"
            >
              {statuses.map((item) => (
                <button
                  key={item}
                  onClick={() => setStatus(item)}
                  className={cn(
                    'rounded-full px-3 py-1 text-xs font-medium transition-colors',
                    status === item
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-muted-foreground hover:bg-accent hover:text-foreground',
                  )}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
          <div className="p-4">
            <DataTable<TableRecord>
              columns={[
                {
                  key: 'name',
                  label: 'Name',
                  render: (_value, row) => {
                    const logoUrl = logoMap[row.name]
                    return (
                      <div className="flex items-center gap-3">
                        {logoUrl && (
                          <img 
                            src={logoUrl} 
                            alt={row.name}
                            className="h-6 w-6 object-contain rounded"
                            loading="lazy"
                            crossOrigin="anonymous"
                          />
                        )}
                        <div>
                          <p className="font-medium">{row.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {row.id}
                          </p>
                        </div>
                      </div>
                    )
                  },
                },
                {
                  key: 'type',
                  label: 'Type',
                  render: (value) => (
                    <span className="text-muted-foreground">
                      {String(value)}
                    </span>
                  ),
                },
                {
                  key: 'owner',
                  label: 'Owner',
                },
                {
                  key: 'status',
                  label: 'Status',
                  render: (_value, row) => <StatusPill status={row.status} />,
                },
                {
                  key: 'updated',
                  label: 'Updated',
                  align: 'right',
                },
              ]}
              data={rows}
              onRowClick={setSelected}
            />
          </div>
        </Card>

        {selected ? (
          <DetailPanel
            record={selected}
            onRevoke={() => setRevokeTarget(selected)}
          />
        ) : (
          <Card className="flex min-h-[260px] items-center justify-center text-center">
            <p className="text-sm text-muted-foreground">
              Select a resource to inspect details.
            </p>
          </Card>
        )}
      </div>

      <ConfirmDialog
        record={revokeTarget}
        onClose={() => setRevokeTarget(null)}
        onConfirm={handleConfirm}
      />
    </div>
  )
}
