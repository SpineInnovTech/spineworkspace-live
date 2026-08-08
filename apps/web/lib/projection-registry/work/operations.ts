import type { ProjectionManifest } from '../types'

export const operations: ProjectionManifest = {
  id: 'operations',
  host: 'operations',
  name: 'Operations',
  description: 'Operations workspace — processes, projects, workflows, task management',
  icon: 'Cog',
  color: '#6B7280',
  views: [
    { id: 'dashboard', label: 'Dashboard', path: 'dashboard', icon: 'LayoutDashboard', kind: 'dashboard', entity: 'ops_metric', description: 'Operations overview and KPIs' },
    { id: 'operations-center', label: 'Operations Center', path: 'operations-center', icon: 'Monitor', kind: 'dashboard', entity: 'ops_metric', description: 'Real-time operational command center' },
    { id: 'command-center', label: 'Command Center', path: 'command-center', icon: 'Command', kind: 'dashboard', entity: 'ops_metric', description: 'Cross-department command center' },
    { id: 'queues', label: 'Queues', path: 'queues', icon: 'ListTodo', kind: 'board', entity: 'work_item', description: 'Work queues and assignments' },
    { id: 'projects', label: 'Projects', path: 'projects', icon: 'FolderKanban', kind: 'table', entity: 'project', description: 'Project tracking' },
    { id: 'tasks', label: 'Tasks', path: 'tasks', icon: 'CheckSquare', kind: 'table', entity: 'task', description: 'Task management' },
    { id: 'workflows', label: 'Workflows', path: 'workflows', icon: 'Workflow', kind: 'board', entity: 'workflow', description: 'Workflow management and automation' },
    { id: 'accounts', label: 'Accounts', path: 'accounts', icon: 'Building2', kind: 'table', entity: 'account', description: 'Operational account view' },
    { id: 'clients', label: 'Clients', path: 'clients', icon: 'Users', kind: 'table', entity: 'client', description: 'Client relationships' },
    { id: 'crm', label: 'CRM', path: 'crm', icon: 'Contact', kind: 'table', entity: 'contact', description: 'Customer relationship management' },
    { id: 'calendar', label: 'Calendar', path: 'calendar', icon: 'Calendar', kind: 'calendar', entity: 'event', description: 'Operations calendar' },
    { id: 'documents', label: 'Documents', path: 'documents', icon: 'FileText', kind: 'table', entity: 'document', description: 'Operational documents' },
    { id: 'incidents', label: 'Incidents', path: 'incidents', icon: 'AlertTriangle', kind: 'table', entity: 'incident', description: 'Service incidents and issues' },
    { id: 'integrations', label: 'Integrations', path: 'integrations', icon: 'Link2', kind: 'table', entity: 'integration', description: 'Connected systems and integrations' },
    { id: 'processes', label: 'Processes', path: 'processes', icon: 'Workflow', kind: 'board', entity: 'process', description: 'Process management' },
    { id: 'metrics', label: 'Metrics', path: 'metrics', icon: 'BarChart3', kind: 'dashboard', entity: 'kpi', description: 'Operational metrics' },
    { id: 'analytics', label: 'Analytics', path: 'analytics', icon: 'LineChart', kind: 'dashboard', entity: 'analytics_metric', description: 'Operations analytics' },
  ],
  skills: [
    { id: 'incident-summary', label: 'Incident Summary', capabilityRef: 'twin.incident-summary', description: 'Summarize incident timeline and impact' },
    { id: 'process-optimize', label: 'Process Optimization', capabilityRef: 'twin.process-optimize', description: 'Identify process bottlenecks' },
  ],
  agents: [
    { id: 'ops-twin', label: 'Ops Twin', capabilityRef: 'twin.ops', description: 'Operational intelligence' },
  ],
  workflows: [
    { id: 'incident-escalation', label: 'Incident Escalation', trigger: 'signal', description: 'Auto-escalate critical incidents' },
    { id: 'deployment-gate', label: 'Deployment Gate', trigger: 'event', description: 'Deployment approval workflow' },
  ],
  capabilityRefs: ['work.operations', 'projects.*', 'deployments.*'],
  roleRules: ['operations', 'ops-manager', 'project-manager', 'coo'],
  industryRules: [],
}
