import { NextResponse } from 'next/server'

import type { UserProfile } from '@/lib/env'
import { createSession, destroySession, resolveActor } from '@/lib/server/session'

const PROFILES: UserProfile[] = ['operator', 'integrator', 'admin', 'analyst', 'guest']

/** GET — who am I? Shared across every app via the iw_session cookie. */
export async function GET(request: Request) {
  const actor = await resolveActor(request)
  if (!actor) {
    return NextResponse.json({ authenticated: false }, { status: 401 })
  }

  return NextResponse.json({
    authenticated: true,
    userId: actor.userId,
    tenantId: actor.tenantId,
    profile: actor.profile,
    via: actor.via,
  })
}

/**
 * POST — issue the shared session cookie. In production this is called by
 * the identity provider callback (Clerk/Descope) after verification; the
 * cookie it sets is honored by every IntegrateWise app on the domain.
 */
export async function POST(request: Request) {
  let body: { userId?: unknown; profile?: unknown }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const userId = typeof body.userId === 'string' && body.userId ? body.userId : 'usr_preview'
  const profile = PROFILES.includes(body.profile as UserProfile)
    ? (body.profile as UserProfile)
    : 'operator'

  const session = await createSession({
    userId,
    tenantId: process.env.NEXT_PUBLIC_TENANT_ID ?? 'iw-customer-zero',
    profile,
  })

  return NextResponse.json({
    authenticated: true,
    userId: session.userId,
    tenantId: session.tenantId,
    profile: session.profile,
    expiresAt: new Date(session.exp).toISOString(),
  })
}

/** DELETE — sign out everywhere (clears the shared cookie). */
export async function DELETE() {
  await destroySession()
  return NextResponse.json({ ok: true })
}
