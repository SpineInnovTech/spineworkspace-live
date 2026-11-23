import Link from "next/link";
import type { ReactNode } from "react";
import {
  hasData,
  SourceStamp,
  StateSurface,
  StatusDot,
  type OperationalState,
  type StatusTone,
} from "@spineworkspace/design-system/primitives";

/**
 * One stamped tile. The value renders only for `ok` / `stale`; every other
 * state renders its own truthful message. No dash, no zero-by-default.
 */
export function SummaryTile<T>({
  label,
  state,
  href,
  render,
  bindHref,
}: {
  label: string;
  state: OperationalState<T>;
  href?: string;
  render: (data: T) => { value: string; tone?: StatusTone; detail?: ReactNode };
  bindHref?: string;
}) {
  const heading = href ? (
    <Link href={href} className="text-xs font-medium text-muted-foreground hover:text-foreground">
      {label}
    </Link>
  ) : (
    <span className="text-xs font-medium text-muted-foreground">{label}</span>
  );

  return (
    <section className="flex min-h-[112px] flex-col gap-2 rounded-lg border border-border bg-card p-3">
      <div className="flex items-center justify-between gap-2">{heading}</div>
      <StateSurface
        state={state}
        compact
        bindAction={
          bindHref ? (
            <Link href={bindHref} className="text-xs font-medium text-primary hover:underline">
              Bind source
            </Link>
          ) : undefined
        }
      >
        {(data, stale) => {
          const r = render(data);
          return (
            <div className="flex flex-1 flex-col justify-between gap-2">
              <div className="flex items-baseline gap-2">
                {r.tone ? <StatusDot tone={r.tone} /> : null}
                <span
                  className={`font-mono text-2xl font-semibold tabular-nums leading-none ${
                    stale ? "text-muted-foreground" : "text-foreground"
                  }`}
                >
                  {r.value}
                </span>
              </div>
              {r.detail ? <div className="text-[11px] leading-4 text-muted-foreground">{r.detail}</div> : null}
              {hasData(state) ? <SourceStamp source={state.source} stale={stale} /> : null}
            </div>
          );
        }}
      </StateSurface>
    </section>
  );
}
