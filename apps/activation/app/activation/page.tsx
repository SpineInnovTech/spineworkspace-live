import { headers } from "next/headers";
import { Banner, PageHeader } from "@spineworkspace/design-system";
import { ActivationShell } from "../../components/activation-shell";
import { RunList, StartRunForm } from "../../components/run-list";
import { gatewayFetch } from "../../lib/gateway";
import { currentEnvironment } from "../../lib/fixtures";
import {
  canWriteActivation,
  type ActivationContext,
  type ActivationRunSummary,
} from "../../lib/activation-types";

export const dynamic = "force-dynamic";

interface MeResponse {
  user?: { id: string; name?: string | null; email?: string | null; role?: string | null };
  tenant?: { id: string; name?: string | null; slug?: string | null } | null;
}

export default async function ActivationIndexPage() {
  const incoming = await headers();
  const [me, runs] = await Promise.all([
    gatewayFetch<MeResponse>("/api/v1/auth/me", { incoming }),
    gatewayFetch<{ runs: ActivationRunSummary[] }>("/api/v1/activation/runs", { incoming }),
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

  const runList = runs.ok ? runs.data.runs : [];
  const workspaceName = runList[0]?.workspaceId ?? null;

  return (
    <ActivationShell
      context={context}
      workspaceName={workspaceName}
      environment={currentEnvironment()}
    >
      <PageHeader
        title="Activation"
        description="Activate one connection at a time. Each run records per-step evidence, and nothing reports ready until verification reads the persisted record back."
      />
      <div className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-6 lg:px-6">
        {!runs.ok ? (
          <Banner variant="warning" title="Activation runs could not be read">
            <p className="font-mono text-xs">{runs.error}</p>
            <p className="mt-1">
              {runs.retryable
                ? "The activation service is unreachable. Retry once it is available."
                : "This session is not authorized to read activation runs for this tenant."}
            </p>
          </Banner>
        ) : null}

        <StartRunForm canStart={canWriteActivation(context.role)} />
        {runs.ok ? <RunList runs={runList} /> : null}
      </div>
    </ActivationShell>
  );
}
