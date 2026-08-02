import { NextResponse } from 'next/server'

import type {
  WorkspaceDiscoveryProjection,
  WorkspaceCapability,
  WorkspaceConnectorSummary,
  WorkspaceNavigationItem,
} from '@integratewise/projection-contracts'
import { createTraceId } from '@integratewise/projection-contracts'

import { resolveActor } from '@/lib/server/session'
import { listConnections } from '@/lib/server/store'
import { getConfig } from '@/lib/env'

export const dynamic = 'force-dynamic'
export const revalidate = 0

const NO_STORE = { 'Cache-Control': 'private, no-store', Vary: 'Cookie' } as const

/**
 * GET /api/v1/workspace/discovery
 *
 * The canonical first browser read per the IntegrateWise architecture.
 * Every surface — platform Workbench, MCP channel fallback, plugin host —
 * calls this endpoint after Clerk authentication to resolve the acting user's
 * tenant, workspace, role, entitlements, capabilities, connected providers
 * and server-authoritative navigation.
 *
 * Contract version: 1.0
 * Consumer obligation: reject unknown schemaVersion major versions.
 * Cache: private, no-store — freshness is governed by `freshUntil`.
 *
 * TODO (Phase 3): Validate Clerk JWT header and resolve canonical user from
 * Neon `users` + `memberships` tables rather than the session cookie fallback.
 * TODO (Phase 3): Resolve entitlements from the Tenancy service.
 * TODO (Phase 4): Expose MCP tool availability as a capability entry.
 */
export async function GET(request: Request) {
  const actor = await resolveActor(request)
  if (!actor) {
    return NextResponse.json(
      { error: 'Unauthorized', schemaVersion: '1.0' },
      { status: 401, headers: NO_STORE },
    )
  }

  const config = getConfig()
  const connections = listConnections(actor.tenantId)

  // Build server-authoritative navigation from the profile route config.
  const navigation: WorkspaceNavigationItem[] = [
    { id: 'home', label: 'Home', href: '/', icon: 'Home', profiles: [], enabled: true, badge: null },
    { id: 'my-work', label: 'My Work', href: '/my-work', icon: 'LayoutDashboard', profiles: ['operator', 'integrator', 'admin'], enabled: config.features.workbench, badge: null },
    { id: 'network', label: 'Network', href: '/network', icon: 'Network', profiles: ['operator', 'integrator', 'admin'], enabled: config.features.marketplace, badge: null },
    { id: 'marketplace', label: 'Marketplace', href: '/marketplace', icon: 'Store', profiles: ['operator', 'integrator', 'admin', 'analyst', 'guest'], enabled: config.features.marketplace, badge: null },
    { id: 'governance', label: 'Governance', href: '/governance', icon: 'ShieldCheck', profiles: ['operator', 'admin'], enabled: config.features.governance, badge: null },
    { id: 'admin', label: 'Admin', href: '/admin', icon: 'Settings', profiles: ['admin'], enabled: true, badge: null },
  ].filter((item) =>
    item.profiles.length === 0 || item.profiles.includes(actor.profile),
  )

  // Build capabilities from feature flags and profile permissions.
  const capabilities: WorkspaceCapability[] = [
    {
      id: 'workbench',
      label: 'Workbench',
      enabled: config.features.workbench && actor.profile !== 'guest',
      reason: !config.features.workbench ? 'feature-flag' : actor.profile === 'guest' ? 'role' : undefined,
    },
    {
      id: 'marketplace',
      label: 'Marketplace',
      enabled: config.features.marketplace,
      reason: !config.features.marketplace ? 'feature-flag' : undefined,
    },
    {
      id: 'governance',
      label: 'Governance',
      enabled: config.features.governance && ['operator', 'admin'].includes(actor.profile),
      reason: !config.features.governance ? 'feature-flag' : !['operator', 'admin'].includes(actor.profile) ? 'role' : undefined,
    },
    {
      id: 'mcp',
      label: 'MCP Channel',
      enabled: config.features.mcp,
      reason: !config.features.mcp ? 'feature-flag' : undefined,
    },
    {
      id: 'twin-agent',
      label: 'Twin Agent',
      enabled: config.features.twinAgent && actor.profile !== 'guest',
      reason: !config.features.twinAgent ? 'feature-flag' : actor.profile === 'guest' ? 'role' : undefined,
    },
  ]

  // Map platform connections to discovery connector summaries.
  const enabledProviders = config.connectors.enabledConnectors
  const connectedProviders = new Map(connections.map((c) => [c.provider, c]))

  const connectors: WorkspaceConnectorSummary[] = enabledProviders.map((provider) => {
    const conn = connectedProviders.get(provider)
    return {
      provider,
      status: conn
        ? (conn.status as WorkspaceConnectorSummary['status'])
        : 'not-connected',
      reuseEligible: conn?.status === 'connected',
      lastSyncAt: null, // TODO Phase 3: resolve from Integration Manager
    }
  })

  // freshUntil: 5 minutes from now (Workbench must re-fetch after this).
  const freshUntil = new Date(Date.now() + 5 * 60 * 1000).toISOString()

  const projection: WorkspaceDiscoveryProjection = {
    schemaVersion: '1.0',
    tenantId: actor.tenantId,
    workspaceId: process.env.NEXT_PUBLIC_WORKSPACE_ID ?? actor.tenantId,
    userId: actor.userId,
    role: actor.profile === 'admin' ? 'admin' : actor.profile === 'operator' ? 'owner' : actor.profile === 'integrator' ? 'member' : actor.profile === 'analyst' ? 'analyst' : 'guest',
    profile: actor.profile,
    // TODO Phase 3: resolve from Tenancy service
    entitlement: 'growth',
    navigation,
    capabilities,
    connectors,
    freshUntil,
    // TODO Phase 3: real sequence from Projection Engine
    sequence: 0,
    traceId: createTraceId(),
  }

  return NextResponse.json(projection, { headers: NO_STORE })
}
