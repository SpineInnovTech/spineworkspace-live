import { NextRequest, NextResponse } from 'next/server';
import { getDataProvider } from './lib/data';

// Role subdomain mapping for legacy routing
const ROLE_SUBDOMAINS: Record<string, string> = {
  'founder': 'founder',
  'sales': 'sales',
  'cs': 'customer-success',
  'marketing': 'marketing',
  'finance': 'finance',
  'operations': 'operations',
  'product': 'product',
  'engineering': 'engineering',
  'admin': 'admin',
};

const VALID_ROLE_SUBDOMAINS = Object.keys(ROLE_SUBDOMAINS);
const RESERVED_SUBDOMAINS = ['www', 'app', 'api', 'admin', 'docs', 'localhost', 'staging', 'dev'];

export async function middleware(request: NextRequest) {
  const host = request.headers.get('host') || '';
  const url = request.nextUrl;

  // Extract subdomain from host
  const parts = host.split('.');
  const subdomain = parts.length > 2 ? parts[0] : null;

  // Skip middleware for localhost without subdomain and API routes
  if (!subdomain || subdomain === 'localhost') {
    return NextResponse.next();
  }

  // Check if it's a legacy role subdomain
  if (VALID_ROLE_SUBDOMAINS.includes(subdomain)) {
    const role = ROLE_SUBDOMAINS[subdomain];
    const pathname = url.pathname === '/' ? '' : url.pathname;
    const newPathname = `/workbench/${role}${pathname}`;
    return NextResponse.rewrite(new URL(newPathname, request.url));
  }

  // Check if it's a reserved subdomain (not a tenant)
  if (RESERVED_SUBDOMAINS.includes(subdomain)) {
    return NextResponse.next();
  }

  // Try to resolve as a tenant
  try {
    const provider = getDataProvider();
    const tenant = await provider.tenants.getBySlug(subdomain);

    if (tenant && tenant.status === 'active') {
      // Inject tenant ID header for tenant-scoped downstream code
      const response = NextResponse.next();
      response.headers.set('x-tenant-id', tenant.id);
      response.headers.set('x-tenant-slug', tenant.slug);
      return response;
    }
  } catch (error) {
    console.error('[v0] Tenant resolution error:', error);
  }

  // Unknown subdomain or tenant not active → 404
  return NextResponse.rewrite(new URL('/404-workspace', request.url));
}

export const config = {
  matcher: [
    // Match all paths except static files and API routes
    '/((?!_next/static|_next/image|api/|favicon.ico).*)',
  ],
};
