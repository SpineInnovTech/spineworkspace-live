"use client";

import useSWR from "swr";
import {
  Banner,
  EmptyState,
  EntityCard,
  EntityHeader,
  Field,
  FieldGroup,
  PageHeader,
  Panel,
  PlatformBadge,
  StatusBadge,
} from "@spineworkspace/design-system";
import { useServices } from "@/lib/hooks/useServices";
import { useProfile } from "@/lib/contexts/profile-context";

interface Tenant {
  id: string;
  name: string;
  profile: string;
  tier: string;
  status: string;
  createdAt: string;
}

type TenantListResponse = { tenants?: Tenant[] } | Tenant[];

export default function TenantsPage() {
  const services = useServices();
  const { activeProfile } = useProfile();
  const { data: tenants = [], error, isLoading } = useSWR<Tenant[]>(
    services.meta.isReady ? ["tenants", activeProfile] : null,
    async () => {
      const response = (await services.tenants.list()) as TenantListResponse;
      return Array.isArray(response) ? response : response.tenants ?? [];
    }
  );

  return (
    <div className="flex flex-col gap-6 pb-8">
      <PageHeader
        breadcrumb="Administration"
        title="Tenants"
        description="Tenant identity, profile, tier, and lifecycle state."
        actions={<PlatformBadge tone="neutral">{activeProfile}</PlatformBadge>}
      />
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-4 lg:px-6">
        {error ? (
          <Banner variant="destructive" title="Tenant directory unavailable">
            {error instanceof Error ? error.message : "The tenant service could not be reached."}
          </Banner>
        ) : null}
        {isLoading ? (
          <p role="status" className="rounded-lg border border-border bg-card p-6 text-sm text-muted-foreground">
            Loading tenant directory…
          </p>
        ) : tenants.length === 0 ? (
          <EmptyState title="No tenants returned" description="The active service returned an empty tenant directory." />
        ) : (
          <Panel title="Tenant directory" description={`${tenants.length} tenants in the current projection.`}>
            <div className="grid gap-4 lg:grid-cols-2">
              {tenants.map((tenant) => (
                <EntityCard key={tenant.id}>
                  <EntityHeader
                    name={tenant.name}
                    type="Tenant"
                    status={<StatusBadge status={tenant.status} />}
                    meta={<span className="font-mono text-xs">{tenant.id}</span>}
                  />
                  <div className="px-4 pb-4">
                    <FieldGroup columns={3}>
                      <Field label="Profile" value={tenant.profile} />
                      <Field label="Tier" value={tenant.tier} />
                      <Field label="Created" value={new Date(tenant.createdAt).toLocaleDateString()} mono />
                    </FieldGroup>
                  </div>
                </EntityCard>
              ))}
            </div>
          </Panel>
        ) : null}
      </div>
    </div>
  );
}
