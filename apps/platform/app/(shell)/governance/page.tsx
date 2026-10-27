import { GovernanceQueue } from "@/components/governance/governance-queue";
import { proposals } from "@/lib/data";

export const metadata = {
  title: "Governance — SpineWorkspace Platform",
};

export default function GovernancePage() {
  const pending = proposals.filter((p) => p.state === "AWAIT_HUMAN_APPROVAL").length;
  const denied = proposals.filter((p) => p.state === "DENY").length;

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6 p-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Governance</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Two-gate model — pre-proposal authority + post-proposal human approval. Nothing executes
          without your explicit decision.
        </p>
      </div>

      {/* Gate summary */}
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-primary/30 bg-primary/5 px-4 py-3">
          <p className="font-mono text-[10px] uppercase tracking-widest text-primary/70">
            Await approval
          </p>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-primary">{pending}</p>
        </div>
        <div className="rounded-lg border border-border bg-card px-4 py-3">
          <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            Denied (pre-gate)
          </p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">{denied}</p>
        </div>
        <div className="rounded-lg border border-border bg-card px-4 py-3">
          <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            Total proposals
          </p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">{proposals.length}</p>
        </div>
      </div>

      <GovernanceQueue />
    </div>
  );
}
