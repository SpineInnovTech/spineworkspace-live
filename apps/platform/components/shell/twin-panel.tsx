'use client'

/**
 * Active Context panel.
 *
 * This file was `TwinPanel` — a permanent Twin destination in the shell, which
 * the Twin Law rules out: "Twin is a capability of the Workbench, not a panel."
 * A persistent Twin presence turns a capability into a second product.
 *
 * What this surface actually is, and what its own header and aria-label already
 * called it, is **Active Context**. Architecture §12.2 keeps the two apart:
 * "Active Context hydration is not Twin activation." Context is always present
 * because the user is always working on something. Twin is not, and appears
 * here only as `twinSignal` — rendered only when there is one, which is the
 * Silence Law holding.
 *
 * Twin is otherwise reached through the four canonical controls below, which is
 * the only sanctioned way in.
 *
 * `ActiveContextPanel` is the name. `TwinPanel` remains exported as a
 * deprecated alias so existing imports keep working; remove it once
 * `components/shell/app-shell.tsx` is updated.
 *
 * REMAINING DEFECT — `activeContext` and `fourButtons` come from `@/lib/data`,
 * which is a static fixture. Everything this panel renders is currently
 * fabricated: entity label, freshness, relationships, evidence sources and
 * timeline. That is stop-ship #11 and the Real-state law. The props below exist
 * so the shell can pass real projection data; the fixture defaults must be
 * deleted once it does. Do not ship this panel to a customer tenant as-is.
 */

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

export interface ActiveContextPanelProps {
  /**
   * Real Active Context from the projection. When omitted the panel falls back
   * to the static fixture — a development-only path that must not survive to a
   * customer tenant.
   */
  context?: typeof activeContext
}

export function ActiveContextPanel({ context }: ActiveContextPanelProps = {}) {
  const ctx = context ?? activeContext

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

      {/* Twin surfaces here only when it has something material to say.
          Silence Law: it prefers silence over low-value commentary, so the
          absence of this block is the normal state, not an empty one. */}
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

/**
 * @deprecated Renamed to `ActiveContextPanel`. This surface is Active Context,
 * not a Twin destination — Twin is a capability of the Workbench, not a panel.
 * Update `components/shell/app-shell.tsx` and remove this alias.
 */
export const TwinPanel = ActiveContextPanel
