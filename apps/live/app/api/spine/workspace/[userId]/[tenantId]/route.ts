/**
 * GET /api/spine/workspace/[userId]/[tenantId]
 *
 * Fetches or creates workspace for user in tenant.
 * Called during activation after user signs in.
 *
 * Response:
 *   { id, tenantId, userId, name, role, domain, connectors }
 */

import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'

const GATEWAY_URL = process.env.GATEWAY_URL || 'https://gateway.integratewise.workers.dev'

export async function GET(
  _request: NextRequest,
  { params }: { params: { userId: string; tenantId: string } }
) {
  const { userId: authedUserId } = await auth()

  if (!authedUserId) {
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401 }
    )
  }

  const { userId, tenantId } = params

  if (authedUserId !== userId) {
    return NextResponse.json(
      { error: 'Cannot access another user\u0027s workspace' },
      { status: 403 }
    )
  }

  try {
    const response = await fetch(
      `${GATEWAY_URL}/spine/workspace/${userId}/${tenantId}`,
      {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${process.env.GATEWAY_TOKEN || ''}`,
          'X-User-ID': userId,
          'X-Tenant-ID': tenantId,
        },
      }
    )

    if (response.status === 404) {
      // Workspace doesn't exist — return default
      return NextResponse.json(
        {
          id: `wsp_${userId}_${tenantId}`,
          tenantId,
          userId,
          name: 'My Workspace',
          role: 'member',
          domain: 'personal',
          connectors: {},
        },
        { status: 200 }
      )
    }

    if (!response.ok) {
      throw new Error(`Spine error: ${response.statusText}`)
    }

    const workspace = await response.json()
    return NextResponse.json(workspace, { status: 200 })
  } catch (error) {
    console.error('[v0] Workspace fetch error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch workspace' },
      { status: 500 }
    )
  }
}
