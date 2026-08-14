import { VercelMarketplaceGrid } from '@/components/marketplace/vercel-marketplace-grid'
import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Vercel Marketplace | Platform',
  description: 'Browse and connect Vercel marketplace integrations',
}

export default function MarketplacePage() {
  return (
    <main className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border/50 bg-card/50 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-6 py-12 sm:py-16">
          <div className="max-w-2xl">
            <h1 className="text-4xl font-bold tracking-tight mb-2">
              Vercel Marketplace
            </h1>
            <p className="text-lg text-muted-foreground">
              Browse and integrate services from the Vercel ecosystem. All
              connectors are projections from Vercel's marketplace.
            </p>
          </div>
        </div>
      </div>

      {/* Featured Section */}
      <section className="border-b border-border/50 bg-gradient-to-b from-card/50 to-background">
        <div className="mx-auto max-w-7xl px-6 py-12">
          <h2 className="text-2xl font-bold mb-6">Featured Integrations</h2>
          <VercelMarketplaceGrid featured limit={6} />
        </div>
      </section>

      {/* All Integrations */}
      <section>
        <div className="mx-auto max-w-7xl px-6 py-12">
          <h2 className="text-2xl font-bold mb-6">All Integrations</h2>
          <VercelMarketplaceGrid limit={50} />
        </div>
      </section>

      {/* Info Section */}
      <section className="border-t border-border/50 bg-card/50 py-12">
        <div className="mx-auto max-w-3xl px-6">
          <h2 className="text-xl font-bold mb-4">About Projections</h2>
          <p className="text-muted-foreground mb-4">
            These connectors are{' '}
            <span className="font-semibold">projections from Vercel's marketplace</span>.
            The platform doesn't own these integrations—it displays them as available
            connectors that can be configured and used within the system.
          </p>
          <p className="text-muted-foreground text-sm">
            To learn more about each integration, visit the official documentation or
            the Vercel marketplace website.
          </p>
        </div>
      </section>
    </main>
  )
}
