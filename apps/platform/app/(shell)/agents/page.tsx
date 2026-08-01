import Link from 'next/link'
import { ArrowRight, Inbox, Sparkles, Hammer } from 'lucide-react'
import { agents, activity } from '@/lib/data'

export const metadata = {
  title: 'Agents — IntegrateWise Platform',
}

const agentIcons = {
  triage: Inbox,
  twin: Sparkles,
  coworker: Hammer,
} as const

export default function AgentsPage() {
  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6 p-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Agents</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Three agents, one rule: AI proposes, human decides. Fortress Spine
          stays untouchable by external agents.
        </p>
      </div>

      <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
        <span>Triage</span>
        <ArrowRight className="size-3" />
        <span>Twin</span>
        <ArrowRight className="size-3" />
        <span>Co-worker</span>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        {agents.map((agent) => {
          const Icon = agentIcons[agent.id]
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
                      : agent.status === 'awaiting-approval'
                        ? 'bg-primary/10 text-primary'
                        : 'bg-muted text-muted-foreground'
                  }`}
                >
                  {agent.status === 'awaiting-approval'
                    ? 'needs review'
                    : agent.status}
                </span>
              </div>
              <h2 className="mt-3 text-base font-semibold">{agent.name}</h2>
              <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                {agent.role}
              </p>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
                {agent.description}
              </p>
              <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-xs">
                <span className="text-muted-foreground">
                  <span className="font-medium text-foreground tabular-nums">
                    {agent.tasksToday}
                  </span>{' '}
                  tasks today
                </span>
                {agent.approvalsPending > 0 ? (
                  <Link
                    href="/approvals"
                    className="text-primary hover:underline"
                  >
                    {agent.approvalsPending} pending
                  </Link>
                ) : (
                  <span className="text-muted-foreground">0 pending</span>
                )}
              </div>
            </div>
          )
        })}
      </div>

      <section className="rounded-lg border border-border bg-card">
        <div className="border-b border-border px-4 py-3">
          <h2 className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
            Agent activity stream
          </h2>
        </div>
        <ul className="divide-y divide-border">
          {activity.map((item) => (
            <li key={item.id} className="flex items-center gap-3 px-4 py-2.5">
              <span className="w-20 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                {item.agent}
              </span>
              <span
                className={`size-1.5 shrink-0 rounded-full ${
                  item.kind === 'proposed'
                    ? 'bg-primary'
                    : item.kind === 'executed'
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
