/**
 * Vercel Marketplace Grid
 *
 * Displays projected Vercel marketplace connectors as available integrations.
 * These are read-only projections from Vercel's marketplace—the platform
 * does not own these connectors.
 */

import { Suspense } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  getVercelMarketplaceConnectors,
  getFeaturedMarketplaceConnectors,
  type ProjectedConnector,
} from '@/lib/vercel-marketplace-projection'
import Link from 'next/link'
import { ExternalLink, CheckCircle2 } from 'lucide-react'

interface MarketplaceGridProps {
  featured?: boolean
  category?: string
  limit?: number
}

async function MarketplaceGridContent({
  featured = false,
  category,
  limit = 12,
}: MarketplaceGridProps) {
  let connectors: ProjectedConnector[] = []

  if (featured) {
    connectors = await getFeaturedMarketplaceConnectors()
  } else if (category) {
    connectors = await getVercelMarketplaceConnectors()
    connectors = connectors.filter((c) => c.category === category)
  } else {
    connectors = await getVercelMarketplaceConnectors()
  }

  connectors = connectors.slice(0, limit)

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {connectors.map((connector) => (
        <ConnectorCard key={connector.id} connector={connector} />
      ))}
    </div>
  )
}

function ConnectorCard({ connector }: { connector: ProjectedConnector }) {
  return (
    <div className="group flex flex-col rounded-lg border border-border/50 bg-card p-4 transition-all hover:border-border hover:shadow-sm">
      {/* Header */}
      <div className="mb-3 flex items-start justify-between">
        <div className="flex items-center gap-3">
          {connector.logo && (
            <img
              src={connector.logo}
              alt={connector.name}
              className="h-10 w-10 rounded object-contain"
              loading="lazy"
              crossOrigin="anonymous"
            />
          )}
          <div>
            <h3 className="font-semibold text-sm">{connector.name}</h3>
            {connector.verified && (
              <div className="flex items-center gap-1 mt-1">
                <CheckCircle2 className="h-3 w-3 text-green-600" />
                <span className="text-xs text-muted-foreground">Verified</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Description */}
      <p className="mb-3 flex-1 text-xs text-muted-foreground line-clamp-3">
        {connector.description}
      </p>

      {/* Category & Pricing */}
      <div className="mb-3 flex flex-wrap gap-2">
        <Badge variant="secondary" className="text-xs">
          {connector.category}
        </Badge>
        {connector.pricing && (
          <Badge
            variant="outline"
            className="text-xs"
          >
            {connector.pricing === 'free'
              ? 'Free'
              : connector.pricing === 'paid'
                ? 'Paid'
                : 'Freemium'}
          </Badge>
        )}
      </div>

      {/* Origin Badge */}
      <div className="mb-4">
        <Badge
          variant="outline"
          className="text-xs bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-200 border-blue-200 dark:border-blue-800"
        >
          Vercel Marketplace
        </Badge>
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        {connector.externalUrl && (
          <Button
            asChild
            variant="outline"
            size="sm"
            className="flex-1"
          >
            <Link href={connector.externalUrl} target="_blank">
              <ExternalLink className="h-3 w-3 mr-1" />
              Visit
            </Link>
          </Button>
        )}
        {connector.docUrl && (
          <Button
            asChild
            variant="ghost"
            size="sm"
            className="flex-1"
          >
            <Link href={connector.docUrl} target="_blank">
              Docs
            </Link>
          </Button>
        )}
      </div>
    </div>
  )
}

/**
 * Marketplace Grid with loading state
 */
export function VercelMarketplaceGrid(props: MarketplaceGridProps) {
  return (
    <Suspense fallback={<MarketplaceGridSkeleton count={props.limit || 12} />}>
      <MarketplaceGridContent {...props} />
    </Suspense>
  )
}

function MarketplaceGridSkeleton({ count = 12 }: { count?: number }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="rounded-lg border border-border/50 bg-card p-4 animate-pulse"
        >
          <div className="h-10 w-10 rounded bg-muted mb-3" />
          <div className="h-4 w-3/4 bg-muted rounded mb-2" />
          <div className="h-3 w-full bg-muted rounded mb-3" />
          <div className="h-6 w-20 bg-muted rounded" />
        </div>
      ))}
    </div>
  )
}
