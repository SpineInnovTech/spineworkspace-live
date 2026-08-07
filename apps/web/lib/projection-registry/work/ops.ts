import type { ProjectionManifest } from '../types'

export const ops: ProjectionManifest = {
  id: 'ops',
  host: 'ops',
  name: 'Ops',
  description: 'Ops workspace — operational dashboards, incident management, runbooks',
  icon: 'Terminal',
  color: '#475569',
  views: [
    { id: 'ops-dashboard', label: 'Ops Dashboard', path: 'ops-dashboard', icon: 'LayoutDashboard', kind: 'dashboard', entity: 'ops_metric', description: 'Operational overview' },
    { id: 'runbooks', label: 'Runbooks', path: 'runbooks', icon: 'BookOpen', kind: 'table', entity: 'runbook', description: 'Operational runbooks' },
    { id: 'on-call', label: 'On-Call', path: 'on-call', icon: 'Phone', kind: 'table', entity: 'on_call_schedule', description: 'On-call schedule' },
    { id: 'incidents', label: 'Incidents', path: 'incidents', icon: 'AlertTriangle', kind: 'table', entity: 'incident', description: 'Incident management' },
  ],
  skills: [
    { id: 'runbook-execute', label: 'Runbook Execute', capabilityRef: 'twin.runbook-execute', description: 'Execute runbook procedures' },
    { id: 'incident-brief', label: 'Incident Brief', capabilityRef: 'twin.incident-brief', description: 'Generate incident briefings' },
  ],
  agents: [
    { id: 'ops-twin', label: 'Ops Twin', capabilityRef: 'twin.ops-site', description: 'Site reliability intelligence' },
  ],
  workflows: [
    { id: 'incident-response', label: 'Incident Response', trigger: 'signal', description: 'Automated incident response' },
    { id: 'on-call-rotation', label: 'On-Call Rotation', trigger: 'schedule', description: 'On-call rotation management' },
  ],
  capabilityRefs: ['observability.*', 'deployments.*', 'automation.*'],
  roleRules: ['ops', 'sre', 'devops', 'infrastructure'],
  industryRules: [],
}
