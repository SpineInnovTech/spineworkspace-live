import Link from 'next/link'
import { ArrowUpRight, Bot, CheckSquare, Plug, FileText } from 'lucide-react'
import { agents, approvals, connectors, connectorTotal, activity } from '@/lib/data'

const stats = [
  {
    label: 'Agent tasks today',
    value: agents.reduce((sum, a) => sum + a.tasksToday, 0).toLocaleString(),
    icon: Bot,
    href: '/agents',
  },
  {
    label: 'Pending approvals',
    value: String(approvals.length),
    icon: CheckSquare,
    href: '/approvals',
  },
  {
    label: 'Connected tools',
    value: `${connectors.filter((c) => c.status === 'connected').length} / ${connectorTotal}`,
    icon: Plug,
    href: '/connectors',
  },
  {
    label: 'Workspace pages',
    value: '128',
    icon: FileText,
    href: '/workspace',
  },
]

export default function OverviewPage() {
  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6 p-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-balance">
          Overview
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          AI proposes, human decides. Here is what your agents are doing right
          now.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <Link
              key={stat.label}
              href={stat.href}
              className="group rounded-lg border border-border bg-card p-4 transition-colors hover:border-muted-foreground/40"
            >
              <div className="flex items-center justify-between">
                <Icon className="size-4 text-muted-foreground" />
                <ArrowUpRight className="size-3.5 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
              </div>
              <p className="mt-3 text-2xl font-semibold tabular-nums">
                {stat.value}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {stat.label}
              </p>
            </Link>
          )
        })}
      </div>

      <div className="grid gap-3 lg:grid-cols-5">
        <section className="rounded-lg border border-border bg-card lg:col-span-3">
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <h2 className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
              Awaiting your approval
            </h2>
            <Link
              href="/approvals"
              className="text-xs text-primary hover:underline"
            >
              View all
            </Link>
          </div>
          <ul className="divide-y divide-border">
            {approvals.slice(0, 4).map((apr) => (
              <li key={apr.id}>
                <Link
                  href="/approvals"
                  className="flex items-start gap-3 px-4 py-3 transition-colors hover:bg-accent/40"
                >
                  <span
                    className={`mt-1 size-1.5 shrink-0 rounded-full ${
                      apr.risk === 'high'
                        ? 'bg-destructive'
                        : apr.risk === 'medium'
                          ? 'bg-primary'
                          : 'bg-success'
                    }`}
                    aria-hidden
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm">{apr.title}</p>
                    <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                      {apr.target} · {apr.requestedAt}
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-lg border border-border bg-card lg:col-span-2">
          <div className="border-b border-border px-4 py-3">
            <h2 className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
              Agents
            </h2>
          </div>
          <ul className="divide-y divide-border">
            {agents.map((agent) => (
              <li key={agent.id} className="px-4 py-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium">{agent.name}</p>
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
                <p className="mt-1 text-xs text-muted-foreground">
                  {agent.role} · {agent.tasksToday} tasks today
                </p>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="rounded-lg border border-border bg-card">
        <div className="border-b border-border px-4 py-3">
          <h2 className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
            Recent activity
          </h2>
        </div>
        <ul className="divide-y divide-border">
          {activity.map((item) => (
            <li key={item.id} className="flex items-center gap-3 px-4 py-2.5">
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
                {item.target}
              </span>
              <span className="w-10 text-right font-mono text-[11px] text-muted-foreground">
                {item.time}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
