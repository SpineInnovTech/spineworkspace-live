import { headers } from "next/headers";
import { PageHeader } from "@spineworkspace/design-system";
import { ActivationShell } from "../../components/activation-shell";
import { ReadinessPanel } from "../../components/readiness-data";
import { gatewayFetch } from "../../lib/gateway";
import { currentEnvironment } from "../../lib/fixtures";
import type { ActivationContext } from "../../lib/activation-types";

export const dynamic = "force-dynamic";

interface MeResponse {
  user?: { id: string; name?: string | null; email?: string | null; role?: string | null };
  tenant?: { id: string; name?: string | null; slug?: string | null } | null;
}

export default async function ReadinessPage() {
  const incoming = await headers();
  const me = await gatewayFetch<MeResponse>("/api/v1/auth/me", { incoming });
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

  return (
    <ActivationShell context={context} environment={currentEnvironment()}>
      <PageHeader
        title="Activation readiness"
        description="Deep-linkable readiness status for this workspace activation."
      />
      <div className="px-4 py-6 lg:px-6">
        <div className="max-w-2xl">
          <ReadinessPanel />
        </div>
      </div>
    </ActivationShell>
  );
}
