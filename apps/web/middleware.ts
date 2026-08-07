import { NextRequest, NextResponse } from 'next/server';
import { SUBDOMAIN_TO_DEPARTMENT } from './lib/department-context';

const RESERVED_SUBDOMAINS = ['www', 'app', 'api', 'auth', 'platform', 'docs', 'localhost', 'staging', 'dev'];

export async function middleware(request: NextRequest) {
  const host = request.headers.get('host') || '';
  const url = request.nextUrl;

  const parts = host.split('.');
  const subdomain = parts.length > 2 ? parts[0] : null;

  if (!subdomain || subdomain === 'localhost') {
    return NextResponse.next();
  }

  if (RESERVED_SUBDOMAINS.includes(subdomain)) {
    return NextResponse.next();
  }

  const departmentSlug = SUBDOMAIN_TO_DEPARTMENT[subdomain];

  if (departmentSlug) {
    const response = NextResponse.next();
    response.headers.set('x-department', departmentSlug);
    response.headers.set('x-department-subdomain', subdomain);
    return response;
  }

  return NextResponse.rewrite(new URL('/404-workspace', request.url));
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|api/|favicon.ico).*)',
  ],
};
