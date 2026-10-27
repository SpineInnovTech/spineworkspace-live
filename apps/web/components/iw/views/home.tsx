'use client'

/**
 * HomeView — the default Work view for any authenticated projection.
 *
 * Follows the information hierarchy from the design spec:
 * Business priority → target and current state → what needs attention
 * → accountable Work → prepared next step → evidence and outcome.
 *
 * Data: consumes the authorized Business Context projection
 * (/api/spine/business-context → Spine goals/KPIs/signals/work/evidence)
 * and lazy Twin proposals (/api/twin/propose per selected Work).
 * When nothing has been reported the view renders honest empty states —
 * it never fabricates goals, metrics, work, or evidence.
 */

import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  Target,
  FileText,
  ChevronRight,
  Loader2,
} from 'lucide-react'
import { cn } from '@/lib/utils'

/* ─── Types ─────────────────────────────────────────────────────── */

interface WorkItem {
  id: string
  title: string
  owner: string
  status: 'needs_review' | 'in_progress' | 'not_started' | 'blocked'
  dueDate: string
  goalTitle?: string
  description?: string
}

interface BusinessGoal {
  id: string
  title: string
  description: string
  owner: string
  updatedAt: string
  whatChanged?: string
}

interface EvidenceItem {
  id: string
  title: string
  source: string
  updatedAt: string
  description?: string
  href?: string
}

interface TwinProposal {
  id: string
  title: string
  status: 'prepared' | 'awaiting_approval' | 'executed' | 'verified' | 'not_executed'
  description: string
  steps: string[]
  expectedOutcome: string
  updatedAt: string
  workId: string
  prepareBody?: Record<string, unknown>
}

interface SpineItem {
  id: string
  name?: string
  status?: string
  data?: Record<string, unknown>
  updated_at?: string
}

interface BusinessContextResponse {
  businessContext?: {
    goals?: SpineItem[]
    kpis?: SpineItem[]
    signals?: SpineItem[]
    work?: SpineItem[]
    evidence?: SpineItem[]
  }
  source?: string
}

/* ─── Mapping helpers ───────────────────────────────────────────── */

function text(v: unknown): string | undefined {
  return typeof v === 'string' && v.trim() ? v.trim() : undefined
}

function fmtWhen(iso?: string): string {
  if (!iso) return '—'
  const d = new Date(iso)
  return Number.isNaN(d.getTime())
    ? '—'
    : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function mapWorkStatus(status?: string): WorkItem['status'] {
  switch ((status || '').toLowerCase()) {
    case 'needs_review':
    case 'pending_review':
    case 'review':
      return 'needs_review'
    case 'active':
    case 'in_progress':
    case 'running':
      return 'in_progress'
    case 'blocked':
    case 'failed':
      return 'blocked'
    default:
      return 'not_started'
  }
}

function isClosed(status?: string): boolean {
  return ['done', 'closed', 'completed', 'verified', 'cancelled'].includes(
    (status || '').toLowerCase()
  )
}

function toWorkItem(item: SpineItem): WorkItem {
  const d = item.data ?? {}
  return {
    id: item.id,
    title: text(item.name) ?? 'Untitled work',
    owner: text(d.owner) ?? text(d.owner_name) ?? text(d.assignee) ?? '—',
    status: mapWorkStatus(item.status ?? text(d.status)),
    dueDate: fmtWhen(text(d.due_date) ?? text(d.dueDate) ?? text(d.due)),
    goalTitle: text(d.goal_title) ?? text(d.goal),
    description: text(d.description) ?? text(d.summary) ?? text(d.finding),
  }
}

function toEvidence(item: SpineItem): EvidenceItem {
  const d = item.data ?? {}
  return {
    id: item.id,
    title: text(item.name) ?? 'Evidence',
    source: text(d.source) ?? text(d.adapter) ?? text(d.provider) ?? 'Spine',
    updatedAt: fmtWhen(item.updated_at),
    description: text(d.description) ?? text(d.summary),
    href: text(d.href) ?? text(d.url),
  }
}

/* ─── Status badge ──────────────────────────────────────────────── */

const STATUS_STYLES: Record<string, string> = {
  needs_review: 'bg-amber-50 text-warning border-amber-200',
  in_progress: 'bg-blue-50 text-primary border-blue-200',
  not_started: 'bg-gray-50 text-gray-500 border-gray-200',
  blocked: 'bg-red-50 text-danger border-red-200',
  prepared: 'bg-blue-50 text-primary border-blue-200',
  awaiting_approval: 'bg-amber-50 text-warning border-amber-200',
  executed: 'bg-emerald-50 text-success border-emerald-200',
  verified: 'bg-emerald-50 text-success border-emerald-200',
  not_executed: 'bg-gray-50 text-gray-500 border-gray-200',
}

const STATUS_LABELS: Record<string, string> = {
  needs_review: 'Needs your review',
  in_progress: 'In progress',
  not_started: 'Not started',
  blocked: 'Blocked',
  prepared: 'Prepared',
  awaiting_approval: 'Awaiting approval',
  executed: 'Executed',
  verified: 'Verified',
  not_executed: 'Not executed',
}

function StatusBadge({ status }: { status: string }) {
  return (
    <span className={cn('inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium', STATUS_STYLES[status] ?? STATUS_STYLES.not_started)}>
      {STATUS_LABELS[status] ?? status}
    </span>
  )
}

/* ─── Metric card ───────────────────────────────────────────────── */

function MetricCard({ label, value, detail, tone = 'default' }: {
  label: string
  value: string | number
  detail?: string
  tone?: 'default' | 'warning' | 'success'
}) {
  const toneStyles = {
    default: 'text-foreground',
    warning: 'text-warning',
    success: 'text-success',
  }
  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className={cn('text-2xl font-bold mt-1 tabular-nums', toneStyles[tone])}>{value}</p>
      {detail && <p className="text-xs text-muted-foreground mt-1">{detail}</p>}
    </div>
  )
}

function EmptyLine({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-lg border border-dashed border-border px-4 py-3 text-sm text-muted-foreground">
      {children}
    </p>
  )
}

/* ─── Main component ────────────────────────────────────────────── */

export function HomeView() {
  const [selectedWork, setSelectedWork] = useState<WorkItem | null>(null)
  const [loading, setLoading] = useState(true)
  const [reported, setReported] = useState(false)

  const [goal, setGoal] = useState<BusinessGoal | null>(null)
  const [metrics, setMetrics] = useState<
    { label: string; value: string | number; detail?: string; tone?: 'default' | 'warning' | 'success' }[]
  >([])
  const [needsDecision, setNeedsDecision] = useState<WorkItem[]>([])
  const [activeWork, setActiveWork] = useState<WorkItem[]>([])
  const [evidence, setEvidence] = useState<EvidenceItem[]>([])

  const [twinProposal, setTwinProposal] = useState<TwinProposal | null>(null)
  const [proposalLoading, setProposalLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const res = await fetch('/api/spine/business-context', { cache: 'no-store' })
        const body = (await res.json().catch(() => null)) as BusinessContextResponse | null
        if (cancelled || !res.ok || !body?.businessContext) {
          if (!cancelled) setReported(false)
          return
        }
        const bc = body.businessContext
        const goals = bc.goals ?? []
        const kpis = bc.kpis ?? []
        const signals = bc.signals ?? []
        const work = bc.work ?? []
        const ev = bc.evidence ?? []

        setReported(body.source === 'spine')

        const g = goals[0]
        if (g) {
          const d = g.data ?? {}
          setGoal({
            id: g.id,
            title: text(g.name) ?? 'Business context',
            description: text(d.description) ?? text(d.objective) ?? '',
            owner: text(d.owner) ?? text(d.owner_name) ?? '—',
            updatedAt: fmtWhen(g.updated_at),
            whatChanged:
              text(d.what_changed) ?? text(d.summary) ?? text(d.latest_signal),
          })
        }

        setMetrics(
          kpis.slice(0, 3).map((k) => {
            const d = k.data ?? {}
            const value =
              text(d.current_value) ??
              text(d.value) ??
              (typeof d.current_value === 'number' ? String(d.current_value) : '—')
            const target = text(d.target) ?? (typeof d.target === 'number' ? String(d.target) : undefined)
            const s = (text(d.status) ?? k.status ?? '').toLowerCase()
            return {
              label: text(k.name) ?? 'KPI',
              value,
              detail: target ? `Target: ${target}` : undefined,
              tone: /off_track|at_risk|breach|overdue/.test(s)
                ? ('warning' as const)
                : /on_track|ahead|met/.test(s)
                  ? ('success' as const)
                  : ('default' as const),
            }
          })
        )

        const attention = [
          ...signals
            .filter((s) => !isClosed(s.status))
            .map((s) => {
              const d = s.data ?? {}
              const item = toWorkItem(s)
              return {
                ...item,
                status: 'needs_review' as const,
                description:
                  text(d.summary) ?? text(d.description) ?? text(d.signal_type) ?? item.description,
              }
            }),
          ...work
            .filter((w) => mapWorkStatus(w.status) === 'needs_review')
            .map(toWorkItem),
        ].slice(0, 5)
        setNeedsDecision(attention)

        setActiveWork(work.filter((w) => !isClosed(w.status)).map(toWorkItem).slice(0, 8))
        setEvidence(ev.slice(0, 6).map(toEvidence))
      } catch {
        if (!cancelled) setReported(false)
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  // Lazy Twin proposal for the selected work — POST /api/twin/propose is
  // Spine-derived; a null proposal is honest ("no executable proposal").
  const selectWork = async (work: WorkItem) => {
    setSelectedWork(work)
    setTwinProposal(null)
    setProposalLoading(true)
    try {
      const res = await fetch('/api/twin/propose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ work_id: work.id }),
      })
      const body = (await res.json().catch(() => null)) as {
        proposal?: Record<string, unknown> | null
      } | null
      const p = body?.proposal as
        | {
            proposal_id?: string
            intent?: string
            action?: { kind?: string; target?: string }
            capabilities?: string[]
            rationale?: string
            governance?: { approval?: string; note?: string }
            prepare_body?: Record<string, unknown>
          }
        | null
        | undefined
      if (p) {
        setTwinProposal({
          id: p.proposal_id,
          title: text(p.intent) ?? 'Prepared action',
          status: p.governance?.approval === 'requires_approval' ? 'awaiting_approval' : 'prepared',
          description: text(p.rationale) ?? 'Prepared for your review',
          steps: [
            `${p.action?.kind ?? 'action'} → ${p.action?.target ?? ''}`.trim(),
            ...(Array.isArray(p.capabilities) && p.capabilities.length
              ? [`Uses capabilities: ${p.capabilities.join(', ')}`]
              : []),
          ],
          expectedOutcome: text(p.governance?.note) ?? '',
          updatedAt: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          workId: work.id,
          prepareBody: p.prepare_body,
        })
      }
    } finally {
      setProposalLoading(false)
    }
  }

  const submitPrepare = async () => {
    if (!twinProposal?.prepareBody) return
    setSubmitting(true)
    try {
      await fetch('/api/handoff/prepare', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(twinProposal.prepareBody),
      })
      setTwinProposal((p) => (p ? { ...p, status: 'executed' } : p))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex flex-col lg:flex-row gap-6 w-full">
      {/* ─── Main canvas ──────────────────────────────────────── */}
      <div className="flex-1 min-w-0 space-y-8">

        {/* Business Context: goal + what changed */}
        <section aria-label="Business context">
          {loading ? (
            <div className="space-y-2">
              <div className="h-8 w-2/3 animate-pulse rounded bg-muted" />
              <div className="h-4 w-1/2 animate-pulse rounded bg-muted" />
            </div>
          ) : goal ? (
            <div className="space-y-1">
              <h1 className="text-[28px] font-semibold tracking-tight text-foreground">{goal.title}</h1>
              <p className="text-sm text-muted-foreground">{goal.description}</p>
              <p className="text-xs text-muted-foreground">{goal.owner} · {goal.updatedAt}</p>
            </div>
          ) : (
            <div className="space-y-1">
              <h1 className="text-[28px] font-semibold tracking-tight text-foreground">Home</h1>
              <p className="text-sm text-muted-foreground">
                {reported
                  ? 'No goal has been published to the Spine yet.'
                  : 'No business context has been reported for this workspace yet.'}
              </p>
            </div>
          )}
          {goal?.whatChanged && (
            <div className="mt-4 rounded-lg border border-border bg-card p-4">
              <p className="text-xs text-muted-foreground mb-1">What changed</p>
              <p className="text-sm text-foreground">{goal.whatChanged}</p>
            </div>
          )}
        </section>

        {/* Priority metrics */}
        <section aria-label="Priority metrics">
          {loading ? (
            <div className="grid grid-cols-3 gap-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-24 animate-pulse rounded-lg bg-muted" />
              ))}
            </div>
          ) : metrics.length > 0 ? (
            <div className="grid grid-cols-3 gap-3">
              {metrics.map((m) => (
                <MetricCard key={m.label} {...m} />
              ))}
            </div>
          ) : (
            <EmptyLine>No KPIs have been reported for this workspace.</EmptyLine>
          )}
        </section>

        {/* Needs your decision */}
        <section aria-label="Needs your decision">
          <h2 className="text-sm font-medium text-muted-foreground mb-3">Needs your decision</h2>
          {loading ? (
            <div className="h-20 animate-pulse rounded-lg bg-muted" />
          ) : needsDecision.length > 0 ? (
            <div className="space-y-3">
              {needsDecision.map((work) => (
                <button
                  key={work.id}
                  onClick={() => selectWork(work)}
                  className={cn(
                    'w-full text-left rounded-lg border p-4 transition-colors',
                    selectedWork?.id === work.id
                      ? 'border-primary bg-primary/5'
                      : 'border-border bg-card hover:border-primary/30'
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono text-muted-foreground">{work.id}</span>
                        <StatusBadge status={work.status} />
                      </div>
                      <h3 className="text-sm font-semibold text-foreground">{work.title}</h3>
                      {work.goalTitle && (
                        <p className="text-xs text-muted-foreground">Goal: {work.goalTitle}</p>
                      )}
                      {work.description && (
                        <p className="text-xs text-muted-foreground mt-1">{work.description}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-[11px] text-muted-foreground">{work.owner}</span>
                      <span className="text-[11px] text-muted-foreground">{work.dueDate}</span>
                      <ChevronRight className="w-4 h-4 text-muted-foreground" />
                    </div>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <EmptyLine>Nothing needs your decision right now.</EmptyLine>
          )}
        </section>

        {/* Active work */}
        <section aria-label="Active work">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-medium text-muted-foreground">Active work</h2>
            <Link href="/workspace/my-work" className="text-xs text-primary hover:underline">View all work</Link>
          </div>
          {loading ? (
            <div className="h-40 animate-pulse rounded-lg bg-muted" />
          ) : activeWork.length > 0 ? (
            <div className="rounded-lg border border-border overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-muted/30 text-muted-foreground text-xs">
                    <th className="text-left px-4 py-2.5 font-medium">Work</th>
                    <th className="text-left px-4 py-2.5 font-medium hidden md:table-cell">Owner</th>
                    <th className="text-left px-4 py-2.5 font-medium">Status</th>
                    <th className="text-left px-4 py-2.5 font-medium hidden md:table-cell">Due date</th>
                  </tr>
                </thead>
                <tbody>
                  {activeWork.map((work) => (
                    <tr
                      key={work.id}
                      className="border-t border-border hover:bg-muted/20 cursor-pointer transition-colors"
                      onClick={() => selectWork(work)}
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono text-muted-foreground">{work.id}</span>
                          <span className="font-medium text-foreground">{work.title}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground hidden md:table-cell">{work.owner}</td>
                      <td className="px-4 py-3"><StatusBadge status={work.status} /></td>
                      <td className="px-4 py-3 text-muted-foreground hidden md:table-cell tabular-nums">{work.dueDate}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyLine>No active work has been reported to the Spine.</EmptyLine>
          )}
        </section>

        {/* Recent activity and evidence */}
        <section aria-label="Recent activity">
          <h2 className="text-sm font-medium text-muted-foreground mb-3">Recent activity and evidence</h2>
          {loading ? (
            <div className="space-y-2">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-10 animate-pulse rounded bg-muted" />
              ))}
            </div>
          ) : evidence.length > 0 ? (
            <div className="space-y-2">
              {evidence.map((ev) => (
                <div key={ev.id} className="flex items-start gap-3 py-2 border-b border-border/50 last:border-0">
                  <div className="w-5 h-5 rounded bg-muted flex items-center justify-center shrink-0 mt-0.5">
                    <FileText className="w-3 h-3 text-muted-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-foreground">{ev.title}</span>
                      <span className="text-[11px] text-muted-foreground">· {ev.source}</span>
                      <span className="text-[11px] text-muted-foreground ml-auto shrink-0">{ev.updatedAt}</span>
                    </div>
                    {ev.description && (
                      <p className="text-xs text-muted-foreground mt-0.5">{ev.description}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyLine>No evidence has been recorded yet.</EmptyLine>
          )}
        </section>
      </div>

      {/* ─── Right context panel ──────────────────────────────── */}
      <aside className="w-full lg:w-80 shrink-0 space-y-6">
        {selectedWork ? (
          <>
            {/* Work detail */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-muted-foreground">{selectedWork.id}</span>
                <StatusBadge status={selectedWork.status} />
              </div>
              <h3 className="text-base font-semibold text-foreground">{selectedWork.title}</h3>
              <div className="space-y-1 text-xs text-muted-foreground">
                <p>Owner: {selectedWork.owner}</p>
                <p>Due: {selectedWork.dueDate}</p>
                {selectedWork.goalTitle && <p>Goal: {selectedWork.goalTitle}</p>}
              </div>
            </div>

            {/* Twin proposal for selected work — real /api/twin/propose */}
            {proposalLoading ? (
              <div className="rounded-lg border border-border p-4 flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="w-4 h-4 animate-spin" /> Twin is preparing a proposal…
              </div>
            ) : twinProposal && twinProposal.workId === selectedWork.id ? (
              <div className="rounded-lg border border-primary/20 bg-primary/5 p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <Target className="w-4 h-4 text-primary" />
                  <span className="text-sm font-semibold text-foreground">Twin prepared</span>
                  <StatusBadge status={twinProposal.status} />
                </div>
                <p className="text-xs text-muted-foreground">{twinProposal.description}</p>
                <ol className="space-y-1.5 text-sm text-foreground list-decimal list-inside">
                  {twinProposal.steps.map((step, i) => (
                    <li key={i}>{step}</li>
                  ))}
                </ol>
                <div className="pt-2 border-t border-primary/20">
                  <p className="text-xs text-muted-foreground mb-1">Expected outcome</p>
                  <p className="text-sm text-foreground">{twinProposal.expectedOutcome}</p>
                </div>
                <div className="flex items-center gap-2 pt-2">
                  {twinProposal.prepareBody && twinProposal.status !== 'executed' && (
                    <button
                      onClick={submitPrepare}
                      disabled={submitting}
                      className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-50"
                    >
                      {submitting ? 'Preparing…' : 'Approve & prepare'}
                    </button>
                  )}
                  {twinProposal.status === 'executed' && (
                    <span className="text-xs text-success">Submitted for governed execution</span>
                  )}
                </div>
              </div>
            ) : (
              <div className="rounded-lg border border-border p-4">
                <p className="text-xs text-muted-foreground">
                  No executable proposal is available for this work.
                </p>
              </div>
            )}

            {/* Evidence for selected work */}
            {evidence.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs text-muted-foreground">Evidence</p>
                {evidence.slice(0, 2).map((ev) => (
                  <div key={ev.id} className="flex items-center gap-2 text-xs">
                    <FileText className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                    <span className="text-foreground">{ev.title}</span>
                    <span className="text-muted-foreground ml-auto shrink-0">{ev.updatedAt}</span>
                  </div>
                ))}
              </div>
            )}
          </>
        ) : (
          <div className="rounded-lg border border-dashed border-border p-6 text-center">
            <p className="text-sm text-muted-foreground">Select a work item to see its context, evidence, and Twin contribution.</p>
          </div>
        )}
      </aside>
    </div>
  )
}
