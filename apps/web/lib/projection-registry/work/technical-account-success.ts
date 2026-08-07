import type { ProjectionManifest } from '../types'

export const technicalAccountSuccess: ProjectionManifest = {
  id: 'technical-account-success',
  host: 'technical-account-success',
  name: 'Technical Account Success',
  description: 'Technical Account Success — implementation, integration health, technical support',
  icon: 'Wrench',
  color: '#0EA5E9',
  views: [
    { id: 'implementations', label: 'Implementations', path: 'implementations', icon: 'Cog', kind: 'board', entity: 'implementation', description: 'Active implementations' },
    { id: 'integration-health', label: 'Integration Health', path: 'integration-health', icon: 'Activity', kind: 'dashboard', entity: 'integration_health', description: 'Integration monitoring' },
    { id: 'technical-reviews', label: 'Technical Reviews', path: 'technical-reviews', icon: 'Search', kind: 'table', entity: 'technical_review', description: 'Architecture and tech reviews' },
    { id: 'escalations', label: 'Escalations', path: 'escalations', icon: 'AlertTriangle', kind: 'table', entity: 'escalation', description: 'Technical escalation tracking' },
  ],
  skills: [
    { id: 'integration-audit', label: 'Integration Audit', capabilityRef: 'twin.integration-audit', description: 'Audit integration configuration' },
  ],
  agents: [
    { id: 'technical-twin', label: 'Technical Twin', capabilityRef: 'twin.technical', description: 'Technical account intelligence' },
  ],
  workflows: [
    { id: 'health-check', label: 'Health Check', trigger: 'schedule', description: 'Automated integration health check' },
    { id: 'escalation-route', label: 'Escalation Routing', trigger: 'signal', description: 'Route escalations by severity' },
  ],
  capabilityRefs: ['engineering.*', 'cs.*', 'connectors.*'],
  roleRules: ['technical-account-success', 'tam', 'solutions-engineer'],
  industryRules: [],
}
