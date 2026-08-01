import { NextResponse } from 'next/server'

import { resolveActor } from '@/lib/server/session'
import {
  getConnection,
  markConnectionUsedBy,
  removeConnection,
} from '@/lib/server/store'

/**
 * Per-provider shared connection.
 *
 * GET   — any app resolves the tenant's single connection for a provider.
 * PATCH — an app registers itself as a consumer of the shared connection.
 * DELETE — disconnect for the whole tenant (removes it from every app).
 */

export async function GET(
  request: Request,
  { params }: { params: Promise<{ provider: string }> },
) {
  const actor = await resolveActor(request)
  if (!actor) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { provider } = await params
  const connection = getConnection(actor.tenantId, provider.toLowerCase())
  if (!connection) {
    return NextResponse.json(
      { error: `No shared connection for "${provider}"`, connected: false },
      { status: 404 },
    )
  }

  return NextResponse.json({ connection, connected: true })
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ provider: string }> },
) {
  const actor = await resolveActor(request)
  if (!actor) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  let body: { appId?: unknown }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const appId = typeof body.appId === 'string' && body.appId ? body.appId : 'platform'
  const { provider } = await params
  const connection = markConnectionUsedBy(
    actor.tenantId,
    provider.toLowerCase(),
    appId,
  )
  if (!connection) {
    return NextResponse.json(
      { error: `No shared connection for "${provider}"` },
      { status: 404 },
    )
  }

  return NextResponse.json({ connection })
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ provider: string }> },
) {
  const actor = await resolveActor(request)
  if (!actor) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  if (actor.profile !== 'admin' && actor.profile !== 'operator') {
    return NextResponse.json(
      { error: 'Only admins and operators can disconnect shared apps' },
      { status: 403 },
    )
  }

  const { provider } = await params
  const removed = removeConnection(actor.tenantId, provider.toLowerCase())
  if (!removed) {
    return NextResponse.json(
      { error: `No shared connection for "${provider}"` },
      { status: 404 },
    )
  }

  return NextResponse.json({ ok: true })
}
