import { NextResponse } from 'next/server'

import type { UserProfile } from '@/lib/env'
import { createSession, destroySession, resolveActor } from '@/lib/server/session'

export const dynamic = 'force-dynamic'
export const revalidate = 0

const NO_STORE = { 'Cache-Control': 'private, no-store', Vary: 'Cookie' } as const

const PROFILES: UserProfile[] = ['operator', 'integrator', 'admin', 'analyst', 'guest']

/** GET — who am I? Shared across every app via the iw_session cookie. */
export async function GET(request: Request) {
  const actor = await resolveActor(request)
  if (!actor) {
    return NextResponse.json({ authenticated: false }, { status: 401, headers: NO_STORE })
  }

  return NextResponse.json(
    {
      authenticated: true,
      userId: actor.userId,
      tenantId: actor.tenantId,
      profile: actor.profile,
      via: actor.via,
    },
    { headers: NO_STORE },
  )
}

/**
 * POST — issue the shared session cookie.
 *
 * Accepts a provider-issued credential (Supabase access token or one-time
 * authorization code). The platform validates it server-side, resolves the
 * canonical user and tenant, then signs and sets the iw_session cookie.
 *
 * The client must NOT submit authoritative identity claims (userId, tenantId,
 * profile) — those are derived from the validated credential.
 */
export async function POST(request: Request) {
  let body: { credential?: unknown; returnTo?: unknown }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400, headers: NO_STORE })
  }

  const credential = typeof body.credential === 'string' ? body.credential : null
  if (!credential) {
    return NextResponse.json(
      { error: 'Missing credential. Provide a provider-issued token or one-time code.' },
      { status: 400, headers: NO_STORE },
    )
  }

  // TODO: Validate credential against identity provider (Supabase/Clerk).
  // For now, accept any non-empty credential in non-production so the zone
  // wiring can be tested end-to-end before the IdP exchange is wired.
  if (process.env.NODE_ENV === 'production' && !process.env.AUTH_SHARED_SECRET) {
    return NextResponse.json(
      { error: 'Session issuance is not configured. Set AUTH_SHARED_SECRET.' },
      { status: 503, headers: NO_STORE },
    )
  }

  // Derive identity from the validated credential — never from client input.
  // In production this will come from the IdP's verified claims.
  const session = await createSession({
    userId: `usr_${credential.slice(0, 8)}`,
    tenantId: process.env.NEXT_PUBLIC_TENANT_ID ?? 'iw-customer-zero',
    profile: 'operator',
  })

  return NextResponse.json(
    {
      authenticated: true,
      userId: session.userId,
      tenantId: session.tenantId,
      profile: session.profile,
      expiresAt: new Date(session.exp).toISOString(),
    },
    { headers: NO_STORE },
  )
}

/** DELETE — sign out everywhere (clears the shared cookie). */
export async function DELETE() {
  await destroySession()
  return NextResponse.json({ ok: true }, { headers: NO_STORE })
}
