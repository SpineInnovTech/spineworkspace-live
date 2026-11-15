import { Bot, Building2, LockKeyhole } from "lucide-react";

const scopes = [
  {
    id: "organization",
    title: "Organizational memory",
    owner: "Shared knowledge",
    icon: Building2,
    detail:
      "Reviewed knowledge for authorized people and AI in your organization. Received records stay in Approvals until accepted.",
  },
  {
    id: "personal",
    title: "Personal memory",
    owner: "Your context",
    icon: LockKeyhole,
    detail:
      "Your preferences, saved items and activity, read in your own workspace identity. Another member's personal context is separate.",
  },
  {
    id: "agent",
    title: "Agent memory",
    owner: "AI working history",
    icon: Bot,
    detail:
      "An agent or Twin's session history and checkpoints, separate from your personal context. Agent history is not yet available in these views. Proposed learning needs review before becoming shared knowledge.",
  },
] as const;

/** Explains existing boundaries, without claiming a new writer or browser history. */
export function MemoryScopeGuide({ current }: { current: "organization" | "personal" | "agent" }) {
  return (
    <section
      aria-label="Memory ownership and visibility"
      className="rounded-xl border border-border bg-muted/20 p-4"
    >
      <h3 className="text-sm font-semibold text-foreground">Three kinds of memory</h3>
      <div className="mt-3 grid gap-3 md:grid-cols-3">
        {scopes.map((scope) => (
          <div
            key={scope.id}
            className={`rounded-lg border p-3 ${current === scope.id ? "border-primary/30 bg-primary/5" : "border-border bg-background"}`}
          >
            <div className="flex items-center gap-2 text-sm font-medium">
              <scope.icon aria-hidden="true" className="h-4 w-4 shrink-0" />
              {scope.title}
            </div>
            <p className="mt-1 text-xs font-medium text-muted-foreground">
              {scope.owner}
              {current === scope.id
                ? current === "agent"
                  ? " · Agent runtime"
                  : " · This view"
                : ""}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{scope.detail}</p>
          </div>
        ))}
      </div>
      <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
        A connected app record is received for review. It does not automatically become shared
        knowledge, a personal note or an agent's working history.
      </p>
      {current === "agent" ? (
        <p className="mt-2 text-xs text-muted-foreground">
          This panel configures agents; it does not display their private session history.
        </p>
      ) : null}
    </section>
  );
}
