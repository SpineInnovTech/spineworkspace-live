import { Plug, Activity, Database, Bot, CheckCircle2, ChevronRight } from "lucide-react";

interface Stage {
  id: string;
  label: string;
  value: string;
  hint: string;
  icon: typeof Plug;
  tone: "default" | "primary" | "success";
}

/**
 * Spine flow — a real pipeline projection (Network Traffic Analyzer pattern),
 * not synthetic packets. Reads: connected tools → gateway → Spine → Twin →
 * governed outcomes. Each node is a live stage in the SpineWorkspace runtime.
 */
export function SpineFlow({
  connected,
  degraded,
  proposals,
  approvedToday,
}: {
  connected: number;
  degraded: number;
  proposals: number;
  approvedToday: number;
}) {
  const stages: Stage[] = [
    {
      id: "connectors",
      label: "Connectors",
      value: String(connected),
      hint: degraded > 0 ? `${degraded} degraded` : "all healthy",
      icon: Plug,
      tone: degraded > 0 ? "default" : "success",
    },
    {
      id: "gateway",
      label: "Gateway",
      value: "live",
      hint: "semantic API",
      icon: Activity,
      tone: "default",
    },
    {
      id: "spine",
      label: "Spine",
      value: "healthy",
      hint: "canonical truth",
      icon: Database,
      tone: "success",
    },
    {
      id: "twin",
      label: "Twin",
      value: String(proposals),
      hint: "proposals open",
      icon: Bot,
      tone: "primary",
    },
    {
      id: "outcome",
      label: "Outcomes",
      value: String(approvedToday),
      hint: "approved today",
      icon: CheckCircle2,
      tone: "success",
    },
  ];

  const toneClasses: Record<Stage["tone"], string> = {
    default: "text-foreground bg-accent",
    primary: "text-primary bg-primary/10",
    success: "text-success bg-success/10",
  };

  return (
    <section className="overflow-hidden rounded-lg border border-border bg-card">
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <h2 className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
          Spine flow
        </h2>
        <span className="flex items-center gap-1.5 font-mono text-[10px] text-muted-foreground">
          <span className="size-1.5 animate-pulse rounded-full bg-success" aria-hidden />
          streaming
        </span>
      </div>

      <div className="flex flex-col gap-2 p-4 sm:flex-row sm:items-stretch">
        {stages.map((stage, i) => {
          const Icon = stage.icon;
          return (
            <div key={stage.id} className="flex flex-1 items-center gap-2 sm:flex-col sm:gap-0">
              <div className="flex w-full flex-1 items-center gap-3 rounded-md border border-border bg-background px-3 py-2.5 sm:flex-col sm:items-start sm:gap-2">
                <div
                  className={`flex size-7 shrink-0 items-center justify-center rounded-md ${toneClasses[stage.tone]}`}
                >
                  <Icon className="size-4" />
                </div>
                <div className="min-w-0">
                  <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                    {stage.label}
                  </p>
                  <p className="text-sm font-semibold tabular-nums leading-tight text-foreground">
                    {stage.value}
                  </p>
                  <p className="truncate font-mono text-[10px] text-muted-foreground/70">
                    {stage.hint}
                  </p>
                </div>
              </div>
              {i < stages.length - 1 && (
                <ChevronRight
                  className="size-4 shrink-0 rotate-90 text-muted-foreground/40 sm:rotate-0"
                  aria-hidden
                />
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
