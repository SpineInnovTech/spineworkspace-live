'use client'

import { Sparkles, ArrowUpRight, Database, HelpCircle, UserCheck, Zap } from 'lucide-react'
import { activeContext, fourButtons, type OodaAction } from '@/lib/data'

const phaseIcons: Record<OodaAction['phase'], typeof Sparkles> = {
  Observe: Database,
  Orient: HelpCircle,
  Decide: UserCheck,
  Act: Zap,
}

const approvalColors: Record<OodaAction['approval'], string> = {
  none: 'bg-success/10 text-success',
  policy: 'bg-primary/10 text-primary',
  human: 'bg-destructive/10 text-destructive',
}

const freshnessColors = {
  live: 'bg-success',
  fresh: 'bg-primary',
  stale: 'bg-muted-foreground',
}

export function TwinPanel() {
  const ctx = activeContext

  return (
    <aside
      className="hidden w-72 shrink-0 flex-col overflow-y-auto border-l border-border bg-card xl:flex"
      aria-label="Active Context panel"
    >
      {/* Header */}
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-border px-4">
        <div className="flex items-center gap-2">
          <Sparkles className="size-3.5 text-primary" />
          <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            Active Context
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <span
            className={`size-1.5 rounded-full ${freshnessColors[ctx.freshness]}`}
            aria-hidden
          />
          <span className="font-mono text-[10px] text-muted-foreground">{ctx.freshness}</span>
        </div>
      </div>

      {/* Entity header */}
      <div className="border-b border-border px-4 py-3">
        <p className="text-sm font-semibold text-foreground text-balance">{ctx.entityLabel}</p>
        <div className="mt-1 flex items-center gap-2">
          <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
            {ctx.entityType}
          </span>
          <span className="text-muted-foreground/40">·</span>
          <span
            className={`rounded-full px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider ${
              ctx.oodaPhase === 'Act'
                ? 'bg-destructive/10 text-destructive'
                : ctx.oodaPhase === 'Decide'
                  ? 'bg-primary/10 text-primary'
                  : 'bg-success/10 text-success'
            }`}
          >
            {ctx.oodaPhase}
          </span>
        </div>
      </div>

      {/* Twin signal — silent by default, only shown when present */}
      {ctx.twinSignal && (
        <div className="border-b border-border px-4 py-3">
          <div className="flex items-start gap-2 rounded-md border border-primary/20 bg-primary/5 p-2.5">
            <Sparkles className="mt-0.5 size-3.5 shrink-0 text-primary" />
            <p className="text-xs leading-relaxed text-foreground">{ctx.twinSignal}</p>
          </div>
        </div>
      )}

      {/* Four Buttons — OODA controls */}
      <div className="border-b border-border px-4 py-3">
        <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
          Controls
        </span>
        <div className="mt-2 flex flex-col gap-1.5">
          {fourButtons.map((btn) => {
            const Icon = phaseIcons[btn.phase]
            return (
              <button
                key={btn.phase}
                type="button"
                className="group flex items-center gap-2.5 rounded-md border border-border bg-background px-2.5 py-2 text-left transition-colors hover:border-primary/40 hover:bg-accent"
              >
                <Icon className="size-3.5 shrink-0 text-muted-foreground group-hover:text-primary" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-foreground">{btn.label}</p>
                  <p className="font-mono text-[10px] text-muted-foreground">{btn.meaning}</p>
                </div>
                <span
                  className={`shrink-0 rounded-full px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider ${approvalColors[btn.approval]}`}
                >
                  {btn.approval}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Relationships */}
      <div className="border-b border-border px-4 py-3">
        <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
          Related
        </span>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {ctx.relationships.map((rel) => (
            <span
              key={rel.label}
              className="rounded-full border border-border bg-background px-2 py-0.5 text-xs text-foreground"
            >
              {rel.label}
              <span className="ml-1 text-muted-foreground">·&thinsp;{rel.type}</span>
            </span>
          ))}
        </div>
      </div>

      {/* Evidence */}
      <div className="border-b border-border px-4 py-3">
        <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
          Evidence
        </span>
        <ul className="mt-2 flex flex-col gap-1">
          {ctx.evidence.map((ev) => (
            <li key={ev.id} className="flex items-center gap-2">
              <span
                className={`size-1.5 shrink-0 rounded-full ${freshnessColors[ev.freshness]}`}
                aria-hidden
              />
              <span className="min-w-0 flex-1 truncate text-xs text-foreground">{ev.label}</span>
              <span className="font-mono text-[10px] text-muted-foreground">{ev.source}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Timeline */}
      <div className="px-4 py-3">
        <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
          Timeline
        </span>
        <ul className="mt-2 flex flex-col gap-1.5">
          {ctx.timeline.map((tl, i) => (
            <li key={i} className="flex items-start gap-2">
              <span className="mt-1 font-mono text-[10px] tabular-nums text-muted-foreground">
                {tl.at}
              </span>
              <span className="text-xs leading-relaxed text-foreground">{tl.event}</span>
              <ArrowUpRight className="mt-0.5 size-3 shrink-0 text-muted-foreground/40" />
            </li>
          ))}
        </ul>
      </div>
    </aside>
  )
}
