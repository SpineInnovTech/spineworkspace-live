'use client'

/**
 * HomeView — the default Work view for any authenticated projection.
 *
 * Follows the information hierarchy from the design spec:
 * Business priority → target and current state → what needs attention
 * → accountable Work → prepared next step → evidence and outcome.
 *
 * Design: Option 1 (light Founder overview) as visual foundation,
 * Option 3's business-context hierarchy in the main canvas,
 * Option 2's queue/detail interaction when opening Work.
 *
 * This view is projection-aware: it reads the authorized projection
 * context and renders the appropriate Business Context, Work items,
 * and Twin contributions for the current role and domain.
 */

import { useState } from 'react'
import Link from 'next/link'
import {
  ArrowRight,
  Target,
  FileText,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ExternalLink,
  ChevronRight,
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

/* ─── Main component ────────────────────────────────────────────── */

export function HomeView() {
  const [selectedWork, setSelectedWork] = useState<WorkItem | null>(null)

  // TODO: Replace with real projection data from authorized payload
  // These are labeled sample data for design verification
  const goal: BusinessGoal = {
    id: 'GL-001',
    title: 'Launch the customer pilot',
    description: 'A clear access decision unlocks the team\'s first working session.',
    owner: 'Nirmal',
    updatedAt: '09:05 · 26 Sep 2026',
    whatChanged: 'The pilot team is ready. The access plan is prepared. Pending review to move forward.',
  }

  const needsDecision: WorkItem[] = [
    {
      id: 'WK-024',
      title: 'Prepare the first customer pilot',
      owner: 'Nirmal',
      status: 'needs_review',
      dueDate: '28 Sep 2026',
      goalTitle: 'Launch the customer pilot',
      description: 'Review pilot access plan. The pilot team needs role-based access to the authorized workspace.',
    },
  ]

  const activeWork: WorkItem[] = [
    { id: 'WK-018', title: 'Resolve onboarding blocker', owner: 'Arya', status: 'in_progress', dueDate: '28 Sep 2026' },
    { id: 'WK-025', title: 'Prepare renewal review', owner: 'Nirmal', status: 'not_started', dueDate: '2 Oct 2026' },
    { id: 'WK-026', title: 'Confirm pilot success criteria', owner: 'Sam', status: 'in_progress', dueDate: '30 Sep 2026' },
  ]

  const evidence: EvidenceItem[] = [
    { id: 'EV-001', title: 'Pilot brief', source: 'Google Docs', updatedAt: '09:05', description: 'Customer scope, success criteria, and initial team list.' },
    { id: 'EV-002', title: 'Access review', source: 'IntegrateWise', updatedAt: '08:52', description: 'Proposed permissions for the pilot team.' },
    { id: 'EV-003', title: 'Twin prepared a pilot access plan', source: 'SpineWorkspace', updatedAt: '08:51', description: 'Draft automated work product ready for review.' },
  ]

  const twinProposal: TwinProposal = {
    id: 'TW-001',
    title: 'Pilot access plan',
    status: 'not_executed',
    description: 'Prepared for your review',
    steps: [
      'Invite the pilot team',
      'Apply the reviewed permissions',
      'Verify access after approval',
    ],
    expectedOutcome: 'The pilot team can enter the authorized workspace.',
    updatedAt: '09:05 · 26 Sep 2026',
    workId: 'WK-024',
  }

  const metrics = [
    { label: 'Pilot readiness', value: '4 open work', tone: 'default' as const },
    { label: 'Renewal decisions', value: '2 pending', tone: 'warning' as const },
    { label: 'Onboarding time', value: '14 min', detail: 'Target: 10 min', tone: 'success' as const },
  ]

  return (
    <div className="flex flex-col lg:flex-row gap-6 w-full">
      {/* ─── Main canvas ──────────────────────────────────────── */}
      <div className="flex-1 min-w-0 space-y-8">

        {/* Business Context: goal + what changed */}
        <section aria-label="Business context">
          <div className="space-y-1">
            <h1 className="text-[28px] font-semibold tracking-tight text-foreground">{goal.title}</h1>
            <p className="text-sm text-muted-foreground">{goal.description}</p>
            <p className="text-xs text-muted-foreground">{goal.owner} · {goal.updatedAt}</p>
          </div>
          {goal.whatChanged && (
            <div className="mt-4 rounded-lg border border-border bg-card p-4">
              <p className="text-xs text-muted-foreground mb-1">What changed</p>
              <p className="text-sm text-foreground">{goal.whatChanged}</p>
            </div>
          )}
        </section>

        {/* Priority metrics */}
        <section aria-label="Priority metrics">
          <div className="grid grid-cols-3 gap-3">
            {metrics.map((m) => (
              <MetricCard key={m.label} {...m} />
            ))}
          </div>
        </section>

        {/* Needs your decision */}
        {needsDecision.length > 0 && (
          <section aria-label="Needs your decision">
            <h2 className="text-sm font-medium text-muted-foreground mb-3">Needs your decision</h2>
            <div className="space-y-3">
              {needsDecision.map((work) => (
                <button
                  key={work.id}
                  onClick={() => setSelectedWork(work)}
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
          </section>
        )}

        {/* Active work */}
        <section aria-label="Active work">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-medium text-muted-foreground">Active work</h2>
            <Link href="/workspace/my-work" className="text-xs text-primary hover:underline">View all work</Link>
          </div>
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
                    onClick={() => setSelectedWork(work)}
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
        </section>

        {/* Recent activity and evidence */}
        <section aria-label="Recent activity">
          <h2 className="text-sm font-medium text-muted-foreground mb-3">Recent activity and evidence</h2>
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

            {/* Twin proposal for selected work */}
            {twinProposal.workId === selectedWork.id && (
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
                  <button className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90 transition-colors">
                    Review plan
                  </button>
                  <button className="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted/50 transition-colors">
                    View evidence
                  </button>
                </div>
              </div>
            )}

            {/* Evidence for selected work */}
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
