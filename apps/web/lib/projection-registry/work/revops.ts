import type { ProjectionManifest } from '../types'

export const revops: ProjectionManifest = {
  id: 'revops',
  host: 'revops',
  name: 'Revenue Operations',
  description: 'RevOps workspace — revenue analytics, pipeline health, forecasting',
  icon: 'DollarSign',
  color: '#059669',
  views: [
    { id: 'pipeline-health', label: 'Pipeline Health', path: 'pipeline-health', icon: 'Activity', kind: 'dashboard', entity: 'pipeline_metric', description: 'Pipeline health metrics' },
    { id: 'revenue-analytics', label: 'Revenue Analytics', path: 'revenue-analytics', icon: 'BarChart3', kind: 'dashboard', entity: 'revenue_metric', description: 'Revenue analysis' },
    { id: 'conversion', label: 'Conversion', path: 'conversion', icon: 'TrendingUp', kind: 'dashboard', entity: 'conversion_metric', description: 'Conversion funnel analysis' },
    { id: 'territory', label: 'Territory', path: 'territory', icon: 'Map', kind: 'table', entity: 'territory', description: 'Territory planning' },
  ],
  skills: [
    { id: 'pipeline-analysis', label: 'Pipeline Analysis', capabilityRef: 'twin.pipeline-analysis', description: 'Analyze pipeline velocity and coverage' },
  ],
  agents: [
    { id: 'revops-twin', label: 'RevOps Twin', capabilityRef: 'twin.revops', description: 'Revenue operations intelligence' },
  ],
  workflows: [
    { id: 'forecast-sync', label: 'Forecast Sync', trigger: 'schedule', description: 'Sync forecast from CRM data' },
    { id: 'pipeline-alert', label: 'Pipeline Alert', trigger: 'signal', description: 'Alert on pipeline coverage gaps' },
  ],
  capabilityRefs: ['analytics.pipeline-velocity', 'analytics.revenue', 'sales.*'],
  roleRules: ['revops', 'sales-ops', 'revenue-ops'],
  industryRules: [],
}
