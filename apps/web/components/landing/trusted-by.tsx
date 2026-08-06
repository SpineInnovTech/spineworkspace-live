'use client'

// Brand logos sourced from theSVG.org — review each brand's trademark policy before commercial use.
const connectors: { name: string; slug: string; variant: string }[] = [
  { name: 'Salesforce',    slug: 'salesforce',    variant: 'default' },
  { name: 'HubSpot',       slug: 'hubspot',       variant: 'default' },
  { name: 'Slack',         slug: 'slack',         variant: 'default' },
  { name: 'GitHub',        slug: 'github',        variant: 'default' },
  { name: 'Stripe',        slug: 'stripe',        variant: 'default' },
  { name: 'Notion',        slug: 'notion',        variant: 'default' },
  { name: 'Jira',          slug: 'jira',          variant: 'default' },
  { name: 'Linear',        slug: 'linear',        variant: 'default' },
  { name: 'Zendesk',       slug: 'zendesk',       variant: 'default' },
  { name: 'Vercel',        slug: 'vercel',        variant: 'default' },
  { name: 'Intercom',      slug: 'intercom',      variant: 'default' },
  { name: 'Datadog',       slug: 'datadog',       variant: 'default' },
  { name: 'Okta',          slug: 'okta',          variant: 'default' },
  { name: 'Asana',         slug: 'asana',         variant: 'default' },
  { name: 'Greenhouse',    slug: 'greenhouse',    variant: 'default' },
  { name: 'QuickBooks',    slug: 'quickbooks',    variant: 'default' },
  { name: 'Mixpanel',      slug: 'mixpanel',      variant: 'default' },
  { name: 'Sentry',        slug: 'sentry',        variant: 'default' },
]

function logoUrl(slug: string, variant: string) {
  return `https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/${slug}/${variant}.svg`
}

function LogoItem({ name, slug, variant }: { name: string; slug: string; variant: string }) {
  return (
    <div className="flex items-center gap-2.5 flex-shrink-0 px-5">
      <img
        src={logoUrl(slug, variant)}
        alt={name}
        width={24}
        height={24}
        className="h-6 w-6 object-contain opacity-60 grayscale hover:opacity-100 hover:grayscale-0 transition-all duration-300"
        loading="lazy"
      />
      <span className="text-sm font-medium text-muted-foreground/60 hover:text-muted-foreground transition-colors whitespace-nowrap">
        {name}
      </span>
    </div>
  )
}

export function TrustedBy() {
  return (
    <section className="py-14 bg-background border-b border-border overflow-hidden">
      <div className="max-w-6xl mx-auto px-6 mb-8">
        <p className="text-center text-xs font-semibold text-muted-foreground uppercase tracking-widest">
          Connect the systems that already run your business
        </p>
      </div>

      {/* Marquee track — duplicated for seamless loop */}
      <div className="relative">
        {/* Left fade */}
        <div className="pointer-events-none absolute left-0 top-0 h-full w-24 z-10 bg-gradient-to-r from-background to-transparent" />
        {/* Right fade */}
        <div className="pointer-events-none absolute right-0 top-0 h-full w-24 z-10 bg-gradient-to-l from-background to-transparent" />

        <div className="flex animate-marquee">
          {/* First set */}
          {connectors.map((c) => (
            <LogoItem key={`a-${c.slug}`} {...c} />
          ))}
          {/* Duplicate for seamless loop */}
          {connectors.map((c) => (
            <LogoItem key={`b-${c.slug}`} {...c} />
          ))}
        </div>
      </div>
    </section>
  )
}
