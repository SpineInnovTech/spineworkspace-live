import type { ProjectionId, ViewKind, ViewManifest } from './types'

type DonorView = [id: string, label: string, kind?: ViewKind, entity?: string, description?: string]

function inferKind(id: string): ViewKind {
  if (/calendar|schedule/.test(id)) return 'calendar'
  if (/pipeline|board|roadmap|risk-matrix|kanban/.test(id)) return 'board'
  if (/canvas|playbook|plan|strategy|architecture|context|guideline|brand-system/.test(id)) return 'canvas'
  if (/activity|feed|timeline|engagement|audit|log/.test(id)) return 'feed'
  if (/dashboard|overview|analytics|metrics|health|forecast|cockpit|intelligence|command-center|today|performance/.test(id)) return 'dashboard'
  return 'table'
}

function inferEntity(id: string): string {
  return id
    .replace(/-hub$|-center$|-dashboard$|-overview$|-analytics$|-metrics$|-today$/g, '')
    .replace(/-/g, '_') || 'work_item'
}

function views(items: DonorView[]): ViewManifest[] {
  return items.map(([id, label, kind, entity, description]) => ({
    id,
    label,
    path: id,
    icon: 'LayoutDashboard',
    kind: kind ?? inferKind(id),
    entity: entity ?? inferEntity(id),
    description: description ?? `${label} operational workspace`,
  }))
}

export const DONOR_VIEW_INVENTORY: Partial<Record<ProjectionId, ViewManifest[]>> = {
  founder: views([
    ['dashboard', 'Founder Dashboard'], ['founder-ops', 'Founder Ops'], ['command-center', 'Command Center'],
    ['cockpit', 'Executive Cockpit'], ['strategy-leadership', 'Strategy & Leadership'], ['strategic-hub', 'Strategic Hub'],
    ['business-intelligence', 'Business Intelligence'], ['company-growth', 'Company Growth'], ['metrics', 'Company Metrics'],
    ['analytics', 'Executive Analytics'], ['initiatives', 'Strategic Initiatives'], ['decisions', 'Decisions'], ['risks', 'Enterprise Risks'],
    ['partnerships', 'Partnerships'], ['governance', 'Governance'], ['data-sources', 'Data Sources'], ['iq-hub', 'IQ Hub'],
  ]),
  sales: views([
    ['dashboard', 'Sales Dashboard'], ['sales-hub', 'Sales Hub'], ['pipeline', 'Pipeline'], ['deals', 'Deals'],
    ['accounts', 'Accounts'], ['contacts', 'Contacts'], ['leads', 'Leads'], ['activities', 'Activities'],
    ['sequences', 'Sequences'], ['forecast', 'Forecast'], ['analytics', 'Sales Analytics'], ['playbooks', 'Sales Playbooks', 'canvas'],
    ['client-detail', 'Client Detail'],
  ]),
  cs: views([
    ['dashboard', 'Customer Success Dashboard'], ['portfolio', 'Portfolio'], ['accounts', 'Accounts'], ['account-360', 'Account 360'],
    ['health', 'Health'], ['at-risk', 'At Risk'], ['renewals', 'Renewals'], ['success-plans', 'Success Plans', 'canvas'],
    ['qbrs', 'QBRs'], ['meetings', 'Meetings'], ['engagement-log', 'Engagement Log', 'feed'], ['cases', 'Cases'],
    ['sla', 'SLA'], ['knowledge', 'Customer Knowledge'],
  ]),
  marketing: views([
    ['dashboard', 'Marketing Dashboard'], ['campaigns', 'Campaigns'], ['content', 'Content'], ['leads', 'Leads'],
    ['email', 'Email'], ['social', 'Social'], ['website', 'Website'], ['forms', 'Forms'], ['attribution', 'Attribution'],
    ['analytics', 'Marketing Analytics'], ['calendar', 'Marketing Calendar'], ['brand', 'Brand'],
  ]),
  finance: views([
    ['dashboard', 'Finance Dashboard'], ['revenue', 'Revenue'], ['expenses', 'Expenses'], ['invoices', 'Invoices'],
    ['invoice-approvals', 'Invoice Approvals'], ['subscriptions', 'Subscriptions'], ['budget', 'Budget'], ['forecast', 'Forecast'],
    ['cash-flow', 'Cash Flow'], ['costs', 'Costs'], ['analytics', 'Finance Analytics'],
  ]),
  operations: views([
    ['dashboard', 'Operations Dashboard'], ['operations-center', 'Operations Center'], ['command-center', 'Command Center'],
    ['projects', 'Projects'], ['tasks', 'Tasks'], ['workflows', 'Workflows'], ['vendors', 'Vendors'], ['procurement', 'Procurement'],
    ['capacity', 'Capacity'], ['sla', 'Operational SLA'], ['metrics', 'Operations Metrics'], ['analytics', 'Operations Analytics'],
    ['governance', 'Operational Governance'], ['calendar', 'Operations Calendar'], ['integrations', 'Integrations'],
  ]),
  product: views([
    ['dashboard', 'Product Dashboard'], ['roadmap', 'Roadmap', 'board'], ['features', 'Features'], ['feedback', 'Feedback', 'feed'],
    ['discovery', 'Discovery', 'canvas'], ['priorities', 'Priorities', 'board'], ['releases', 'Releases'],
    ['analytics', 'Product Analytics'], ['projects', 'Projects'], ['product-context', 'Product Context', 'canvas'],
  ]),
  engineering: views([
    ['dashboard', 'Engineering Dashboard'], ['projects', 'Projects'], ['sprints', 'Sprints', 'board'], ['tasks', 'Tasks'],
    ['bugs', 'Bugs'], ['releases', 'Releases'], ['incidents', 'Incidents'], ['deployments', 'Deployments'],
    ['architecture', 'Architecture', 'canvas'], ['data-flow', 'Data Flow', 'canvas'], ['analytics', 'Engineering Analytics'],
    ['on-call', 'On Call', 'calendar'],
  ]),
  'account-success': views([
    ['dashboard', 'Account Success Dashboard'], ['cs-today', 'CS Today'], ['accounts-hub', 'Accounts Hub'], ['accounts', 'Accounts'],
    ['account-master', 'Account Master'], ['account-health', 'Account Health'], ['at-risk', 'At Risk'], ['contacts', 'Contacts'],
    ['account-team', 'Account Team'], ['people-team', 'People Team'], ['renewals', 'Renewals'], ['success-plans', 'Success Plans', 'canvas'],
    ['risk-matrix', 'Risk Matrix', 'board'], ['risk-register', 'Risk Register'], ['engagement-log', 'Engagement Log', 'feed'],
    ['meetings', 'Meetings'], ['initiatives', 'Initiatives'], ['strategic-objectives', 'Strategic Objectives'],
    ['stakeholder-outcomes', 'Stakeholder Outcomes'], ['business-context', 'Business Context', 'canvas'], ['projects', 'Projects'],
    ['tasks', 'Tasks'], ['documents', 'Documents'], ['insights', 'Insights'], ['value-streams', 'Value Streams'],
    ['strategic-account-success', 'Strategic Account Success'], ['calendar', 'Calendar'],
  ]),
  'technical-account-success': views([
    ['dashboard', 'Technical Account Success Dashboard'], ['technical-command-center', 'Technical Command Center'], ['accounts', 'Accounts'],
    ['account-360', 'Technical Account 360'], ['implementations', 'Implementations'], ['integrations', 'Integrations'],
    ['integration-health', 'Integration Health'], ['architecture', 'Architecture', 'canvas'], ['technical-reviews', 'Technical Reviews'],
    ['incidents', 'Incidents'], ['escalations', 'Escalations'], ['tasks', 'Tasks'], ['meetings', 'Meetings'],
    ['memory', 'Account Memory', 'feed'], ['twin', 'Technical Twin', 'canvas'],
  ]),
  'business-intelligence': views([
    ['dashboard', 'BI Dashboard'], ['command-center', 'BI Command Center'], ['metrics', 'Metrics'], ['analytics', 'Analytics'],
    ['reports', 'Reports'], ['data-explorer', 'Data Explorer'], ['data-sources', 'Data Sources'], ['semantic-model', 'Semantic Model', 'canvas'],
    ['insights', 'Insights'], ['predictions', 'Predictions'], ['benchmarks', 'Benchmarks'], ['data-quality', 'Data Quality'], ['iq-hub', 'IQ Hub'],
  ]),
  campaigns: views([
    ['dashboard', 'Campaign Command Center'], ['campaigns', 'Campaigns'], ['calendar', 'Campaign Calendar'], ['briefs', 'Briefs', 'canvas'],
    ['audiences', 'Audiences'], ['content', 'Content'], ['creative', 'Creative'], ['email', 'Email'], ['social', 'Social'],
    ['experiments', 'Experiments'], ['attribution', 'Attribution'], ['performance', 'Performance'], ['reports', 'Reports'],
  ]),
  'knowledge-management': views([
    ['dashboard', 'Knowledge Dashboard'], ['knowledge-base', 'Knowledge Base'], ['book-of-projects', 'Book of Projects'],
    ['episodes', 'Episodes', 'feed'], ['decisions', 'Decisions'], ['learnings', 'Learnings'], ['commitments', 'Commitments'], ['facts', 'Facts'],
    ['documents', 'Documents'], ['iq-hub', 'IQ Hub'], ['triage', 'Knowledge Triage', 'board'], ['governance', 'Knowledge Governance'],
  ]),
  revops: views([
    ['dashboard', 'RevOps Dashboard'], ['command-center', 'Revenue Command Center'], ['funnel', 'Revenue Funnel'], ['pipeline', 'Pipeline'],
    ['forecast', 'Forecast'], ['territories', 'Territories'], ['routing', 'Routing'], ['data-quality', 'Data Quality'],
    ['pending-review', 'Pending Review'], ['decision-log', 'Decision Log', 'feed'], ['analytics', 'Revenue Analytics'], ['processes', 'Processes', 'canvas'],
  ]),
  support: views([
    ['dashboard', 'Support Dashboard'], ['cases', 'Cases'], ['customers', 'Customers'], ['conversations', 'Conversations'],
    ['sla', 'SLA'], ['escalations', 'Escalations'], ['queue', 'Support Queue'], ['knowledge', 'Support Knowledge'],
    ['analytics', 'Support Analytics'], ['quality', 'Quality'],
  ]),
  brandstore: views([
    ['dashboard', 'Brandstore Dashboard'], ['brand-system', 'Brand System', 'canvas'], ['assets', 'Asset Library'],
    ['guidelines', 'Brand Guidelines', 'canvas'], ['logos', 'Logo System'], ['colors', 'Colors'], ['typography', 'Typography'],
    ['templates', 'Templates'], ['creative-library', 'Creative Library'], ['campaign-assets', 'Campaign Assets'],
    ['requests', 'Requests'], ['approvals', 'Approvals'],
  ]),
  'book-of-records': views([
    ['dashboard', 'Book of Records Dashboard'], ['records', 'Records'], ['entities', 'Entities'], ['episodes', 'Episodes', 'feed'],
    ['decisions', 'Decisions'], ['learnings', 'Learnings'], ['commitments', 'Commitments'], ['facts', 'Facts'], ['projects', 'Projects'],
    ['reconciliation', 'Reconciliation'], ['audit-trail', 'Audit Trail', 'feed'], ['evolution', 'Evolution'], ['governance', 'Governance'],
  ]),
  ops: views([
    ['dashboard', 'Ops Dashboard'], ['command-center', 'Ops Command Center'], ['systems', 'Systems'], ['services', 'Services'],
    ['incidents', 'Incidents'], ['deployments', 'Deployments'], ['environments', 'Environments'], ['runbooks', 'Runbooks', 'canvas'],
    ['on-call', 'On Call', 'calendar'], ['automation', 'Automation'], ['capacity', 'Capacity'], ['observability', 'Observability'], ['security', 'Security'],
  ]),
}

export function mergeDonorViews(manifest: { id: ProjectionId; views: ViewManifest[] }): ViewManifest[] {
  const donorViews = DONOR_VIEW_INVENTORY[manifest.id] ?? []
  const byPath = new Map<string, ViewManifest>()
  for (const view of [...donorViews, ...manifest.views]) byPath.set(view.path, view)
  return [...byPath.values()]
}
