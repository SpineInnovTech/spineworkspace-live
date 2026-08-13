import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { getDataProvider } from '@/lib/data';
import TenantLandingPage from '@/components/tenant/landing-page';
import { TenantProvider } from '@/lib/context/tenant-context';

export const metadata = {
  title: 'Workspace',
};

export default async function TenantLandingRoute() {
  const cookieStore = await cookies();
  const headerStore = await headers();

  // Tenant slug set by middleware
  const tenantSlug =
    cookieStore.get('iw-tenant-slug')?.value ||
    headerStore.get('x-iw-tenant-slug');

  if (!tenantSlug) {
    // No tenant context — redirect to main site
    redirect('/');
  }

  const provider = getDataProvider();
  const tenant = await provider.tenants.getBySlug(tenantSlug);

  if (!tenant || tenant.status === 'suspended') {
    // Unknown or suspended tenant — show 404
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center max-w-md px-6">
          <div className="text-6xl mb-6">🔍</div>
          <h1 className="text-3xl font-bold mb-3">Workspace Not Found</h1>
          <p className="text-muted-foreground mb-8">
            The workspace <strong>{tenantSlug}</strong> does not exist or has been suspended.
          </p>
          <a
            href={`https://www.${process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'integratewise.com'}`}
            className="inline-flex items-center justify-center rounded-md bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            Go to IntegrateWise
          </a>
        </div>
      </div>
    );
  }

  return (
    <TenantProvider initialTenant={tenant}>
      <TenantLandingPage />
    </TenantProvider>
  );
}
