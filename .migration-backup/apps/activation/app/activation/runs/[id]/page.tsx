import { headers } from "next/headers";
import Link from "next/link";
import { Banner, Button, PageHeader } from "@spineworkspace/design-system";
import { ActivationShell } from "../../../../components/activation-shell";
import { RunDetail } from "../../../../components/run-detail";
import { gatewayFetch } from "../../../../lib/gateway";
import { currentEnvironment } from "../../../../lib/fixtures";
import type { ActivationContext, ActivationRunView } from "../../../../lib/activation-types";

export const dynamic = "force-dynamic";

interface MeResponse {
  user?: { id: string; name?: string | null; email?: string | null; role?: string | null };
  tenant?: { id: string; name?: string | null; slug?: string | null } | null;
}

export default async function ActivationRunPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const incoming = await headers();
  const [me, run] = await Promise.all([
    gatewayFetch<MeResponse>("/api/v1/auth/me", { incoming }),
    gatewayFetch<{ run: ActivationRunView }>(
      `/api/v1/activation/runs/${encodeURIComponent(id)}`,
      { incoming }
    ),
  ]);

  const tenant = me.ok ? me.data.tenant ?? null : null;
  const context: ActivationContext = {
    authenticated: Boolean(me.ok && tenant),
    user:
      me.ok && me.data.user
        ? {
            id: me.data.user.id,
            name: me.data.user.name ?? null,
            email: me.data.user.email ?? null,
          }
        : null,
    tenant: tenant
      ? { id: tenant.id, name: tenant.name ?? tenant.id, slug: tenant.slug ?? "" }
      : null,
    role: me.ok ? me.data.user?.role ?? null : null,
  };

  const workspaceName = run.ok ? run.data.run.workspaceId : null;

  return (
    <ActivationShell
      context={context}
      workspaceName={workspaceName}
      environment={currentEnvironment()}
    >
      <PageHeader
        title={run.ok ? `Activation run · ${run.data.run.sourceRef}` : "Activation run"}
        description={
          run.ok
            ? `Run ${run.data.run.runId} · workspace ${run.data.run.workspaceId}`
            : "This run could not be read."
        }
        breadcrumb={
          <Link href="/activation" className="hover:text-foreground">
            Activation
          </Link>
        }
      />
      {run.ok ? (
        <RunDetail run={run.data.run} />
      ) : (
        <div className="mx-auto max-w-2xl px-4 py-6 lg:px-6">
          <Banner
            variant={run.status === 404 ? "warning" : "destructive"}
            title={
              run.status === 404
                ? "Run not found for this tenant"
                : "The activation service could not be reached"
            }
          >
            <p className="font-mono text-xs">{run.error}</p>
            <p className="mt-1">
              {run.status === 404
                ? "A run belonging to another tenant is indistinguishable from a missing run."
                : "No status is reported while the service is unavailable."}
            </p>
          </Banner>
          <div className="mt-4">
            <Link href="/activation">
              <Button variant="secondary">Back to activation</Button>
            </Link>
          </div>
        </div>
      )}
    </ActivationShell>
  );
}
