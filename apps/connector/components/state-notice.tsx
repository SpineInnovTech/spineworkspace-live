import type { ReactNode } from "react";

const TONE = {
  unauthenticated: {
    wrapper: "border-warning/40 bg-warning/10",
    title: "text-warning",
    label: "Not authenticated",
  },
  "not-configured": {
    wrapper: "border-info/40 bg-info/10",
    title: "text-info",
    label: "Not configured",
  },
  unavailable: {
    wrapper: "border-destructive/40 bg-destructive/10",
    title: "text-destructive",
    label: "Unavailable",
  },
} as const;

/**
 * Reports a surface that cannot show real data, and why.
 *
 * These states are shown rather than replaced with sample data: a marketplace
 * that invents connections is worse than one that says it cannot reach them.
 */
export function StateNotice({
  kind,
  title,
  reason,
  children,
}: {
  kind: keyof typeof TONE;
  title: string;
  reason: string;
  children?: ReactNode;
}) {
  const tone = TONE[kind];
  return (
    <section
      role="status"
      aria-live="polite"
      className={`rounded-lg border px-4 py-3 ${tone.wrapper}`}
    >
      <p className={`text-xs font-semibold uppercase tracking-wider ${tone.title}`}>{tone.label}</p>
      <h2 className="mt-1 text-sm font-semibold text-foreground">{title}</h2>
      <p className="mt-1 text-sm leading-6 text-muted-foreground">{reason}</p>
      {children ? <div className="mt-3">{children}</div> : null}
    </section>
  );
}
