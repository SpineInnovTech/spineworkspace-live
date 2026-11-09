import Link from "next/link";
import {
  ActingAs,
  AuthorityChain,
  Banner,
  CANONICAL_DOMAINS,
  Panel,
  RoleMatrix,
  type RoleMatrixRow,
} from "@spineworkspace/design-system";
import { ConsolePage } from "@/components/console/module-page";
import { HubSpotWorkReadback } from "@/components/twin/hubspot-work-readback";
import { TwinObjective } from "@/components/twin/twin-objective";
import { getViewer } from "@/lib/server/viewer";
import { listTwinRuns } from "@/lib/server/twin-runtime";

const RUN_ID = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const PLAN_ID = /^xpl_[\w-]{1,150}$/;

const ACTIONS = [
  { id: "read", label: "Read context" },
  { id: "propose", label: "Propose" },
  { id: "execute", label: "Execute" },
];

/**
 * Twin — the only intelligence the user addresses. Runs as a delegate of the
 * viewer's One Access claims. Per-domain roles come from One Access
 * (`one-access.domain-roles`), not from this console; until that claim shape
 * is published every cell reads "not configured" and no role is editable here.
 */
export default async function TwinPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const viewer = await getViewer();
  if (!viewer) return null;

  const { cursor, grantId, workId, planId } = await searchParams;
  const scope = JSON.stringify([viewer.tenantId, viewer.workspaceId, viewer.userId]);
  const workReference = typeof grantId === "string" && RUN_ID.test(grantId) &&
    typeof workId === "string" && workId.length > 0 && workId.length <= 240 &&
    typeof planId === "string" && PLAN_ID.test(planId)
    ? { grantId: grantId.toLowerCase(), workId, planId }
    : null;
  const hasWorkReference = grantId !== undefined || workId !== undefined || planId !== undefined;
  const validCursor = cursor === undefined || (typeof cursor === "string" && RUN_ID.test(cursor));
  const history = validCursor
    ? await listTwinRuns(viewer, cursor?.toLowerCase()).catch(() => null)
    : null;

  const rows: RoleMatrixRow[] = CANONICAL_DOMAINS.map((d) => ({
    id: d.id,
    label: d.label,
    role: undefined,
    cells: { read: "not-configured", propose: "not-configured", execute: "not-configured" },
  }));

  return (
    <ConsolePage route="/intelligence/twin" title="Twin Home" description="Explore an objective, resume Work and review your workspace authority.">
      <div className="flex flex-col gap-4">
        <ActingAs
          principal={viewer.userId}
          role={viewer.profile}
          tenant={viewer.tenantId}
          environment={viewer.environment}
        />

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
          <div className="flex min-w-0 flex-col gap-4 lg:col-span-3">
            {workReference ? <HubSpotWorkReadback scope={scope} reference={workReference} /> : null}
            {hasWorkReference && !workReference ? (
              <Banner variant="warning" title="Work link is incomplete">
                Open the saved plan from <Link href="/integrate" className="underline">Integration Manager</Link>.
              </Banner>
            ) : null}
            {viewer.profile !== "guest" ? <TwinObjective key={scope} /> : null}
            <Panel title="Your runs" description="Saved intelligence runs for your current workspace.">
              {!history ? (
                <Banner variant="warning" title="Run history unavailable">
                  {validCursor ? "The run store could not be read." : "This history link has an invalid cursor."}
                </Banner>
              ) : history.durability === "ephemeral" ? (
                <Banner variant="info" title="Run history is not configured">
                  This environment has no durable run store. Temporary runs are available only in their original response.
                </Banner>
              ) : history.runs.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  {cursor ? "No further runs in this workspace." : "You have no saved runs in this workspace."}
                </p>
              ) : (
                <ul className="space-y-2">
                  {history.runs.map((run) => (
                    <li key={run.runId}>
                      <details className="rounded-md border border-border p-3 text-sm">
                        <summary className="cursor-pointer break-words">
                          {run.question} <span className="text-muted-foreground">· {run.state.replaceAll("_", " ")}</span>
                        </summary>
                        <dl className="mt-2 space-y-1 text-xs text-muted-foreground">
                          <div><dt className="inline font-medium">Run </dt><dd className="inline font-mono">{run.runId}</dd></div>
                          <div><dt className="inline font-medium">Started </dt><dd className="inline"><time dateTime={run.createdAt}>{run.createdAt}</time></dd></div>
                          <div><dt className="inline font-medium">Outcome </dt><dd className="inline">{run.outcome.replaceAll("_", " ")}</dd></div>
                        </dl>
                        {run.message ? <p className="mt-2">{run.message}</p> : null}
                      </details>
                    </li>
                  ))}
                </ul>
              )}
              {cursor || history?.nextCursor ? (
                <div className="mt-3 flex gap-4 text-sm text-primary">
                  {cursor ? <Link href="/intelligence/twin" className="hover:underline">Newest runs</Link> : null}
                  {history?.nextCursor ? (
                    <Link href={{ pathname: "/intelligence/twin", query: { cursor: history.nextCursor } }} className="hover:underline">
                      Older runs
                    </Link>
                  ) : null}
                </div>
              ) : null}
            </Panel>

            <Panel
              title="Role matrix"
              description="13 canonical domains × read / propose / execute. Derived from One Access; read-only."
            >
              <RoleMatrix rows={rows} actions={ACTIONS} />
              <p className="mt-2 text-[11px] leading-4 text-muted-foreground">
                Source: <span className="font-mono">one-access.domain-roles</span> — not yet
                published. Cells show not-configured rather than an assumed role.
              </p>
            </Panel>
          </div>

          <div className="flex min-w-0 flex-col gap-4 lg:col-span-2">
            <Panel title="Authority chain" description="Authority flows down and narrows.">
              <AuthorityChain
                compact
                actors={[
                  { kind: "user", name: viewer.userId, role: viewer.profile },
                  { kind: "twin", name: "Twin", role: `≤ ${viewer.profile}` },
                  { kind: "agent", name: "Domain agents", role: "≤ Twin", narrowedBy: "domain pack policy" },
                  { kind: "workflow", name: "Workflow steps", role: "≤ Agent", narrowedBy: "capability policy" },
                ]}
              />
            </Panel>
            <Banner variant="policy" title="Rules">
              No role is editable here. A step whose policy needs more than your role stops at an
              approval; it never escalates to a service role. Service-principal reads are badged{" "}
              <span className="font-mono">machine</span> and limited to Observe/Orient.
            </Banner>
            {viewer.profile === "admin" ? (
              <Link href="/intelligence/twin/agents" className="text-xs font-medium text-primary hover:underline">
                Inspect the Twin&apos;s agents
              </Link>
            ) : null}
          </div>
        </div>
      </div>
    </ConsolePage>
  );
}
