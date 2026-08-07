import type { ReactNode } from "react"
import { ArrowDownRight, ArrowUpRight, Minus, type LucideIcon } from "lucide-react"
import type { Health, Trend } from "@/lib/admin-data"

/* Card ---------------------------------------------------------------------- */

export function Card({
  children,
  className = "",
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <div
      className={`rounded-xl border border-border bg-card ${className}`}
    >
      {children}
    </div>
  )
}

export function CardHeader({
  title,
  sub,
  action,
}: {
  title: string
  sub?: string
  action?: ReactNode
}) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-4">
      <div>
        <h2 className="text-sm font-semibold text-foreground">{title}</h2>
        {sub ? <p className="mt-0.5 text-xs text-muted-foreground">{sub}</p> : null}
      </div>
      {action}
    </div>
  )
}

/* Metric card --------------------------------------------------------------- */

export function MetricCard({
  label,
  value,
  sub,
  icon: Icon,
}: {
  label: string
  value: string
  sub: string
  icon: LucideIcon
}) {
  return (
    <Card className="flex items-start justify-between gap-4 p-4">
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="mt-2 text-2xl font-semibold tracking-tight text-foreground">{value}</p>
        <p className="mt-1 truncate text-[11px] text-muted-foreground">{sub}</p>
      </div>
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-secondary text-primary">
        <Icon className="h-4 w-4" aria-hidden />
      </div>
    </Card>
  )
}

/* Status dot ---------------------------------------------------------------- */

const HEALTH_TONE: Record<Health, string> = {
  healthy: "bg-[var(--success)]",
  degraded: "bg-[var(--primary)]",
  down: "bg-[var(--destructive)]",
}

export function StatusDot({ health }: { health: Health }) {
  return (
    <span className="relative flex h-2 w-2">
      {health !== "down" ? (
        <span
          className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-60 ${HEALTH_TONE[health]}`}
        />
      ) : null}
      <span className={`relative inline-flex h-2 w-2 rounded-full ${HEALTH_TONE[health]}`} />
    </span>
  )
}

/* Badge --------------------------------------------------------------------- */

type Tone = "neutral" | "success" | "warning" | "danger" | "info"

const BADGE_TONE: Record<Tone, string> = {
  neutral: "border-border bg-secondary text-muted-foreground",
  success: "border-[var(--success)]/30 bg-[var(--success)]/10 text-[var(--success)]",
  warning: "border-[var(--primary)]/30 bg-[var(--primary)]/10 text-[var(--primary)]",
  danger: "border-[var(--destructive)]/30 bg-[var(--destructive)]/10 text-[var(--destructive)]",
  info: "border-border bg-accent text-foreground",
}

export function Badge({
  children,
  tone = "neutral",
}: {
  children: ReactNode
  tone?: Tone
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium ${BADGE_TONE[tone]}`}
    >
      {children}
    </span>
  )
}

/* Trend --------------------------------------------------------------------- */

export function TrendPill({ trend, delta }: { trend: Trend; delta: string }) {
  const Icon = trend === "up" ? ArrowUpRight : trend === "down" ? ArrowDownRight : Minus
  const tone =
    trend === "up"
      ? "text-[var(--success)]"
      : trend === "down"
        ? "text-[var(--destructive)]"
        : "text-muted-foreground"
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-medium ${tone}`}>
      <Icon className="h-3 w-3" aria-hidden />
      {delta}
    </span>
  )
}

/* Progress bar -------------------------------------------------------------- */

export function Bar({
  value,
  tone = "primary",
}: {
  value: number
  tone?: "primary" | "success" | "danger"
}) {
  const color =
    tone === "success"
      ? "var(--success)"
      : tone === "danger"
        ? "var(--destructive)"
        : "var(--primary)"
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
      <div
        className="h-full rounded-full transition-all"
        style={{ width: `${Math.min(100, Math.max(0, value))}%`, backgroundColor: color }}
      />
    </div>
  )
}
