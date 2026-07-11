/**
 * GET /api/spine/tenant/[id]
 *
 * Fetches tenant context from Spine via gateway.
 * Returns: tenant name, domains, connectors, default domain
 *
 * Flow: landing page → discovers tenant
 */

import { NextRequest, NextResponse } from 'next/server'

const GATEWAY_URL = process.env.GATEWAY_URL || 'https://gateway.integratewise.workers.dev'

export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  const tenantId = params.id

  if (!tenantId) {
    return NextResponse.json(
      { error: 'Tenant ID is required' },
      { status: 400 }
    )
  }

  try {
    const response = await fetch(`${GATEWAY_URL}/spine/tenant/${tenantId}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${process.env.GATEWAY_TOKEN || ''}`,
        'Content-Type': 'application/json',
      },
    })

    if (!response.ok) {
      if (response.status === 404) {
        // Tenant not found in Spine — create a default context
        return NextResponse.json(
          {
            id: tenantId,
            name: `Tenant ${tenantId}`,
            domains: ['personal', 'revenue', 'csm', 'finance', 'operations'],
            connectors: [],
            defaultDomain: 'personal',
          },
          { status: 200 }
        )
      }
      throw new Error(`Spine error: ${response.statusText}`)
    }

    const data = await response.json()
    return NextResponse.json(data, { status: 200 })
  } catch (error) {
    console.error('[v0] Spine tenant fetch error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch tenant context' },
      { status: 500 }
    )
  }
}
