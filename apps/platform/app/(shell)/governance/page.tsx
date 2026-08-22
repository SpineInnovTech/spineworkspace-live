import { resolveActor } from "@/lib/server/session";
import { fetchDiscovery } from "@/lib/server/gateway";
import { GovernanceQueue } from "@/components/governance/governance-queue";

export const metadata = {
  title: "Governance — Spine Workspace",
};

export default async function GovernancePage() {
  const actor = await resolveActor(new Request("http://localhost"));
  const discoveryResult = actor ? await fetchDiscovery(actor) : null;

  const approvals = discoveryResult?.ok
    ? discoveryResult.data.approvals
    : { pending: 0, urgent: 0 };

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
          <p className="mt-1 text-2xl font-semibold tabular-nums text-primary">
            {approvals.pending}
          </p>
        </div>
        <div className="rounded-lg border border-border bg-card px-4 py-3">
          <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            Urgent
          </p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">{approvals.urgent}</p>
        </div>
        <div className="rounded-lg border border-border bg-card px-4 py-3">
          <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            Total pending
          </p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">
            {approvals.pending + approvals.urgent}
          </p>
        </div>
      </div>

      <GovernanceQueue />
    </div>
  );
}
