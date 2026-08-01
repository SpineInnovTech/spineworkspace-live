import { NextResponse } from 'next/server'

import { API_KEY_SCOPES, createApiKey, getApiKeys } from '@/lib/server/api-keys'
import { resolveActor } from '@/lib/server/session'

export async function GET(request: Request) {
  const actor = await resolveActor(request)
  if (!actor) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const keys = getApiKeys(actor.tenantId).map((key) => ({
    id: key.id,
    name: key.name,
    prefix: key.prefix,
    scopes: key.scopes,
    createdBy: key.createdBy,
    createdAt: key.createdAt,
    lastUsedAt: key.lastUsedAt,
    revokedAt: key.revokedAt,
  }))

  return NextResponse.json({ keys, availableScopes: API_KEY_SCOPES })
}

export async function POST(request: Request) {
  const actor = await resolveActor(request)
  if (!actor) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  if (actor.profile === 'guest' || actor.profile === 'analyst') {
    return NextResponse.json(
      { error: 'Your profile cannot create API keys' },
      { status: 403 },
    )
  }

  let body: { name?: unknown; scopes?: unknown; environment?: unknown }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const name = typeof body.name === 'string' ? body.name.trim() : ''
  if (!name) {
    return NextResponse.json({ error: 'Key name is required' }, { status: 400 })
  }

  const scopes = Array.isArray(body.scopes)
    ? body.scopes.filter((scope): scope is string => typeof scope === 'string')
    : []
  const environment = body.environment === 'test' ? 'test' : 'live'

  const { record, plaintext } = createApiKey({
    tenantId: actor.tenantId,
    name,
    scopes,
    createdBy: actor.userId,
    environment,
  })

  return NextResponse.json(
    {
      key: {
        id: record.id,
        name: record.name,
        prefix: record.prefix,
        scopes: record.scopes,
        createdAt: record.createdAt,
      },
      // Shown exactly once — the plaintext is never persisted.
      plaintext,
    },
    { status: 201 },
  )
}
