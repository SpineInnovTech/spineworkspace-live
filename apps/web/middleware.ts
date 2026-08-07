import { NextRequest, NextResponse } from 'next/server'
import { HOST_TO_PROJECTION } from './lib/projection-registry/hosts'

const RESERVED_SUBDOMAINS = new Set([
  'www', 'app', 'api', 'auth', 'platform', 'docs',
  'localhost', 'staging', 'dev',
])

export async function middleware(request: NextRequest) {
  const host = request.headers.get('host') || ''
  const parts = host.split('.')
  const subdomain = parts.length > 2 ? parts[0] : null

  if (!subdomain || subdomain === 'localhost') {
    return NextResponse.next()
  }

  if (RESERVED_SUBDOMAINS.has(subdomain)) {
    return NextResponse.next()
  }

  const projectionId = HOST_TO_PROJECTION[subdomain]

  if (projectionId) {
    const requestHeaders = new Headers(request.headers)
    requestHeaders.set('x-projection-id', projectionId)
    requestHeaders.set('x-department', projectionId)
    requestHeaders.set('x-department-subdomain', subdomain)

    if (request.nextUrl.pathname === '/') {
      const url = request.nextUrl.clone()
      url.pathname = '/dashboard'
      return NextResponse.rewrite(url, { request: { headers: requestHeaders } })
    }

    return NextResponse.next({ request: { headers: requestHeaders } })
  }

  return NextResponse.rewrite(new URL('/404-workspace', request.url))
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|api/|favicon.ico).*)',
  ],
}
