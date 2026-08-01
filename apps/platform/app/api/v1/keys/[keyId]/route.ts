import { NextResponse } from 'next/server'

import { revoke } from '@/lib/server/api-keys'
import { resolveActor } from '@/lib/server/session'

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ keyId: string }> },
) {
  const actor = await resolveActor(request)
  if (!actor) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  if (actor.profile === 'guest' || actor.profile === 'analyst') {
    return NextResponse.json(
      { error: 'Your profile cannot revoke API keys' },
      { status: 403 },
    )
  }

  const { keyId } = await params
  const revoked = revoke(actor.tenantId, keyId)
  if (!revoked) {
    return NextResponse.json({ error: 'Key not found' }, { status: 404 })
  }

  return NextResponse.json({ ok: true })
}
