import { NextRequest, NextResponse } from 'next/server';

// Role subdomain mapping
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

const VALID_SUBDOMAINS = Object.keys(ROLE_SUBDOMAINS);

export function middleware(request: NextRequest) {
  const host = request.headers.get('host') || '';
  const url = request.nextUrl;

  // Extract subdomain from host
  const parts = host.split('.');
  const subdomain = parts.length > 2 ? parts[0] : null;

  // If valid subdomain detected, redirect to /workbench/[role]
  if (subdomain && VALID_SUBDOMAINS.includes(subdomain)) {
    const role = ROLE_SUBDOMAINS[subdomain];
    
    // Preserve the original pathname but prepend /workbench/[role]
    const pathname = url.pathname === '/' ? '' : url.pathname;
    const newPathname = `/workbench/${role}${pathname}`;
    
    return NextResponse.rewrite(new URL(newPathname, request.url));
  }

  // Allow all other requests to pass through
  return NextResponse.next();
}

export const config = {
  matcher: [
    // Match all paths except static files and API routes
    '/((?!_next/static|_next/image|api/|favicon.ico).*)',
  ],
};
