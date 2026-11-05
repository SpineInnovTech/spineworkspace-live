import Link from "next/link";
import {
  ActingAs,
  AuthorityChain,
  Banner,
  CANONICAL_DOMAINS,
  Panel,
  RoleMatrix,
  StateSurface,
  unbound,
  type RoleMatrixRow,
} from "@spineworkspace/design-system";
import { ConsolePage } from "@/components/console/module-page";
import { getViewer } from "@/lib/server/viewer";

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
export default async function TwinPage() {
  const viewer = await getViewer();
  if (!viewer) return null;

  const rows: RoleMatrixRow[] = CANONICAL_DOMAINS.map((d) => ({
    id: d.id,
    label: d.label,
    role: undefined,
    cells: { read: "not-configured", propose: "not-configured", execute: "not-configured" },
  }));

  const session = unbound<never>(
    "Twin session",
    "No authorized twin.session contract is bound. The Twin conversation opens here — and in the top-bar Twin rail — once the gateway exposes a tenant-scoped session that runs as your claims."
  );

  return (
    <ConsolePage route="/intelligence/twin" description="One Twin. Agents appear only as provenance.">
      <div className="flex flex-col gap-4">
        <ActingAs
          principal={viewer.userId}
          role={viewer.profile}
          tenant={viewer.tenantId}
          environment={viewer.environment}
        />

        <div className="grid gap-4 lg:grid-cols-5">
          <div className="flex flex-col gap-4 lg:col-span-3">
            <Panel title="Session" description="Conversation surface">
              <StateSurface
                state={session}
                bindAction={
                  <Link href="/developers" className="text-xs font-medium text-primary hover:underline">
                    Published contract
                  </Link>
                }
              >
                {() => null}
              </StateSurface>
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

          <div className="flex flex-col gap-4 lg:col-span-2">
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
            <Link href="/intelligence/twin/agents" className="text-xs font-medium text-primary hover:underline">
              Admin: inspect the Twin&apos;s agents
            </Link>
          </div>
        </div>
      </div>
    </ConsolePage>
  );
}
