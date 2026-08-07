import type { ProjectionManifest } from '../types'

export const marketing: ProjectionManifest = {
  id: 'marketing',
  host: 'marketing',
  name: 'Marketing',
  description: 'Marketing workspace — campaigns, content, analytics',
  icon: 'Megaphone',
  color: '#F59E0B',
  views: [
    { id: 'campaigns', label: 'Campaigns', path: 'campaigns', icon: 'Send', kind: 'board', entity: 'campaign', description: 'Active and planned campaigns' },
    { id: 'content', label: 'Content', path: 'content', icon: 'FileText', kind: 'table', entity: 'content_asset', description: 'Content library and assets' },
    { id: 'marketing-calendar', label: 'Marketing Calendar', path: 'marketing-calendar', icon: 'Calendar', kind: 'calendar', entity: 'marketing_event', description: 'Marketing calendar and timeline' },
    { id: 'analytics', label: 'Analytics', path: 'analytics', icon: 'BarChart3', kind: 'dashboard', entity: 'marketing_metric', description: 'Campaign performance metrics' },
    { id: 'audiences', label: 'Audiences', path: 'audiences', icon: 'Users', kind: 'table', entity: 'audience', description: 'Audience segments and targeting' },
    { id: 'launches', label: 'Product Launches', path: 'launches', icon: 'Rocket', kind: 'board', entity: 'launch', description: 'Launch planning and execution' },
  ],
  skills: [
    { id: 'content-brief', label: 'Content Brief', capabilityRef: 'twin.content-brief', description: 'Generate content briefs from strategy' },
    { id: 'campaign-analysis', label: 'Campaign Analysis', capabilityRef: 'twin.campaign-analysis', description: 'Analyze campaign performance' },
  ],
  agents: [
    { id: 'marketing-twin', label: 'Marketing Twin', capabilityRef: 'twin.marketing', description: 'Marketing intelligence and insights' },
  ],
  workflows: [
    { id: 'campaign-launch', label: 'Campaign Launch', trigger: 'manual', description: 'Campaign launch checklist workflow' },
    { id: 'content-review', label: 'Content Review', trigger: 'event', description: 'Content approval workflow' },
  ],
  capabilityRefs: ['marketing.*', 'analytics.*', 'email.*'],
  roleRules: ['marketing', 'content', 'demand-gen', 'vp-marketing', 'cmo'],
  industryRules: [],
}
