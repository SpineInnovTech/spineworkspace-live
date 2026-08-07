import type { ProjectionManifest } from '../types'

export const campaigns: ProjectionManifest = {
  id: 'campaigns',
  host: 'campaigns',
  name: 'Campaigns',
  description: 'Campaigns workspace — campaign execution, tracking, optimization',
  icon: 'Send',
  color: '#F59E0B',
  views: [
    { id: 'active-campaigns', label: 'Active Campaigns', path: 'active-campaigns', icon: 'Send', kind: 'board', entity: 'campaign', description: 'Running campaigns' },
    { id: 'campaign-builder', label: 'Campaign Builder', path: 'campaign-builder', icon: 'Plus', kind: 'canvas', entity: 'campaign', description: 'Create new campaigns' },
    { id: 'audience', label: 'Audience', path: 'audience', icon: 'Users', kind: 'table', entity: 'audience', description: 'Audience segments' },
    { id: 'performance', label: 'Performance', path: 'performance', icon: 'BarChart3', kind: 'dashboard', entity: 'campaign_metric', description: 'Campaign analytics' },
  ],
  skills: [
    { id: 'campaign-optimize', label: 'Campaign Optimization', capabilityRef: 'twin.campaign-optimize', description: 'Optimize campaign targeting and messaging' },
  ],
  agents: [
    { id: 'campaign-twin', label: 'Campaign Twin', capabilityRef: 'twin.campaign', description: 'Campaign intelligence and optimization' },
  ],
  workflows: [
    { id: 'campaign-approval', label: 'Campaign Approval', trigger: 'manual', description: 'Campaign launch approval' },
    { id: 'ab-test', label: 'A/B Test', trigger: 'event', description: 'A/B test result evaluation' },
  ],
  capabilityRefs: ['marketing.*', 'email.*'],
  roleRules: ['campaigns', 'demand-gen', 'marketing'],
  industryRules: [],
}
