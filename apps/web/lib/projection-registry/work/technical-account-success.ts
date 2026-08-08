import type { ProjectionManifest } from '../types'

export const technicalAccountSuccess: ProjectionManifest = {
  id: 'technical-account-success',
  host: 'technical-account-success',
  name: 'Technical Account Success',
  description: 'Technical Account Success — implementation, integration health, technical support, API portfolio',
  icon: 'Wrench',
  color: '#0EA5E9',
  views: [
    { id: 'dashboard', label: 'Dashboard', path: 'dashboard', icon: 'LayoutDashboard', kind: 'dashboard', entity: 'account', description: 'Technical account overview' },
    { id: 'accounts', label: 'Accounts', path: 'accounts', icon: 'Building2', kind: 'table', entity: 'account', description: 'Technical accounts portfolio' },
    { id: 'implementations', label: 'Implementations', path: 'implementations', icon: 'Cog', kind: 'board', entity: 'implementation', description: 'Active implementations' },
    { id: 'integration-health', label: 'Integration Health', path: 'integration-health', icon: 'Activity', kind: 'dashboard', entity: 'integration_health', description: 'Integration monitoring and health' },
    { id: 'api-portfolio', label: 'API Portfolio', path: 'api-portfolio', icon: 'Code', kind: 'table', entity: 'api', description: 'API connections and usage' },
    { id: 'technical-reviews', label: 'Technical Reviews', path: 'technical-reviews', icon: 'Search', kind: 'table', entity: 'technical_review', description: 'Architecture and tech reviews' },
    { id: 'escalations', label: 'Escalations', path: 'escalations', icon: 'AlertTriangle', kind: 'table', entity: 'escalation', description: 'Technical escalation tracking' },
    { id: 'connectors', label: 'Connectors', path: 'connectors', icon: 'Link2', kind: 'table', entity: 'connector', description: 'Integration connectors and status' },
    { id: 'inbox', label: 'Inbox', path: 'inbox', icon: 'Inbox', kind: 'feed', entity: 'notification', description: 'Technical account notifications' },
    { id: 'tasks', label: 'Tasks', path: 'tasks', icon: 'ListTodo', kind: 'table', entity: 'task', description: 'Technical task management' },
    { id: 'memory', label: 'Memory', path: 'memory', icon: 'Brain', kind: 'feed', entity: 'memory', description: 'Account knowledge and memory' },
  ],
  skills: [
    { id: 'integration-audit', label: 'Integration Audit', capabilityRef: 'twin.integration-audit', description: 'Audit integration configuration' },
    { id: 'api-analysis', label: 'API Analysis', capabilityRef: 'twin.api-analysis', description: 'Analyze API usage patterns' },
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
