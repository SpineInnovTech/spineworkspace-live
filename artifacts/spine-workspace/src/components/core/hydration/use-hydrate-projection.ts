'use client'

/**
 * Re-export from the real projection hydration hook.
 *
 * The L1 domain views import from this path (@/components/core/hydration/).
 * The real implementation lives at @/lib/hooks/use-hydrate-projection and
 * reads from ProjectionDataContext provided by DomainViewShell.
 *
 * This file bridges the two import paths so domain views get real data
 * when rendered inside the projection pipeline.
 */

export {
  useHydrateProjection,
  useHydrateDomainTable,
  useSpineProjection,
  useProjectionPayload,
  ProjectionDataProvider,
  projectionEntityPlural,
} from '@/lib/hooks/use-hydrate-projection'
