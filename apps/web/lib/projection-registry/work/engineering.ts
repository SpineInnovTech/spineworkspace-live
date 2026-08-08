import type { ProjectionManifest } from '../types'

export const engineering: ProjectionManifest = {
  id: 'engineering',
  host: 'engineering',
  name: 'Engineering',
  description: 'Engineering workspace — sprints, deployments, code reviews, incidents, architecture',
  icon: 'Code',
  color: '#6366F1',
  views: [
    { id: 'dashboard', label: 'Dashboard', path: 'dashboard', icon: 'LayoutDashboard', kind: 'dashboard', entity: 'engineering_metric', description: 'Engineering overview and KPIs' },
    { id: 'sprints', label: 'Sprints', path: 'sprints', icon: 'Zap', kind: 'board', entity: 'sprint', description: 'Sprint planning and progress' },
    { id: 'tasks', label: 'Tasks', path: 'tasks', icon: 'ListTodo', kind: 'table', entity: 'task', description: 'Engineering task management' },
    { id: 'bugs', label: 'Bugs', path: 'bugs', icon: 'Bug', kind: 'table', entity: 'bug', description: 'Bug tracking and triage' },
    { id: 'incidents', label: 'Incident Queue', path: 'incidents', icon: 'AlertTriangle', kind: 'table', entity: 'incident', description: 'Incident management and response' },
    { id: 'code-reviews', label: 'Code Reviews', path: 'code-reviews', icon: 'GitPullRequest', kind: 'table', entity: 'review', description: 'Code review queue' },
    { id: 'deployments', label: 'Deployments', path: 'deployments', icon: 'Upload', kind: 'table', entity: 'deployment', description: 'Release and deployment status' },
    { id: 'architecture', label: 'Architecture', path: 'architecture', icon: 'Network', kind: 'canvas', entity: 'architecture', description: 'System architecture and diagrams' },
    { id: 'projects', label: 'Projects', path: 'projects', icon: 'FolderKanban', kind: 'board', entity: 'project', description: 'Engineering projects' },
    { id: 'connections', label: 'Connections', path: 'connections', icon: 'Link2', kind: 'table', entity: 'integration', description: 'Active integrations and APIs' },
    { id: 'capabilities', label: 'Capabilities', path: 'capabilities', icon: 'Zap', kind: 'table', entity: 'capability', description: 'Available capabilities and tools' },
    { id: 'data-flow', label: 'Data Flow', path: 'data-flow', icon: 'ArrowRightLeft', kind: 'canvas', entity: 'data_flow', description: 'Data flow visualization' },
    { id: 'runs', label: 'Job Runs', path: 'runs', icon: 'Activity', kind: 'feed', entity: 'job_run', description: 'Execution runs and workflows' },
    { id: 'logs', label: 'Logs', path: 'logs', icon: 'FileText', kind: 'feed', entity: 'log_entry', description: 'System and error logs' },
    { id: 'analytics', label: 'Analytics', path: 'analytics', icon: 'BarChart3', kind: 'dashboard', entity: 'engineering_metric', description: 'Engineering analytics and DORA metrics' },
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
