import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { SetupRow, SetupStatus } from "./setup-data";
import { SetupStatusLabel, countActions } from "./setup-status";

interface SetupStepSectionProps {
  index: number;
  id: string;
  title: string;
  summary: string;
  rows: SetupRow[];
  note?: string;
  children?: ReactNode;
  isLast?: boolean;
}

export function SetupStepSection({
  index,
  id,
  title,
  summary,
  rows,
  note,
  children,
  isLast,
}: SetupStepSectionProps) {
  const openActions = countActions(rows.map((row) => row.status as SetupStatus));
  const headingId = `setup-${id}-heading`;

  return (
    <section aria-labelledby={headingId} className="flex gap-4">
      <div className="flex flex-col items-center">
        <span
          aria-hidden="true"
          className={cn(
            "flex size-7 shrink-0 items-center justify-center rounded-full border font-mono text-xs",
            openActions > 0
              ? "border-foreground text-foreground"
              : "border-primary bg-primary text-primary-foreground"
          )}
        >
          {index}
        </span>
        {!isLast && <span aria-hidden="true" className="w-px flex-1 bg-border" />}
      </div>

      <div className={cn("flex min-w-0 flex-1 flex-col gap-3", !isLast && "pb-8")}>
        <header className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h2 id={headingId} className="text-sm font-semibold text-foreground">
            {title}
          </h2>
          <p className="font-mono text-xs text-muted-foreground">
            {openActions > 0 ? "Verification needed" : "Recorded guidance"}
          </p>
        </header>
        <p className="text-pretty text-sm leading-relaxed text-muted-foreground">{summary}</p>

        {rows.length > 0 && (
          <ul className="flex flex-col divide-y divide-border rounded-md border border-border bg-card">
            {rows.map((row) => (
              <li
                key={row.label}
                className="flex flex-col gap-1 px-3 py-2.5 sm:flex-row sm:items-start sm:gap-4"
              >
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <div className="flex flex-wrap items-baseline gap-x-2">
                    <span
                      className={cn(
                        "text-sm font-medium",
                        row.status === "excluded"
                          ? "text-muted-foreground line-through"
                          : "text-foreground"
                      )}
                    >
                      {row.label}
                    </span>
                    {row.value && (
                      <code className="break-all font-mono text-xs text-muted-foreground">
                        {row.value}
                      </code>
                    )}
                  </div>
                  {row.detail && (
                    <p className="text-pretty text-xs leading-relaxed text-muted-foreground">
                      {row.detail}
                    </p>
                  )}
                </div>
                <SetupStatusLabel status={row.status} />
              </li>
            ))}
          </ul>
        )}

        {children}

        {note && (
          <p className="text-pretty border-l-2 border-border pl-3 text-xs leading-relaxed text-muted-foreground">
            {note}
          </p>
        )}
      </div>
    </section>
  );
}
