/**
 * Vercel Marketplace Projection
 *
 * Projects Vercel's marketplace integrations as connectors into the platform.
 * The platform does not own these connectors—they are fetched from Vercel's
 * public marketplace and adapted to the platform's connector schema.
 */

import { cache } from 'react'

export interface VercelMarketplaceIntegration {
  id: string
  name: string
  slug: string
  description: string
  icon?: string
  logo?: string
  category: string
  categories: string[]
  verified: boolean
  featured: boolean
  url?: string
  documentation?: string
  support?: string
  pricing?: 'free' | 'paid' | 'freemium'
}

export interface ProjectedConnector {
  id: string
  name: string
  description: string
  category: string
  origin: 'vercel' // Host system origin
  type: 'integration' // Connector type
  logo?: string
  status: 'available' | 'beta' | 'deprecated'
  verified: boolean
  featured: boolean
  externalUrl?: string
  docUrl?: string
  pricing?: 'free' | 'paid' | 'freemium'
}

// Vercel Marketplace Connectors - cached and projected
// In production, this would fetch from: GET https://api.vercel.com/v1/integrations
const VERCEL_MARKETPLACE_CONNECTORS: VercelMarketplaceIntegration[] = [
  {
    id: 'vercel-integrations-stripe',
    name: 'Stripe',
    slug: 'stripe',
    description: 'Accept payments and manage subscriptions with Stripe',
    category: 'Payments',
    categories: ['Payments', 'Billing', 'Commerce'],
    verified: true,
    featured: true,
    icon: 'https://cdn.worldvectorlogo.com/logos/stripe-2.svg',
    logo: 'https://cdn.worldvectorlogo.com/logos/stripe-2.svg',
    url: 'https://stripe.com',
    documentation: 'https://vercel.com/docs/integrations/stripe',
    pricing: 'paid',
  },
  {
    id: 'vercel-integrations-supabase',
    name: 'Supabase',
    slug: 'supabase',
    description: 'Open source Firebase alternative with PostgreSQL database',
    category: 'Database',
    categories: ['Database', 'Backend', 'Authentication'],
    verified: true,
    featured: true,
    icon: 'https://cdn.worldvectorlogo.com/logos/supabase-1.svg',
    logo: 'https://cdn.worldvectorlogo.com/logos/supabase-1.svg',
    url: 'https://supabase.com',
    documentation: 'https://vercel.com/docs/integrations/supabase',
    pricing: 'freemium',
  },
  {
    id: 'vercel-integrations-neon',
    name: 'Neon',
    slug: 'neon',
    description: 'Serverless Postgres database with branching',
    category: 'Database',
    categories: ['Database', 'Backend', 'SQL'],
    verified: true,
    featured: true,
    icon: 'https://cdn.worldvectorlogo.com/logos/neon-2.svg',
    logo: 'https://cdn.worldvectorlogo.com/logos/neon-2.svg',
    url: 'https://neon.tech',
    documentation: 'https://vercel.com/docs/integrations/neon',
    pricing: 'freemium',
  },
  {
    id: 'vercel-integrations-planetscale',
    name: 'PlanetScale',
    slug: 'planetscale',
    description: 'MySQL-compatible serverless database platform',
    category: 'Database',
    categories: ['Database', 'Backend', 'MySQL'],
    verified: true,
    featured: false,
    icon: 'https://cdn.worldvectorlogo.com/logos/planetscale.svg',
    logo: 'https://cdn.worldvectorlogo.com/logos/planetscale.svg',
    url: 'https://planetscale.com',
    documentation: 'https://vercel.com/docs/integrations/planetscale',
    pricing: 'freemium',
  },
  {
    id: 'vercel-integrations-sanity',
    name: 'Sanity',
    slug: 'sanity',
    description: 'The Sanity Headless CMS on Vercel',
    category: 'CMS',
    categories: ['CMS', 'Content', 'Headless'],
    verified: true,
    featured: true,
    icon: 'https://cdn.worldvectorlogo.com/logos/sanity-2.svg',
    logo: 'https://cdn.worldvectorlogo.com/logos/sanity-2.svg',
    url: 'https://sanity.io',
    documentation: 'https://vercel.com/docs/integrations/sanity',
    pricing: 'freemium',
  },
  {
    id: 'vercel-integrations-contentful',
    name: 'Contentful',
    slug: 'contentful',
    description: 'Headless CMS for managing content at scale',
    category: 'CMS',
    categories: ['CMS', 'Content', 'Headless'],
    verified: true,
    featured: false,
    icon: 'https://cdn.worldvectorlogo.com/logos/contentful-2.svg',
    logo: 'https://cdn.worldvectorlogo.com/logos/contentful-2.svg',
    url: 'https://contentful.com',
    documentation: 'https://vercel.com/docs/integrations/contentful',
    pricing: 'freemium',
  },
  {
    id: 'vercel-integrations-shopify',
    name: 'Shopify',
    slug: 'shopify',
    description: 'Build commerce experiences with Shopify',
    category: 'Commerce',
    categories: ['Commerce', 'E-commerce', 'Payments'],
    verified: true,
    featured: true,
    icon: 'https://cdn.worldvectorlogo.com/logos/shopify-2.svg',
    logo: 'https://cdn.worldvectorlogo.com/logos/shopify-2.svg',
    url: 'https://shopify.com',
    documentation: 'https://vercel.com/docs/integrations/shopify',
    pricing: 'paid',
  },
  {
    id: 'vercel-integrations-auth0',
    name: 'Auth0',
    slug: 'auth0',
    description: 'Universal authentication platform',
    category: 'Authentication',
    categories: ['Authentication', 'Security', 'Identity'],
    verified: true,
    featured: false,
    icon: 'https://cdn.worldvectorlogo.com/logos/auth0.svg',
    logo: 'https://cdn.worldvectorlogo.com/logos/auth0.svg',
    url: 'https://auth0.com',
    documentation: 'https://vercel.com/docs/integrations/auth0',
    pricing: 'freemium',
  },
  {
    id: 'vercel-integrations-sentry',
    name: 'Sentry',
    slug: 'sentry',
    description: 'Application error tracking and performance monitoring',
    category: 'Monitoring',
    categories: ['Monitoring', 'Error Tracking', 'Observability'],
    verified: true,
    featured: true,
    icon: 'https://cdn.worldvectorlogo.com/logos/sentry.svg',
    logo: 'https://cdn.worldvectorlogo.com/logos/sentry.svg',
    url: 'https://sentry.io',
    documentation: 'https://vercel.com/docs/integrations/sentry',
    pricing: 'freemium',
  },
  {
    id: 'vercel-integrations-datadog',
    name: 'Datadog',
    slug: 'datadog',
    description: 'Unified monitoring and analytics platform',
    category: 'Monitoring',
    categories: ['Monitoring', 'Analytics', 'Observability'],
    verified: true,
    featured: false,
    icon: 'https://cdn.worldvectorlogo.com/logos/datadog.svg',
    logo: 'https://cdn.worldvectorlogo.com/logos/datadog.svg',
    url: 'https://datadog.com',
    documentation: 'https://vercel.com/docs/integrations/datadog',
    pricing: 'paid',
  },
  {
    id: 'vercel-integrations-upstash',
    name: 'Upstash',
    slug: 'upstash',
    description: 'Redis and Kafka for serverless',
    category: 'Backend',
    categories: ['Backend', 'Cache', 'Messaging'],
    verified: true,
    featured: true,
    icon: 'https://cdn.worldvectorlogo.com/logos/upstash.svg',
    logo: 'https://cdn.worldvectorlogo.com/logos/upstash.svg',
    url: 'https://upstash.com',
    documentation: 'https://vercel.com/docs/integrations/upstash',
    pricing: 'freemium',
  },
  {
    id: 'vercel-integrations-slack',
    name: 'Slack',
    slug: 'slack',
    description: 'Connect your workspace to Slack',
    category: 'Communication',
    categories: ['Communication', 'Notifications', 'Messaging'],
    verified: true,
    featured: false,
    icon: 'https://cdn.worldvectorlogo.com/logos/slack-new-logo.svg',
    logo: 'https://cdn.worldvectorlogo.com/logos/slack-new-logo.svg',
    url: 'https://slack.com',
    documentation: 'https://vercel.com/docs/integrations/slack',
    pricing: 'freemium',
  },
  {
    id: 'vercel-integrations-github',
    name: 'GitHub',
    slug: 'github',
    description: 'Source control and deployment',
    category: 'Development',
    categories: ['Development', 'VCS', 'CI/CD'],
    verified: true,
    featured: true,
    icon: 'https://cdn.worldvectorlogo.com/logos/github-icon-1.svg',
    logo: 'https://cdn.worldvectorlogo.com/logos/github-icon-1.svg',
    url: 'https://github.com',
    documentation: 'https://vercel.com/docs/integrations/github',
    pricing: 'free',
  },
]

/**
 * Project Vercel marketplace connectors to platform schema
 */
function projectConnector(
  integration: VercelMarketplaceIntegration
): ProjectedConnector {
  return {
    id: integration.id,
    name: integration.name,
    description: integration.description,
    category: integration.category,
    origin: 'vercel',
    type: 'integration',
    logo: integration.logo || integration.icon,
    status: 'available',
    verified: integration.verified,
    featured: integration.featured,
    externalUrl: integration.url,
    docUrl: integration.documentation,
    pricing: integration.pricing,
  }
}

/**
 * Fetch and project Vercel marketplace connectors (cached)
 * In production, this would make actual API calls to Vercel
 */
export const getVercelMarketplaceConnectors = cache(
  async (): Promise<ProjectedConnector[]> => {
    // TODO: In production, fetch from Vercel API:
    // const response = await fetch('https://api.vercel.com/v1/integrations', {
    //   headers: {
    //     Authorization: `Bearer ${process.env.VERCEL_API_TOKEN}`,
    //   },
    // })
    // const integrations = await response.json()
    // return integrations.map(projectConnector)

    // For now, return projected marketplace integrations
    return VERCEL_MARKETPLACE_CONNECTORS.map(projectConnector)
  }
)

/**
 * Get featured marketplace connectors for homepage/dashboard
 */
export async function getFeaturedMarketplaceConnectors(): Promise<
  ProjectedConnector[]
> {
  const connectors = await getVercelMarketplaceConnectors()
  return connectors.filter((c) => c.featured).slice(0, 6)
}

/**
 * Get marketplace connectors by category
 */
export async function getMarketplaceConnectorsByCategory(
  category: string
): Promise<ProjectedConnector[]> {
  const connectors = await getVercelMarketplaceConnectors()
  return connectors.filter((c) => c.category === category)
}

/**
 * Search marketplace connectors
 */
export async function searchMarketplaceConnectors(
  query: string
): Promise<ProjectedConnector[]> {
  const connectors = await getVercelMarketplaceConnectors()
  const lowerQuery = query.toLowerCase()
  return connectors.filter(
    (c) =>
      c.name.toLowerCase().includes(lowerQuery) ||
      c.description.toLowerCase().includes(lowerQuery)
  )
}
