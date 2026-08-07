import type { ProjectionManifest } from '../types'

export const operations: ProjectionManifest = {
  id: 'operations',
  host: 'operations',
  name: 'Operations',
  description: 'Operations workspace — processes, projects, task management',
  icon: 'Cog',
  color: '#6B7280',
  views: [
    { id: 'queues', label: 'Queues', path: 'queues', icon: 'ListTodo', kind: 'board', entity: 'work_item', description: 'Work queues and assignments' },
    { id: 'projects', label: 'Projects', path: 'projects', icon: 'FolderKanban', kind: 'table', entity: 'project', description: 'Project tracking' },
    { id: 'incidents', label: 'Incidents', path: 'incidents', icon: 'AlertTriangle', kind: 'table', entity: 'incident', description: 'Service incidents and issues' },
    { id: 'processes', label: 'Processes', path: 'processes', icon: 'Workflow', kind: 'board', entity: 'process', description: 'Process management' },
    { id: 'deployments', label: 'Deployments', path: 'deployments', icon: 'Upload', kind: 'table', entity: 'deployment', description: 'Release and deployment status' },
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
