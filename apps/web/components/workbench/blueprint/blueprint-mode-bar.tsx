"use client";

/** Recovered from d4748254f. Shell authority stays with the current route/profile, never a client role selector. */
import { useId, type KeyboardEvent } from "react";
import {
  BarChart3,
  Bot,
  FileCode,
  FileText,
  LayoutDashboard,
  Share2,
  Table as TableIcon,
  Workflow,
} from "lucide-react";
import { WORKBENCH_MODES, type WorkbenchMode } from "@spineworkspace/workbench-config";
import { cn } from "@/lib/utils";

const ICONS = {
  workbench: LayoutDashboard,
  table: TableIcon,
  canvas: FileText,
  documents: FileCode,
  graph: Share2,
  analytics: BarChart3,
  automations: Workflow,
  twin: Bot,
};
export function BlueprintModeBar({
  activeMode,
  onModeChange,
  unavailable = {},
  onOpenLibrary,
}: {
  activeMode: WorkbenchMode;
  onModeChange: (mode: WorkbenchMode) => void;
  unavailable?: Partial<Record<WorkbenchMode, string>>;
  onOpenLibrary?: () => void;
}) {
  const id = useId();
  function keyboard(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const next =
      event.key === "ArrowRight"
        ? (index + 1) % WORKBENCH_MODES.length
        : event.key === "ArrowLeft"
          ? (index + WORKBENCH_MODES.length - 1) % WORKBENCH_MODES.length
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? WORKBENCH_MODES.length - 1
              : null;
    if (next === null) return;
    event.preventDefault();
    document.getElementById(`${id}-${WORKBENCH_MODES[next].id}`)?.focus();
    onModeChange(WORKBENCH_MODES[next].id);
  }
  return (
    <div
      className="flex shrink-0 items-center justify-start border-b border-border/60 bg-transparent px-4 py-2 sm:px-6"
      data-testid="blueprint-mode-bar"
    >
      <div
        role="tablist"
        aria-label="Workbench modes"
        className="flex min-w-0 max-w-full flex-wrap gap-1 rounded-2xl border border-slate-200/80 bg-white/90 p-1 shadow-xs backdrop-blur-sm dark:border-border dark:bg-card"
      >
        {WORKBENCH_MODES.map((mode, index) => {
          const Icon = ICONS[mode.id],
            active = activeMode === mode.id;
          return (
            <button
              key={mode.id}
              id={`${id}-${mode.id}`}
              type="button"
              role="tab"
              aria-selected={active}
              aria-controls="workbench-mode-content"
              tabIndex={active ? 0 : -1}
              data-testid={`mode-tab-${mode.id}`}
              title={unavailable[mode.id]}
              onClick={() => onModeChange(mode.id)}
              onKeyDown={(event) => keyboard(event, index)}
              className={cn(
                "flex min-h-9 items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 py-1 text-xs font-medium transition-all focus-visible:outline-2 focus-visible:outline-primary",
                active
                  ? "bg-[var(--iw-primary-soft)] font-semibold text-[#005A9E] shadow-xs ring-1 ring-[var(--iw-border-accent)] dark:bg-primary/20 dark:text-blue-300 dark:ring-primary/40"
                  : "text-slate-600 hover:bg-slate-100/70 hover:text-slate-900 dark:text-muted-foreground dark:hover:bg-muted dark:hover:text-foreground"
              )}
            >
              <Icon className="size-3.5" aria-hidden="true" />
              <span>{mode.label}</span>
              {unavailable[mode.id] ? <span className="sr-only"> — unavailable</span> : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
