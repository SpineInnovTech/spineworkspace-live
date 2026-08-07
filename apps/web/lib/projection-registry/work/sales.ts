import type { ProjectionManifest } from '../types'

export const sales: ProjectionManifest = {
  id: 'sales',
  host: 'sales',
  name: 'Sales',
  description: 'Sales workspace — pipeline, accounts, deals, prospecting',
  icon: 'TrendingUp',
  color: '#EC4899',
  views: [
    { id: 'accounts', label: 'Accounts', path: 'accounts', icon: 'Users', kind: 'table', entity: 'account', description: 'Customer accounts' },
    { id: 'contacts', label: 'Contacts', path: 'contacts', icon: 'Users2', kind: 'table', entity: 'contact', description: 'Decision makers and contacts' },
    { id: 'opportunities', label: 'Opportunities', path: 'opportunities', icon: 'Target', kind: 'board', entity: 'opportunity', description: 'Active and potential deals' },
    { id: 'pipeline', label: 'Pipeline', path: 'pipeline', icon: 'Workflow', kind: 'dashboard', entity: 'pipeline_metric', description: 'Sales pipeline stages' },
    { id: 'forecast', label: 'Forecast', path: 'forecast', icon: 'LineChart', kind: 'dashboard', entity: 'forecast', description: 'Revenue forecast and projections' },
    { id: 'playbooks', label: 'Playbooks', path: 'playbooks', icon: 'BookOpen', kind: 'canvas', entity: 'playbook', description: 'Sales methodologies and templates' },
  ],
  skills: [
    { id: 'deal-analysis', label: 'Deal Analysis', capabilityRef: 'twin.deal-analysis', description: 'Analyze deal health and next steps' },
    { id: 'prospect-research', label: 'Prospect Research', capabilityRef: 'twin.prospect-research', description: 'Research prospects and companies' },
    { id: 'email-draft', label: 'Email Draft', capabilityRef: 'twin.email-draft', description: 'Draft outreach and follow-up emails' },
  ],
  agents: [
    { id: 'sales-twin', label: 'Sales Twin', capabilityRef: 'twin.sales', description: 'Sales intelligence and coaching' },
    { id: 'pipeline-agent', label: 'Pipeline Agent', capabilityRef: 'twin.pipeline', description: 'Pipeline hygiene and deal progression' },
  ],
  workflows: [
    { id: 'deal-stage-update', label: 'Deal Stage Update', trigger: 'event', description: 'Sync deal stage changes to CRM' },
    { id: 'pipeline-review', label: 'Pipeline Review', trigger: 'schedule', description: 'Weekly pipeline health check' },
    { id: 'lead-routing', label: 'Lead Routing', trigger: 'signal', description: 'Route inbound leads by territory' },
  ],
  capabilityRefs: ['sales.*', 'analytics.pipeline-velocity', 'email.*'],
  roleRules: ['sales', 'ae', 'sdr', 'sales-manager', 'vp-sales'],
  industryRules: [],
}
