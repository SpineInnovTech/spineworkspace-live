import type { ProjectionManifest } from '../types'

export const engineering: ProjectionManifest = {
  id: 'engineering',
  host: 'engineering',
  name: 'Engineering',
  description: 'Engineering workspace — sprints, deployments, integrations, logs',
  icon: 'Code',
  color: '#6366F1',
  views: [
    { id: 'sprints', label: 'Sprints', path: 'sprints', icon: 'Zap', kind: 'board', entity: 'sprint', description: 'Sprint planning and progress' },
    { id: 'connections', label: 'Connections', path: 'connections', icon: 'Link2', kind: 'table', entity: 'integration', description: 'Active integrations and APIs' },
    { id: 'capabilities', label: 'Capabilities', path: 'capabilities', icon: 'Zap', kind: 'table', entity: 'capability', description: 'Available capabilities and tools' },
    { id: 'runs', label: 'Job Runs', path: 'runs', icon: 'Activity', kind: 'feed', entity: 'job_run', description: 'Execution runs and workflows' },
    { id: 'logs', label: 'Logs', path: 'logs', icon: 'FileText', kind: 'feed', entity: 'log_entry', description: 'System and error logs' },
  ],
  skills: [
    { id: 'code-review', label: 'Code Review', capabilityRef: 'twin.code-review', description: 'AI-assisted code review' },
    { id: 'incident-rca', label: 'Incident RCA', capabilityRef: 'twin.incident-rca', description: 'Root cause analysis for incidents' },
  ],
  agents: [
    { id: 'engineering-twin', label: 'Engineering Twin', capabilityRef: 'twin.engineering', description: 'Engineering intelligence and ops' },
  ],
  workflows: [
    { id: 'ci-pipeline', label: 'CI Pipeline', trigger: 'event', description: 'Continuous integration pipeline' },
    { id: 'deploy-approval', label: 'Deploy Approval', trigger: 'manual', description: 'Production deployment approval' },
  ],
  capabilityRefs: ['engineering.*', 'deployments.*', 'pipelines.*'],
  roleRules: ['engineering', 'developer', 'sre', 'vp-engineering', 'cto'],
  industryRules: [],
}
