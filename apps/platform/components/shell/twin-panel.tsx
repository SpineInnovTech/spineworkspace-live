'use client'

import { Sparkles, ArrowUpRight } from 'lucide-react'
import { activity } from '@/lib/data'

const contextItems = [
  {
    step: '01 — Collect',
    title: 'Watching your current view',
    body: 'Twin gathers context on every click via AI Search — pages, records, and signals related to what you are doing.',
  },
  {
    step: '02 — Correlate',
    title: 'Cross-tool connections',
    body: 'Links this workspace page to 4 Jira issues, 2 Slack threads, and 1 Salesforce opportunity.',
  },
  {
    step: '03 — Propose',
    title: 'Human always approves',
    body: 'Anything actionable becomes a proposal in the approval queue. Nothing runs without your sign-off.',
  },
]

export function TwinPanel() {
  return (
    <aside
      className="hidden w-72 shrink-0 flex-col overflow-y-auto border-l border-border bg-card xl:flex"
      aria-label="Twin context panel"
    >
      <div className="flex h-14 shrink-0 items-center gap-2 border-b border-border px-4">
        <Sparkles className="size-3.5 text-primary" />
        <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
          Twin context
        </span>
      </div>

      <div className="flex flex-col gap-2 p-3">
        {contextItems.map((item) => (
          <div
            key={item.step}
            className="rounded-md border border-border bg-background p-3"
          >
            <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              {item.step}
            </span>
            <p className="mt-1 text-sm font-medium">{item.title}</p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              {item.body}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-2 px-4">
        <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
          Live activity
        </span>
      </div>
      <div className="flex flex-col gap-px p-3 pt-2">
        {activity.slice(0, 6).map((item) => (
          <div
            key={item.id}
            className="group flex items-start gap-2 rounded-md px-2 py-2 transition-colors hover:bg-accent/60"
          >
            <span
              className={`mt-1.5 size-1.5 shrink-0 rounded-full ${
                item.kind === 'proposed'
                  ? 'bg-primary'
                  : item.kind === 'executed'
                    ? 'bg-success'
                    : 'bg-muted-foreground'
              }`}
              aria-hidden
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs text-foreground">{item.action}</p>
              <p className="font-mono text-[10px] text-muted-foreground">
                {item.target} · {item.time} ago
              </p>
            </div>
            <ArrowUpRight className="mt-0.5 size-3 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
          </div>
        ))}
      </div>
    </aside>
  )
}
