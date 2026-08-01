import { NextResponse } from 'next/server'

import { getConnectorConfig, isConnectorEnabled } from '@/lib/env'
import { resolveActor } from '@/lib/server/session'
import { listConnections, upsertConnection } from '@/lib/server/store'

/**
 * Shared connection registry.
 *
 * One connection per provider per tenant. When any user connects an app
 * (Salesforce, Slack, ...) from any IntegrateWise surface, every other app
 * reuses that same connection — there is never a second OAuth grant for the
 * same provider.
 */

export async function GET(request: Request) {
  const actor = await resolveActor(request)
  if (!actor) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  return NextResponse.json({ connections: listConnections(actor.tenantId) })
}

export async function POST(request: Request) {
  const actor = await resolveActor(request)
  if (!actor) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  if (actor.profile === 'guest') {
    return NextResponse.json(
      { error: 'Your profile cannot connect apps' },
      { status: 403 },
    )
  }

  let body: { provider?: unknown; appId?: unknown }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const provider =
    typeof body.provider === 'string' ? body.provider.toLowerCase().trim() : ''
  if (!provider) {
    return NextResponse.json({ error: 'provider is required' }, { status: 400 })
  }
  if (!isConnectorEnabled(provider)) {
    return NextResponse.json(
      { error: `Connector "${provider}" is not enabled for this workspace` },
      { status: 422 },
    )
  }

  const appId = typeof body.appId === 'string' && body.appId ? body.appId : 'platform'
  const config = getConnectorConfig(provider)

  const connection = upsertConnection({
    provider,
    tenantId: actor.tenantId,
    status: 'connected',
    authType: config?.authType === 'api-key' ? 'api-key' : 'oauth',
    connectedBy: actor.userId,
    connectedAt: new Date().toISOString(),
    usedByApps: [appId],
    scopes: config?.features ?? [],
    metadata: {},
  })

  return NextResponse.json({ connection }, { status: 201 })
}
