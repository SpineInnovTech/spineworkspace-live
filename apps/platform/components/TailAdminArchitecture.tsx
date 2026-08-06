'use client'

import { useState } from 'react'
import { ChevronDown, Server, Database, Shield, Zap, Cloud, Code, Workflow } from 'lucide-react'

// CDN Logo URLs for SaaS/Products
const LOGOS = {
  vercel: 'https://cdn.worldvectorlogo.com/logos/vercel-2.svg',
  nextjs: 'https://cdn.worldvectorlogo.com/logos/nextjs-3.svg',
  react: 'https://cdn.worldvectorlogo.com/logos/react-2.svg',
  typescript: 'https://cdn.worldvectorlogo.com/logos/typescript.svg',
  tailwind: 'https://cdn.worldvectorlogo.com/logos/tailwindcss.svg',
  postgresql: 'https://cdn.worldvectorlogo.com/logos/postgresql.svg',
  github: 'https://cdn.worldvectorlogo.com/logos/github-icon-2.svg',
  slack: 'https://cdn.worldvectorlogo.com/logos/slack-2.svg',
  sentry: 'https://cdn.worldvectorlogo.com/logos/sentry.svg',
  okta: 'https://cdn.worldvectorlogo.com/logos/okta-1.svg',
  salesforce: 'https://cdn.worldvectorlogo.com/logos/salesforce-2.svg',
  langchain: 'https://cdn.worldvectorlogo.com/logos/langchain.svg',
  dbt: 'https://cdn.worldvectorlogo.com/logos/dbt.svg',
  anthropic: 'https://cdn.worldvectorlogo.com/logos/anthropic.svg',
}

interface ServiceCardProps {
  title: string
  description: string
  icon: React.ReactNode
  items: Array<{ name: string; logo?: string; status: 'active' | 'healthy' | 'degraded' }>
  expanded: boolean
  onToggle: () => void
}

function ServiceCard({ title, description, icon, items, expanded, onToggle }: ServiceCardProps) {
  const statusColors = {
    active: 'bg-blue-500/10 text-blue-400 ring-blue-400/20',
    healthy: 'bg-emerald-500/10 text-emerald-400 ring-emerald-400/20',
    degraded: 'bg-amber-500/10 text-amber-400 ring-amber-400/20',
  }

  return (
    <div className="rounded-lg border border-border bg-card p-4 hover:border-primary/50 transition-colors">
      <button
        onClick={onToggle}
        className="w-full flex items-start justify-between gap-4 text-left"
      >
        <div className="flex items-start gap-3 flex-1">
          <div className="mt-1 text-primary">{icon}</div>
          <div className="flex-1">
            <h3 className="font-semibold text-foreground">{title}</h3>
            <p className="text-xs text-muted-foreground mt-1">{description}</p>
          </div>
        </div>
        <ChevronDown
          className={`h-4 w-4 text-muted-foreground transition-transform ${expanded ? 'rotate-180' : ''}`}
        />
      </button>

      {expanded && (
        <div className="mt-4 space-y-3 border-t border-border/50 pt-4">
          {items.map((item, idx) => (
            <div key={idx} className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 flex-1 min-w-0">
                {item.logo && (
                  <img
                    src={item.logo}
                    alt={item.name}
                    className="h-5 w-5 object-contain flex-shrink-0"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none'
                    }}
                  />
                )}
                <span className="text-sm text-foreground truncate">{item.name}</span>
              </div>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-xs font-medium ring-1 whitespace-nowrap ${statusColors[item.status]}`}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-current" />
                {item.status === 'active' ? 'Active' : item.status === 'healthy' ? 'Healthy' : 'Degraded'}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export function TailAdminArchitecture() {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    frontend: true,
    backend: true,
    integrations: true,
    security: true,
    marketplaces: true,
    infrastructure: true,
  })

  const toggleSection = (key: string) => {
    setExpanded((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">TailAdmin Architecture</h1>
          <p className="text-muted-foreground mt-2">Complete monorepo structure with integrated services and SaaS platforms</p>
        </div>

        {/* Architecture Layers */}
        <div className="space-y-6">
          {/* Frontend Layer */}
          <div>
            <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
              <Code className="h-5 w-5 text-primary" />
              Frontend Applications
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <ServiceCard
                title="Admin Dashboard"
                description="Full-featured admin interface with tables, analytics, and settings"
                icon={<Server className="h-5 w-5" />}
                items={[
                  { name: 'Next.js 16', logo: LOGOS.nextjs, status: 'active' },
                  { name: 'React 19', logo: LOGOS.react, status: 'active' },
                  { name: 'TypeScript', logo: LOGOS.typescript, status: 'active' },
                  { name: 'Tailwind CSS', logo: LOGOS.tailwind, status: 'active' },
                ]}
                expanded={expanded.frontend}
                onToggle={() => toggleSection('frontend')}
              />
              <ServiceCard
                title="Platform Console"
                description="Resource management and control plane interface"
                icon={<Cloud className="h-5 w-5" />}
                items={[
                  { name: 'PlatformConsole Component', status: 'healthy' },
                  { name: 'DataTable Component', status: 'healthy' },
                  { name: 'Real-time Status Tracking', status: 'active' },
                ]}
                expanded={expanded.frontend}
                onToggle={() => toggleSection('frontend')}
              />
            </div>
          </div>

          {/* Backend Layer */}
          <div>
            <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
              <Database className="h-5 w-5 text-primary" />
              Backend Services
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <ServiceCard
                title="Data Layer"
                description="Database and data management"
                icon={<Database className="h-5 w-5" />}
                items={[
                  { name: 'PostgreSQL', logo: LOGOS.postgresql, status: 'healthy' },
                  { name: 'Mock Data System', status: 'active' },
                  { name: 'Data Types & Schemas', status: 'healthy' },
                ]}
                expanded={expanded.backend}
                onToggle={() => toggleSection('backend')}
              />
              <ServiceCard
                title="API & Utilities"
                description="Core utilities and helper functions"
                icon={<Zap className="h-5 w-5" />}
                items={[
                  { name: 'Utils Library', status: 'healthy' },
                  { name: 'Class Merge (cn)', status: 'active' },
                  { name: 'Data Mocking', status: 'active' },
                ]}
                expanded={expanded.backend}
                onToggle={() => toggleSection('backend')}
              />
            </div>
          </div>

          {/* Integrations */}
          <div>
            <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
              <Workflow className="h-5 w-5 text-primary" />
              Integrations & Source Control
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <ServiceCard
                title="Version Control"
                description="Source control and repository management"
                icon={<Code className="h-5 w-5" />}
                items={[
                  { name: 'GitHub', logo: LOGOS.github, status: 'active' },
                  { name: 'Git Workflows', status: 'healthy' },
                ]}
                expanded={expanded.integrations}
                onToggle={() => toggleSection('integrations')}
              />
              <ServiceCard
                title="Deployment & Hosting"
                description="CI/CD and deployment infrastructure"
                icon={<Cloud className="h-5 w-5" />}
                items={[
                  { name: 'Vercel', logo: LOGOS.vercel, status: 'healthy' },
                  { name: 'Automated Deployments', status: 'active' },
                ]}
                expanded={expanded.integrations}
                onToggle={() => toggleSection('integrations')}
              />
            </div>
          </div>

          {/* Security */}
          <div>
            <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" />
              Security & Authentication
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <ServiceCard
                title="Auth & SSO"
                description="Authentication and identity management"
                icon={<Shield className="h-5 w-5" />}
                items={[
                  { name: 'Okta SSO', logo: LOGOS.okta, status: 'active' },
                  { name: 'Enterprise SAML', status: 'healthy' },
                  { name: 'OAuth 2.0', status: 'active' },
                ]}
                expanded={expanded.security}
                onToggle={() => toggleSection('security')}
              />
              <ServiceCard
                title="Observability"
                description="Monitoring and error tracking"
                icon={<Zap className="h-5 w-5" />}
                items={[
                  { name: 'Sentry', logo: LOGOS.sentry, status: 'healthy' },
                  { name: 'Error Tracking', status: 'active' },
                ]}
                expanded={expanded.security}
                onToggle={() => toggleSection('security')}
              />
            </div>
          </div>

          {/* Marketplaces */}
          <div>
            <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
              <Code className="h-5 w-5 text-primary" />
              Marketplaces & Connectors
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <ServiceCard
                title="Connector Marketplace"
                description="Data and API connectors"
                icon={<Server className="h-5 w-5" />}
                items={[
                  { name: 'Salesforce Connector', logo: LOGOS.salesforce, status: 'active' },
                  { name: 'Slack Connector', logo: LOGOS.slack, status: 'healthy' },
                  { name: 'Custom Connectors', status: 'active' },
                ]}
                expanded={expanded.marketplaces}
                onToggle={() => toggleSection('marketplaces')}
              />
              <ServiceCard
                title="Plugin Marketplace"
                description="AI frameworks and extensions"
                icon={<Zap className="h-5 w-5" />}
                items={[
                  { name: 'LangChain Plugin', logo: LOGOS.langchain, status: 'active' },
                  { name: 'dbt Plugin', logo: LOGOS.dbt, status: 'healthy' },
                  { name: 'Custom Plugins', status: 'active' },
                ]}
                expanded={expanded.marketplaces}
                onToggle={() => toggleSection('marketplaces')}
              />
              <ServiceCard
                title="MCP Marketplace"
                description="Model Context Protocol servers"
                icon={<Code className="h-5 w-5" />}
                items={[
                  { name: 'Claude MCP', logo: LOGOS.anthropic, status: 'active' },
                  { name: 'Community Tools', status: 'healthy' },
                  { name: 'Custom MCPs', status: 'active' },
                ]}
                expanded={expanded.marketplaces}
                onToggle={() => toggleSection('marketplaces')}
              />
            </div>
          </div>

          {/* Infrastructure */}
          <div>
            <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
              <Cloud className="h-5 w-5 text-primary" />
              Infrastructure & DevOps
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <ServiceCard
                title="Notifications & Communication"
                description="Incident and deployment alerts"
                icon={<Workflow className="h-5 w-5" />}
                items={[
                  { name: 'Slack Notifications', logo: LOGOS.slack, status: 'active' },
                  { name: 'Webhook Delivery', status: 'healthy' },
                  { name: 'Channel Routing', status: 'active' },
                ]}
                expanded={expanded.infrastructure}
                onToggle={() => toggleSection('infrastructure')}
              />
              <ServiceCard
                title="API Keys & Sessions"
                description="Access control and credential management"
                icon={<Shield className="h-5 w-5" />}
                items={[
                  { name: 'API Key Management', status: 'healthy' },
                  { name: 'Session Tracking', status: 'active' },
                  { name: '2FA Support', status: 'active' },
                ]}
                expanded={expanded.infrastructure}
                onToggle={() => toggleSection('infrastructure')}
              />
            </div>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-4 bg-card border border-border rounded-lg p-6">
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wide">Applications</p>
            <p className="text-2xl font-bold text-foreground mt-2">3</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wide">Services</p>
            <p className="text-2xl font-bold text-foreground mt-2">12+</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wide">Integrations</p>
            <p className="text-2xl font-bold text-foreground mt-2">15+</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wide">Status</p>
            <p className="text-2xl font-bold text-emerald-400 mt-2">Healthy</p>
          </div>
        </div>
      </div>
    </div>
  )
}
