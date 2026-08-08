import type { ProjectionManifest } from '../types'

export const revops: ProjectionManifest = {
  id: 'revops',
  host: 'revops',
  name: 'Revenue Operations',
  description: 'RevOps workspace — revenue analytics, pipeline health, forecasting, quotas',
  icon: 'DollarSign',
  color: '#059669',
  views: [
    { id: 'dashboard', label: 'Dashboard', path: 'dashboard', icon: 'LayoutDashboard', kind: 'dashboard', entity: 'revenue_metric', description: 'RevOps overview and KPIs' },
    { id: 'pipeline', label: 'Pipeline', path: 'pipeline', icon: 'Workflow', kind: 'dashboard', entity: 'pipeline_metric', description: 'Pipeline health and velocity' },
    { id: 'forecast', label: 'Forecast', path: 'forecast', icon: 'LineChart', kind: 'dashboard', entity: 'forecast', description: 'Revenue forecast and projections' },
    { id: 'quota', label: 'Quota', path: 'quota', icon: 'Target', kind: 'dashboard', entity: 'quota', description: 'Quota attainment and tracking' },
    { id: 'cohorts', label: 'Cohorts', path: 'cohorts', icon: 'Users', kind: 'dashboard', entity: 'cohort', description: 'Cohort analysis and retention' },
    { id: 'deals', label: 'Deals', path: 'deals', icon: 'Handshake', kind: 'table', entity: 'deal', description: 'Deal flow and inspection' },
    { id: 'territories', label: 'Territories', path: 'territories', icon: 'Map', kind: 'table', entity: 'territory', description: 'Territory planning and assignment' },
    { id: 'commissions', label: 'Commissions', path: 'commissions', icon: 'DollarSign', kind: 'table', entity: 'commission', description: 'Commission tracking and calculation' },
    { id: 'capacity', label: 'Capacity', path: 'capacity', icon: 'BarChart3', kind: 'dashboard', entity: 'capacity', description: 'Sales capacity planning' },
    { id: 'team', label: 'Team', path: 'team', icon: 'Users', kind: 'table', entity: 'team_member', description: 'Team performance and metrics' },
    { id: 'metrics', label: 'Metrics', path: 'metrics', icon: 'TrendingUp', kind: 'dashboard', entity: 'kpi', description: 'Revenue operations metrics' },
    { id: 'analytics', label: 'Analytics', path: 'analytics', icon: 'BarChart3', kind: 'dashboard', entity: 'analytics_metric', description: 'Revenue analytics and trends' },
    { id: 'pending-review', label: 'Pending Review', path: 'pending-review', icon: 'Clock', kind: 'table', entity: 'review_item', description: 'Items awaiting review and approval' },
    { id: 'decision-log', label: 'Decision Log', path: 'decision-log', icon: 'BookOpen', kind: 'feed', entity: 'decision', description: 'Revenue decision history' },
  ],
  skills: [
    { id: 'pipeline-analysis', label: 'Pipeline Analysis', capabilityRef: 'twin.pipeline-analysis', description: 'Analyze pipeline velocity and coverage' },
    { id: 'forecast-model', label: 'Forecast Model', capabilityRef: 'twin.forecast', description: 'Generate revenue forecast models' },
  ],
  agents: [
    { id: 'revops-twin', label: 'RevOps Twin', capabilityRef: 'twin.revops', description: 'Revenue operations intelligence' },
  ],
  workflows: [
    { id: 'forecast-sync', label: 'Forecast Sync', trigger: 'schedule', description: 'Sync forecast from CRM data' },
    { id: 'pipeline-alert', label: 'Pipeline Alert', trigger: 'signal', description: 'Alert on pipeline coverage gaps' },
    { id: 'quota-review', label: 'Quota Review', trigger: 'schedule', description: 'Periodic quota attainment review' },
  ],
  capabilityRefs: ['analytics.pipeline-velocity', 'analytics.revenue', 'sales.*'],
  roleRules: ['revops', 'sales-ops', 'revenue-ops'],
  industryRules: [],
}
