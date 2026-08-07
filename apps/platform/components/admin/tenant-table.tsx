"use client"

import { useMemo, useState } from "react"
import { Search } from "lucide-react"
import type { Tenant, TenantStatus } from "@/lib/admin-data"
import { Bar, Badge, StatusDot } from "@/components/admin/primitives"

const STATUS_FILTERS: { id: TenantStatus | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "active", label: "Active" },
  { id: "trialing", label: "Trialing" },
  { id: "past_due", label: "Past due" },
  { id: "suspended", label: "Suspended" },
]

const STATUS_BADGE: Record<TenantStatus, { tone: "success" | "warning" | "danger" | "neutral"; label: string }> = {
  active: { tone: "success", label: "Active" },
  trialing: { tone: "neutral", label: "Trialing" },
  past_due: { tone: "warning", label: "Past due" },
  suspended: { tone: "danger", label: "Suspended" },
}

const ACTIVATION_LABEL: Record<Tenant["activation"], string> = {
  ready: "Ready",
  in_progress: "Activating",
  blocked: "Blocked",
  not_started: "Not started",
}

function money(n: number) {
  return n === 0 ? "—" : `$${n.toLocaleString()}`
}

export function TenantTable({ tenants }: { tenants: Tenant[] }) {
  const [query, setQuery] = useState("")
  const [status, setStatus] = useState<TenantStatus | "all">("all")

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return tenants.filter((t) => {
      if (status !== "all" && t.status !== status) return false
      if (!q) return true
      return (
        t.name.toLowerCase().includes(q) ||
        t.slug.toLowerCase().includes(q) ||
        t.region.toLowerCase().includes(q)
      )
    })
  }, [tenants, query, status])

  return (
    <div className="rounded-xl border border-border bg-card">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tenants, slug, region…"
            aria-label="Search tenants"
            className="h-9 w-full rounded-lg border border-border bg-secondary pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-[var(--primary)] focus:outline-none focus:ring-1 focus:ring-[var(--primary)]"
          />
        </div>
        <div className="flex flex-wrap items-center gap-1">
          {STATUS_FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setStatus(f.id)}
              aria-pressed={status === f.id}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                status === f.id
                  ? "bg-[var(--primary)] text-[var(--primary-foreground)]"
                  : "border border-border bg-secondary text-muted-foreground hover:text-foreground"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[860px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-border text-left text-[11px] uppercase tracking-wide text-muted-foreground">
              <th className="px-5 py-2.5 font-medium">Tenant</th>
              <th className="px-3 py-2.5 font-medium">Plan</th>
              <th className="px-3 py-2.5 font-medium">Status</th>
              <th className="px-3 py-2.5 font-medium">Activation</th>
              <th className="px-3 py-2.5 font-medium">Seats</th>
              <th className="px-3 py-2.5 font-medium">Agents</th>
              <th className="px-3 py-2.5 font-medium">Quota</th>
              <th className="px-3 py-2.5 text-right font-medium">MRR</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((t) => {
              const badge = STATUS_BADGE[t.status]
              return (
                <tr
                  key={t.id}
                  className="border-b border-border/60 transition-colors last:border-0 hover:bg-secondary/50"
                >
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2.5">
                      <StatusDot health={t.spineHealth} />
                      <div>
                        <p className="font-medium text-foreground">{t.name}</p>
                        <p className="font-mono text-[11px] text-muted-foreground">
                          {t.region}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3 text-muted-foreground">{t.plan}</td>
                  <td className="px-3 py-3">
                    <Badge tone={badge.tone}>{badge.label}</Badge>
                  </td>
                  <td className="px-3 py-3 text-muted-foreground">
                    {ACTIVATION_LABEL[t.activation]}
                  </td>
                  <td className="px-3 py-3 text-foreground">{t.seats}</td>
                  <td className="px-3 py-3 text-foreground">{t.agents}</td>
                  <td className="px-3 py-3">
                    <div className="w-24">
                      <Bar value={t.usagePct} tone={t.usagePct > 85 ? "danger" : "primary"} />
                      <span className="mt-1 block text-[11px] text-muted-foreground">
                        {t.usagePct}%
                      </span>
                    </div>
                  </td>
                  <td className="px-3 py-3 text-right font-medium text-foreground">
                    {money(t.mrr)}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>

        {filtered.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-muted-foreground">
            No tenants match your filters.
          </p>
        ) : null}
      </div>
    </div>
  )
}
