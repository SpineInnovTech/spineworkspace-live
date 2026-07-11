/**
 * POST /api/spine/workspace
 *
 * Creates a new workspace for a user in a tenant.
 * Called during activation when user signs in for first time.
 *
 * Request:
 *   { tenantId, userId, domain }
 *
 * Response:
 *   { id, tenantId, userId, name, role, domain, connectors }
 */

import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'

const GATEWAY_URL = process.env.GATEWAY_URL || 'https://gateway.integratewise.workers.dev'

export async function POST(request: NextRequest) {
  const { userId } = await auth()

  if (!userId) {
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401 }
    )
  }

  try {
    const { tenantId, domain } = await request.json()

    if (!tenantId || !domain) {
      return NextResponse.json(
        { error: 'tenantId and domain are required' },
        { status: 400 }
      )
    }

    // Call gateway to create workspace in Spine
    const response = await fetch(`${GATEWAY_URL}/spine/workspace`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.GATEWAY_TOKEN || ''}`,
        'Content-Type': 'application/json',
        'X-User-ID': userId,
        'X-Tenant-ID': tenantId,
      },
      body: JSON.stringify({
        userId,
        tenantId,
        domain,
        name: `${domain} Workspace`,
        role: 'member',
      }),
    })

    if (!response.ok) {
      console.error('[v0] Spine workspace create error:', response.statusText)
      throw new Error(`Spine error: ${response.statusText}`)
    }

    const workspace = await response.json()
    return NextResponse.json(workspace, { status: 201 })
  } catch (error) {
    console.error('[v0] Workspace creation error:', error)
    return NextResponse.json(
      { error: 'Failed to create workspace' },
      { status: 500 }
    )
  }
}
