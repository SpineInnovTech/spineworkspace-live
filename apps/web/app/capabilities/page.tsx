'use client'

/**
 * Capabilities Demo Page
 * 
 * Showcases the Capability Fabric system end-to-end.
 */

import { Suspense, useEffect, useState } from 'react'
import { CapabilityProvider, initCapabilityFabric, globalRegistry } from '@integratewise/capability-fabric'
import type { CapabilityContext } from '@integratewise/capability-fabric'
import { CapabilityDashboard } from '@/components/capability-shell/capability-dashboard'

function CapabilitiesContent() {
  const [context, setContext] = useState<CapabilityContext | null>(null)
  const [isInitialized, setIsInitialized] = useState(false)

  useEffect(() => {
    // Initialize capability fabric on mount
    initCapabilityFabric(globalRegistry)
    setIsInitialized(true)

    // Create demo context
    const demoContext: CapabilityContext = {
      userId: 'user_demo_12345',
      workspaceId: 'workspace_demo_abcde',
      organizationId: 'org_demo_xyz789',
      spine: {
        currentState: 'active',
        permissions: ['read', 'write', 'admin'],
      },
      twin: {
        userProfile: {
          name: 'Demo User',
          role: 'admin',
        },
      },
      signals: {
        isNewWorkspace: false,
        isNewUser: false,
        dataChanged: false,
      },
    }

    setContext(demoContext)
  }, [])

  if (!isInitialized || !context) {
    return (
      <div className="w-full h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="animate-spin mb-4 text-4xl">⟳</div>
          <p className="text-muted-foreground">Initializing Capability Fabric...</p>
        </div>
      </div>
    )
  }

  return (
    <CapabilityProvider initialRegistry={globalRegistry}>
      <CapabilityDashboard context={context} />
    </CapabilityProvider>
  )
}

export default function CapabilitiesPage() {
  return (
    <Suspense
      fallback={
        <div className="w-full h-screen flex items-center justify-center bg-background">
          <p className="text-muted-foreground">Loading...</p>
        </div>
      }
    >
      <CapabilitiesContent />
    </Suspense>
  )
}
