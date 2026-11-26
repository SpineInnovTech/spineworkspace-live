import type { ComponentProps, ReactNode } from "react";
import { twMerge } from "tailwind-merge";
import { Input, Textarea } from "@spineworkspace/design-system/primitives";

/** A record on a console center. Same radius, border, and shadow as Panel. */
export const consoleRecordClass =
  "rounded-lg border border-border bg-card p-4 text-card-foreground shadow-sm";

/** Vacant result inside a console panel. Same radius as a record, dashed so it reads as empty. */
export const consoleEmptyClass =
  "rounded-lg border border-dashed border-border bg-card px-4 py-4 text-sm leading-6 text-muted-foreground";

/** Record title on a console card. Same size and weight as a panel title. */
export const consoleRecordTitleClass =
  "text-sm font-semibold leading-6 tracking-tight text-foreground";

/** 11px console eyebrow. Local export so partial design-system mocks still load this module. */
export const consoleFieldLabelClass =
  "text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground";

/** Sentence under a console eyebrow. Sits one step below the label. */
export const consoleFactValueClass =
  "mt-1 break-words text-sm leading-6 font-medium text-foreground";

/** Identifier under a console eyebrow. */
export const consoleFactMonoClass =
  "mt-1 break-all font-mono text-sm leading-6 text-foreground";

/** Stacked fact on a console detail. The label is the console eyebrow. */
export function ConsoleFact({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: ReactNode;
  mono?: boolean;
}) {
  return (
    <div className="min-w-0">
      <p className={consoleFieldLabelClass}>{label}</p>
      <div className={mono ? consoleFactMonoClass : consoleFactValueClass}>{value}</div>
    </div>
  );
}

const selectClass =
  "border-input mt-1 h-9 w-full min-w-0 rounded-md border bg-transparent px-3 text-sm shadow-xs outline-none transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50";

function withClass(base: string, className?: string) {
  return twMerge(base, className);
}

/** Text field for console centers. Uses the design-system input. */
export function ConsoleInput({ className, ...props }: ComponentProps<typeof Input>) {
  return <Input className={withClass("mt-1", className)} {...props} />;
}

/** Multi-line field for console centers. Uses the design-system textarea. */
export function ConsoleTextarea({ className, ...props }: ComponentProps<typeof Textarea>) {
  return <Textarea className={withClass("mt-1", className)} {...props} />;
}

/**
 * Native select styled with the same border, height, and focus ring as Input.
 * Keeps the browser select so existing option values and change events stay intact.
 */
export function ConsoleSelect({ className, ...props }: ComponentProps<"select">) {
  return <select data-slot="select" className={withClass(selectClass, className)} {...props} />;
}
