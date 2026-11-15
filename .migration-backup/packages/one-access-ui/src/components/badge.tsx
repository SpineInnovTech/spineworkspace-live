import type { ReactNode } from "react";
import type { GrantStatus, HealthStatus, LifecycleStatus, MatrixCellState } from "../context/types";

function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

const base =
  "inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium leading-5";

const tone: Record<string, string> = {
  success:
    "border-[color:var(--oa-success)]/40 bg-[color:var(--oa-success)]/10 text-[color:var(--oa-success)]",
  warning:
    "border-[color:var(--oa-warning)]/40 bg-[color:var(--oa-warning)]/10 text-[color:var(--oa-warning)]",
  destructive:
    "border-[color:var(--oa-destructive)]/40 bg-[color:var(--oa-destructive)]/10 text-[color:var(--oa-destructive)]",
  danger:
    "border-[color:var(--oa-destructive)]/40 bg-[color:var(--oa-destructive)]/10 text-[color:var(--oa-destructive)]",
  info: "border-[color:var(--oa-info)]/40 bg-[color:var(--oa-info)]/10 text-[color:var(--oa-info)]",
  neutral: "border-border bg-muted text-muted-foreground",
  primary: "border-primary/40 bg-primary/10 text-primary",
  forest: "border-primary/40 bg-primary/10 text-primary",
};

export type BadgeTone = keyof typeof tone;

export function Badge({
  children,
  variant,
  tone: toneProp,
  className,
}: {
  children: ReactNode;
  variant?: BadgeTone;
  tone?: BadgeTone;
  className?: string;
}) {
  const resolved = variant ?? toneProp ?? "neutral";
  return <span className={cx(base, tone[resolved], className)}>{children}</span>;
}

const statusMap: Record<string, { label?: string; variant: BadgeTone }> = {
  healthy: { variant: "success" },
  active: { variant: "success" },
  connected: { variant: "success" },
  published: { variant: "success" },
  approved: { variant: "primary" },
  degraded: { variant: "warning" },
  expired: { variant: "warning" },
  restricted: { variant: "warning" },
  draft: { variant: "neutral" },
  "in-review": { variant: "info" },
  "pending-approval": { variant: "info" },
  "configuration-required": { variant: "info" },
  available: { variant: "neutral" },
  installed: { variant: "success" },
  revoked: { variant: "danger" },
  denied: { variant: "danger" },
  rejected: { variant: "danger" },
  suspended: { variant: "danger" },
  deprecated: { variant: "warning" },
  unknown: { variant: "neutral" },
};

export function StatusBadge({ status }: { status: string }) {
  const s = statusMap[status] ?? { variant: "neutral" as BadgeTone };
  const label = s.label ?? status.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  return <Badge variant={s.variant}>{label}</Badge>;
}

const healthMap: Record<HealthStatus, { label: string; variant: keyof typeof tone }> = {
  healthy: { label: "Healthy", variant: "success" },
  degraded: { label: "Degraded", variant: "warning" },
  expired: { label: "Expired", variant: "destructive" },
  suspended: { label: "Suspended", variant: "destructive" },
  "configuration-required": { label: "Config required", variant: "info" },
  unknown: { label: "Unknown", variant: "neutral" },
};

export function HealthBadge({ status }: { status: HealthStatus }) {
  const s = healthMap[status];
  return <Badge variant={s.variant}>{s.label}</Badge>;
}

const lifecycleMap: Record<LifecycleStatus, { label: string; variant: keyof typeof tone }> = {
  available: { label: "Available", variant: "neutral" },
  connected: { label: "Connected", variant: "success" },
  installed: { label: "Installed", variant: "success" },
  draft: { label: "Draft", variant: "neutral" },
  "in-review": { label: "In review", variant: "info" },
  approved: { label: "Approved", variant: "primary" },
  published: { label: "Published", variant: "success" },
  deprecated: { label: "Deprecated", variant: "warning" },
  rejected: { label: "Rejected", variant: "destructive" },
};

export function LifecycleBadge({ status }: { status: LifecycleStatus }) {
  const s = lifecycleMap[status];
  return <Badge variant={s.variant}>{s.label}</Badge>;
}

const grantMap: Record<GrantStatus, { label: string; variant: keyof typeof tone }> = {
  active: { label: "Active", variant: "success" },
  "pending-approval": { label: "Pending approval", variant: "info" },
  denied: { label: "Denied", variant: "destructive" },
  revoked: { label: "Revoked", variant: "destructive" },
  expired: { label: "Expired", variant: "warning" },
  restricted: { label: "Restricted", variant: "warning" },
};

export function GrantBadge({ status }: { status: GrantStatus }) {
  const s = grantMap[status];
  return <Badge variant={s.variant}>{s.label}</Badge>;
}

const matrixMap: Record<MatrixCellState, { label: string; variant: keyof typeof tone }> = {
  available: { label: "Available", variant: "neutral" },
  connected: { label: "Connected", variant: "success" },
  "missing-auth": { label: "Missing auth", variant: "warning" },
  "approval-required": { label: "Approval", variant: "info" },
  denied: { label: "Denied", variant: "destructive" },
  degraded: { label: "Degraded", variant: "warning" },
  "not-installed": { label: "Not installed", variant: "neutral" },
  "unsupported-host": { label: "Unsupported", variant: "neutral" },
  "configuration-required": { label: "Config", variant: "info" },
  shared: { label: "Shared", variant: "primary" },
  expired: { label: "Expired", variant: "warning" },
  revoked: { label: "Revoked", variant: "destructive" },
  restricted: { label: "Restricted", variant: "warning" },
};

export function MatrixStateBadge({ state }: { state: MatrixCellState }) {
  const s = matrixMap[state];
  return <Badge variant={s.variant}>{s.label}</Badge>;
}
