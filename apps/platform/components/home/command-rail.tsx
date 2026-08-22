import { Eye, Compass, GitBranch, ShieldCheck, type LucideIcon } from "lucide-react";

interface OodaAction {
  phase: "Observe" | "Orient" | "Decide" | "Act";
  label: string;
  meaning: string;
  approval: "none" | "policy" | "human";
}

const fourButtons: OodaAction[] = [
  { phase: "Observe", label: "Store in Spine", meaning: "Capture truth", approval: "none" },
  { phase: "Orient", label: "Ask your Twin", meaning: "Understand the work", approval: "none" },
  { phase: "Decide", label: "Assign your Twin", meaning: "Delegate intent", approval: "policy" },
  { phase: "Act", label: "Approve Twin's Action", meaning: "Authorize execution", approval: "human" },
];

const phaseIcons: Record<OodaAction["phase"], LucideIcon> = {
  Observe: Eye,
  Orient: Compass,
  Decide: GitBranch,
  Act: ShieldCheck,
};

const approvalMeta: Record<OodaAction["approval"], { label: string; className: string }> = {
  none: { label: "no approval", className: "text-muted-foreground bg-secondary" },
  policy: { label: "policy gate", className: "text-primary bg-primary/10" },
  human: { label: "human gate", className: "text-success bg-success/10" },
};

/**
 * OODA control grammar — the "Four Buttons" that define how humans stay in
 * command: Observe, Orient, Decide, Act. The AI proposes; the human decides.
 */
export function CommandRail() {
  return (
    <section className="overflow-hidden rounded-lg border border-border bg-card">
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <h2 className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
          Control grammar
        </h2>
        <span className="font-mono text-[10px] text-muted-foreground">
          AI proposes · you decide
        </span>
      </div>
      <div className="grid gap-px bg-border sm:grid-cols-2 lg:grid-cols-4">
        {fourButtons.map((action) => {
          const Icon = phaseIcons[action.phase];
          const approval = approvalMeta[action.approval];
          return (
            <button
              key={action.phase}
              type="button"
              className="group flex flex-col gap-2 bg-card p-4 text-left transition-colors hover:bg-accent/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <div className="flex items-center justify-between">
                <div className="flex size-8 items-center justify-center rounded-md bg-accent text-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <Icon className="size-4" />
                </div>
                <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                  {action.phase}
                </span>
              </div>
              <div>
                <p className="text-sm font-medium leading-tight text-foreground">{action.label}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">{action.meaning}</p>
              </div>
              <span
                className={`inline-flex w-fit items-center rounded-full px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider ${approval.className}`}
              >
                {approval.label}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
