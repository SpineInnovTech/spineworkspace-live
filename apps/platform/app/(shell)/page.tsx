import Link from 'next/link'
import {
  Bell,
  ArrowUpRight,
  CheckCircle2,
  Radio,
  Briefcase,
  MessageSquare,
  Clock,
  User,
} from 'lucide-react'
import {
  discovery,
  homeAttention,
  myWork,
  activity,
  type AttentionItem,
  type WorkItem,
} from '@/lib/data'

const kindIcons: Record<AttentionItem['kind'], typeof Bell> = {
  approval: CheckCircle2,
  signal: Radio,
  work: Briefcase,
  message: MessageSquare,
}

const kindColors: Record<AttentionItem['kind'], string> = {
  approval: 'text-primary bg-primary/10',
  signal: 'text-success bg-success/10',
  work: 'text-foreground bg-accent',
  message: 'text-muted-foreground bg-secondary',
}

const statusColors: Record<WorkItem['status'], string> = {
  'in-progress': 'bg-primary/10 text-primary',
  blocked: 'bg-destructive/10 text-destructive',
  review: 'bg-success/10 text-success',
  done: 'bg-muted text-muted-foreground',
}

export default function HomePage() {
  const pendingApprovals = homeAttention.filter((a) => a.kind === 'approval').length
  const liveSignals = homeAttention.filter((a) => a.freshness === 'live').length

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6 p-6">
      {/* Page header */}
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-balance">
          Good morning, {discovery.identity.name}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {discovery.activation.state === 'ready'
            ? 'Spine is healthy — AI proposes, you decide.'
            : 'Activation in progress.'}
        </p>
      </div>

      {/* Summary row */}
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-border bg-card px-4 py-3">
          <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            Attention items
          </p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">{homeAttention.length}</p>
        </div>
        <div className="rounded-lg border border-primary/30 bg-primary/5 px-4 py-3">
          <p className="font-mono text-[10px] uppercase tracking-widest text-primary/70">
            Pending approvals
          </p>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-primary">
            {pendingApprovals}
          </p>
        </div>
        <div className="rounded-lg border border-border bg-card px-4 py-3">
          <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            Live signals
          </p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">{liveSignals}</p>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        {/* Attention feed — 3 col */}
        <section className="flex flex-col gap-0 overflow-hidden rounded-lg border border-border bg-card lg:col-span-3">
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <h2 className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
              Attention
            </h2>
            <span className="font-mono text-[10px] text-muted-foreground">
              {discovery.tenant.name}
            </span>
          </div>
          <ul className="divide-y divide-border">
            {homeAttention.map((item) => {
              const Icon = kindIcons[item.kind]
              return (
                <li key={item.id}>
                  <Link
                    href={item.kind === 'approval' ? '/governance' : '#'}
                    className="flex items-start gap-3 px-4 py-3 transition-colors hover:bg-accent/40"
                  >
                    <div
                      className={`mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-md ${kindColors[item.kind]}`}
                    >
                      <Icon className="size-3.5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm text-foreground">{item.title}</p>
                      <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                        {item.source} · {item.at}
                      </p>
                    </div>
                    <span
                      className={`mt-1 size-1.5 shrink-0 rounded-full ${
                        item.freshness === 'live'
                          ? 'bg-success'
                          : item.freshness === 'fresh'
                            ? 'bg-primary/60'
                            : 'bg-muted-foreground/40'
                      }`}
                      aria-hidden
                    />
                  </Link>
                </li>
              )
            })}
          </ul>
        </section>

        {/* My Work — 2 col */}
        <section className="flex flex-col gap-0 overflow-hidden rounded-lg border border-border bg-card lg:col-span-2">
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <h2 className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
              My Work
            </h2>
            <Link href="/my-work" className="text-xs text-primary hover:underline">
              View all
            </Link>
          </div>
          <ul className="divide-y divide-border">
            {myWork.map((item) => (
              <li key={item.id} className="px-4 py-3">
                <div className="flex items-start justify-between gap-2">
                  <p className="flex-1 text-sm leading-snug text-foreground">{item.title}</p>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider ${statusColors[item.status]}`}
                  >
                    {item.status}
                  </span>
                </div>
                <div className="mt-1 flex items-center gap-3 font-mono text-[10px] text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <User className="size-3" />
                    {item.owner}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="size-3" />
                    {item.due}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Activity stream */}
      <section className="rounded-lg border border-border bg-card">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <h2 className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
            Twin activity
          </h2>
          <span className="font-mono text-[10px] text-muted-foreground">silent by default</span>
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
              <p className="min-w-0 flex-1 truncate text-sm text-foreground">{item.action}</p>
              <span className="font-mono text-[11px] text-muted-foreground">{item.target}</span>
              <span className="w-8 text-right font-mono text-[11px] text-muted-foreground">
                {item.time}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
