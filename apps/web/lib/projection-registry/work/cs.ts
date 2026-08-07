import type { ProjectionManifest } from '../types'

export const cs: ProjectionManifest = {
  id: 'cs',
  host: 'cs',
  name: 'Customer Success',
  description: 'Customer Success workspace — account health, retention, expansion',
  icon: 'Heart',
  color: '#10B981',
  views: [
    { id: 'portfolio', label: 'Customer Portfolio', path: 'portfolio', icon: 'Users', kind: 'table', entity: 'account', description: 'Managed customer accounts' },
    { id: 'health', label: 'Customer Health', path: 'health', icon: 'Heart', kind: 'dashboard', entity: 'health_score', description: 'Health scores and engagement' },
    { id: 'renewals', label: 'Renewals', path: 'renewals', icon: 'RefreshCw', kind: 'table', entity: 'renewal', description: 'Upcoming renewals and expansion' },
    { id: 'onboarding', label: 'Onboarding', path: 'onboarding', icon: 'Rocket', kind: 'board', entity: 'onboarding_journey', description: 'Customer onboarding tracking' },
    { id: 'qbrs', label: 'QBRs', path: 'qbrs', icon: 'Calendar', kind: 'table', entity: 'qbr', description: 'Quarterly business reviews' },
  ],
  skills: [
    { id: 'health-analysis', label: 'Health Analysis', capabilityRef: 'twin.health-analysis', description: 'Analyze account health signals' },
    { id: 'qbr-prep', label: 'QBR Prep', capabilityRef: 'twin.qbr-prep', description: 'Prepare QBR materials and insights' },
  ],
  agents: [
    { id: 'cs-twin', label: 'CS Twin', capabilityRef: 'twin.cs', description: 'Customer success intelligence' },
    { id: 'churn-agent', label: 'Churn Prevention', capabilityRef: 'twin.churn', description: 'Early churn signal detection' },
  ],
  workflows: [
    { id: 'renewal-reminder', label: 'Renewal Reminder', trigger: 'schedule', description: 'Renewal approach notifications' },
    { id: 'health-alert', label: 'Health Alert', trigger: 'signal', description: 'Alert on health score decline' },
  ],
  capabilityRefs: ['cs.*', 'analytics.health-score', 'email.*'],
  roleRules: ['cs', 'csm', 'cs-manager', 'vp-cs'],
  industryRules: [],
}
