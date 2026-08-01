import { Sparkles, ArrowRight, Inbox, Hammer, Database, HelpCircle, UserCheck, Zap } from 'lucide-react'
import Link from 'next/link'
import { activity, fourButtons } from '@/lib/data'

export const metadata = {
  title: 'Agents — IntegrateWise Platform',
}

const agentDefs = [
  {
    id: 'triage',
    name: 'Triage Agent',
    role: 'Signal Classifier',
    description:
      'Observes all incoming signals — webhooks, events, messages — and classifies them against the canonical entity schema. Proposes promotions to the Operational Spine.',
    icon: Inbox,
    status: 'active' as const,
  },
  {
    id: 'twin',
    name: 'Silent Twin',
    role: 'Cognitive Partner',
    description:
      'Context-bound to the focused entity or view. Silent by default. Assembles Active Context from material clicks, proposes when explicitly asked or when a material signal qualifies.',
    icon: Sparkles,
    status: 'active' as const,
  },
  {
    id: 'coworker',
    name: 'Co-worker Agent',
    role: 'Governed Executor',
    description:
      'Executes multi-step tasks once a human approval token is minted. Writes back to canonical Spine only through governed writers. Never executes without explicit authority.',
    icon: Hammer,
    status: 'awaiting-approval' as const,
  },
]

const oodaIcons = {
  Observe: Database,
  Orient: HelpCircle,
  Decide: UserCheck,
  Act: Zap,
}

export default function AgentsPage() {
  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6 p-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Agents</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Three agents, one rule: AI proposes, human decides. Fortress Spine stays untouchable by
          external agents.
        </p>
      </div>

      {/* Pipeline label */}
      <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
        <span>Triage</span>
        <ArrowRight className="size-3" />
        <span>Twin</span>
        <ArrowRight className="size-3" />
        <span>Co-worker</span>
      </div>

      {/* Agent cards */}
      <div className="grid gap-3 md:grid-cols-3">
        {agentDefs.map((agent) => {
          const Icon = agent.icon
          return (
            <div
              key={agent.id}
              className="flex flex-col rounded-lg border border-border bg-card p-4"
            >
              <div className="flex items-center justify-between">
                <div className="flex size-8 items-center justify-center rounded-md bg-secondary">
                  <Icon className="size-4 text-primary" />
                </div>
                <span
                  className={`rounded-full px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider ${
                    agent.status === 'active'
                      ? 'bg-success/10 text-success'
                      : 'bg-primary/10 text-primary'
                  }`}
                >
                  {agent.status === 'awaiting-approval' ? 'needs review' : agent.status}
                </span>
              </div>
              <h2 className="mt-3 text-base font-semibold">{agent.name}</h2>
              <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                {agent.role}
              </p>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
                {agent.description}
              </p>
              {agent.id === 'twin' && (
                <div className="mt-4 grid grid-cols-2 gap-1.5 border-t border-border pt-3">
                  {fourButtons.map((btn) => {
                    const OodaIcon = oodaIcons[btn.phase]
                    return (
                      <div
                        key={btn.phase}
                        className="flex items-center gap-1.5 rounded px-1.5 py-1 text-xs text-muted-foreground"
                      >
                        <OodaIcon className="size-3 shrink-0 text-primary/60" />
                        {btn.label}
                      </div>
                    )
                  })}
                </div>
              )}
              {agent.status === 'awaiting-approval' && (
                <Link
                  href="/governance"
                  className="mt-4 border-t border-border pt-3 text-xs text-primary hover:underline"
                >
                  Review in Governance →
                </Link>
              )}
            </div>
          )
        })}
      </div>

      {/* Activity stream */}
      <section className="rounded-lg border border-border bg-card">
        <div className="border-b border-border px-4 py-3">
          <h2 className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
            Agent activity stream
          </h2>
        </div>
        <ul className="divide-y divide-border">
          {activity.map((item) => (
            <li key={item.id} className="flex items-center gap-3 px-4 py-2.5">
              <span
                className={`size-1.5 shrink-0 rounded-full ${
                  item.kind === 'proposed'
                    ? 'bg-primary'
                    : item.kind === 'approved'
                      ? 'bg-success'
                      : 'bg-muted-foreground'
                }`}
                aria-hidden
              />
              <p className="min-w-0 flex-1 truncate text-sm">{item.action}</p>
              <span className="font-mono text-[11px] text-muted-foreground">
                {item.target} · {item.time}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
