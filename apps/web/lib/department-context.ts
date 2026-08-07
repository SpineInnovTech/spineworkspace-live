/**
 * Department context — subdomain-resolved department identifier.
 *
 * The subdomain resolves to a DepartmentSlug. Combined with role and industry,
 * this drives Work section projections per the IA routing contract:
 *   projection = f(role, department, industry, workspace_policy)
 */

export type DepartmentSlug =
  | 'founder'
  | 'sales'
  | 'cs'
  | 'marketing'
  | 'finance'
  | 'operations'
  | 'product'
  | 'engineering'
  | 'account-success'
  | 'technical-account-success'
  | 'business-intelligence'
  | 'campaigns'
  | 'knowledge-management'
  | 'revops'
  | 'support'
  | 'brandstore'
  | 'book-of-records'
  | 'ops'

export interface DepartmentDefinition {
  slug: DepartmentSlug
  name: string
  description: string
  icon: string
  color: string
  subdomain: string
  workViews: WorkViewDefinition[]
}

export interface WorkViewDefinition {
  id: string
  label: string
  href: string
  icon: string
  description: string
}

export const DEPARTMENT_REGISTRY: Record<DepartmentSlug, DepartmentDefinition> = {
  founder: {
    slug: 'founder',
    name: 'Founder',
    description: 'Executive workspace — company overview, strategic decisions, cross-department visibility',
    icon: 'Crown',
    color: '#8B5CF6',
    subdomain: 'founder',
    workViews: [
      { id: 'company-overview', label: 'Company Overview', href: '/work/company-overview', icon: 'Building2', description: 'Metrics, KPIs, company health' },
      { id: 'strategic-priorities', label: 'Strategic Priorities', href: '/work/priorities', icon: 'Target', description: 'OKRs and company priorities' },
      { id: 'revenue', label: 'Revenue', href: '/work/revenue', icon: 'TrendingUp', description: 'MRR, ARR, financial metrics' },
      { id: 'pipeline-overview', label: 'Pipeline Overview', href: '/work/pipeline', icon: 'Workflow', description: 'Sales pipeline and opportunities' },
      { id: 'agent-activity', label: 'Agent Activity', href: '/work/agents', icon: 'Zap', description: 'Deployed agents and automation' },
    ],
  },
  sales: {
    slug: 'sales',
    name: 'Sales',
    description: 'Sales workspace — pipeline, accounts, deals, prospecting',
    icon: 'TrendingUp',
    color: '#EC4899',
    subdomain: 'sales',
    workViews: [
      { id: 'accounts', label: 'Accounts', href: '/work/accounts', icon: 'Users', description: 'Customer accounts' },
      { id: 'contacts', label: 'Contacts', href: '/work/contacts', icon: 'Users2', description: 'Decision makers and contacts' },
      { id: 'opportunities', label: 'Opportunities', href: '/work/opportunities', icon: 'Target', description: 'Active and potential deals' },
      { id: 'pipeline', label: 'Pipeline', href: '/work/pipeline', icon: 'Workflow', description: 'Sales pipeline stages' },
      { id: 'forecast', label: 'Forecast', href: '/work/forecast', icon: 'LineChart', description: 'Revenue forecast and projections' },
      { id: 'playbooks', label: 'Playbooks', href: '/work/playbooks', icon: 'BookOpen', description: 'Sales methodologies and templates' },
    ],
  },
  cs: {
    slug: 'cs',
    name: 'Customer Success',
    description: 'Customer Success workspace — account health, retention, expansion',
    icon: 'Heart',
    color: '#10B981',
    subdomain: 'cs',
    workViews: [
      { id: 'portfolio', label: 'Customer Portfolio', href: '/work/portfolio', icon: 'Users', description: 'Managed customer accounts' },
      { id: 'health', label: 'Customer Health', href: '/work/health', icon: 'Heart', description: 'Health scores and engagement' },
      { id: 'renewals', label: 'Renewals', href: '/work/renewals', icon: 'RefreshCw', description: 'Upcoming renewals and expansion' },
      { id: 'onboarding', label: 'Onboarding', href: '/work/onboarding', icon: 'Rocket', description: 'Customer onboarding tracking' },
      { id: 'qbrs', label: 'QBRs', href: '/work/qbrs', icon: 'Calendar', description: 'Quarterly business reviews' },
    ],
  },
  marketing: {
    slug: 'marketing',
    name: 'Marketing',
    description: 'Marketing workspace — campaigns, content, analytics',
    icon: 'Megaphone',
    color: '#F59E0B',
    subdomain: 'marketing',
    workViews: [
      { id: 'campaigns', label: 'Campaigns', href: '/work/campaigns', icon: 'Send', description: 'Active and planned campaigns' },
      { id: 'content', label: 'Content', href: '/work/content', icon: 'FileText', description: 'Content library and assets' },
      { id: 'calendar', label: 'Marketing Calendar', href: '/work/marketing-calendar', icon: 'Calendar', description: 'Marketing calendar and timeline' },
      { id: 'analytics', label: 'Analytics', href: '/work/analytics', icon: 'BarChart3', description: 'Campaign performance metrics' },
      { id: 'launches', label: 'Product Launches', href: '/work/launches', icon: 'Rocket', description: 'Launch planning and execution' },
    ],
  },
  finance: {
    slug: 'finance',
    name: 'Finance',
    description: 'Finance workspace — revenue, invoicing, budgets, forecasting',
    icon: 'DollarSign',
    color: '#059669',
    subdomain: 'finance',
    workViews: [
      { id: 'revenue', label: 'Revenue', href: '/work/revenue', icon: 'DollarSign', description: 'MRR, ARR, bookings' },
      { id: 'expenses', label: 'Expenses', href: '/work/expenses', icon: 'TrendingDown', description: 'Cost tracking and budgets' },
      { id: 'subscriptions', label: 'Subscriptions', href: '/work/subscriptions', icon: 'RefreshCw', description: 'Subscription and churn analysis' },
      { id: 'forecast', label: 'Forecast', href: '/work/forecast', icon: 'LineChart', description: 'Revenue projections' },
      { id: 'invoicing', label: 'Invoicing', href: '/work/invoicing', icon: 'FileText', description: 'Invoice management' },
    ],
  },
  operations: {
    slug: 'operations',
    name: 'Operations',
    description: 'Operations workspace — processes, projects, task management',
    icon: 'Cog',
    color: '#6B7280',
    subdomain: 'operations',
    workViews: [
      { id: 'queues', label: 'Queues', href: '/work/queues', icon: 'ListTodo', description: 'Work queues and assignments' },
      { id: 'projects', label: 'Projects', href: '/work/projects', icon: 'FolderKanban', description: 'Project tracking' },
      { id: 'incidents', label: 'Incidents', href: '/work/incidents', icon: 'AlertTriangle', description: 'Service incidents and issues' },
      { id: 'processes', label: 'Processes', href: '/work/processes', icon: 'Workflow', description: 'Process management' },
      { id: 'deployments', label: 'Deployments', href: '/work/deployments', icon: 'Upload', description: 'Release and deployment status' },
    ],
  },
  product: {
    slug: 'product',
    name: 'Product',
    description: 'Product workspace — roadmap, features, feedback, releases',
    icon: 'Zap',
    color: '#3B82F6',
    subdomain: 'product',
    workViews: [
      { id: 'roadmap', label: 'Roadmap', href: '/work/roadmap', icon: 'Map', description: 'Product roadmap and timeline' },
      { id: 'feedback', label: 'Feedback', href: '/work/feedback', icon: 'MessageSquare', description: 'Customer feedback and requests' },
      { id: 'releases', label: 'Releases', href: '/work/releases', icon: 'Package', description: 'Release planning and notes' },
      { id: 'decisions', label: 'Decisions', href: '/work/decisions', icon: 'Lightbulb', description: 'Product decisions and ADRs' },
      { id: 'features', label: 'Features', href: '/work/features', icon: 'Layers', description: 'Feature definitions and specs' },
    ],
  },
  engineering: {
    slug: 'engineering',
    name: 'Engineering',
    description: 'Engineering workspace — sprints, deployments, integrations, logs',
    icon: 'Code',
    color: '#6366F1',
    subdomain: 'engineering',
    workViews: [
      { id: 'sprints', label: 'Sprints', href: '/work/sprints', icon: 'Zap', description: 'Sprint planning and progress' },
      { id: 'connections', label: 'Connections', href: '/work/connections', icon: 'Link2', description: 'Active integrations and APIs' },
      { id: 'capabilities', label: 'Capabilities', href: '/work/capabilities', icon: 'Zap', description: 'Available capabilities and tools' },
      { id: 'runs', label: 'Job Runs', href: '/work/runs', icon: 'Activity', description: 'Execution runs and workflows' },
      { id: 'logs', label: 'Logs', href: '/work/logs', icon: 'FileText', description: 'System and error logs' },
    ],
  },
  'account-success': {
    slug: 'account-success',
    name: 'Account Success',
    description: 'Account Success workspace — strategic account management, expansion',
    icon: 'Award',
    color: '#14B8A6',
    subdomain: 'account-success',
    workViews: [
      { id: 'strategic-accounts', label: 'Strategic Accounts', href: '/work/strategic-accounts', icon: 'Building2', description: 'Key account management' },
      { id: 'expansion', label: 'Expansion', href: '/work/expansion', icon: 'TrendingUp', description: 'Upsell and cross-sell opportunities' },
      { id: 'account-plans', label: 'Account Plans', href: '/work/account-plans', icon: 'FileText', description: 'Strategic account plans' },
      { id: 'executive-contacts', label: 'Executive Contacts', href: '/work/executive-contacts', icon: 'Users', description: 'Executive relationship mapping' },
    ],
  },
  'technical-account-success': {
    slug: 'technical-account-success',
    name: 'Technical Account Success',
    description: 'Technical Account Success — implementation, integration health, technical support',
    icon: 'Wrench',
    color: '#0EA5E9',
    subdomain: 'technical-account-success',
    workViews: [
      { id: 'implementations', label: 'Implementations', href: '/work/implementations', icon: 'Cog', description: 'Active implementations' },
      { id: 'integration-health', label: 'Integration Health', href: '/work/integration-health', icon: 'Activity', description: 'Integration monitoring' },
      { id: 'technical-reviews', label: 'Technical Reviews', href: '/work/technical-reviews', icon: 'Search', description: 'Architecture and tech reviews' },
      { id: 'escalations', label: 'Escalations', href: '/work/escalations', icon: 'AlertTriangle', description: 'Technical escalation tracking' },
    ],
  },
  'business-intelligence': {
    slug: 'business-intelligence',
    name: 'Business Intelligence',
    description: 'BI workspace — dashboards, reports, data analysis',
    icon: 'BarChart3',
    color: '#8B5CF6',
    subdomain: 'business-intelligence',
    workViews: [
      { id: 'dashboards', label: 'Dashboards', href: '/work/dashboards', icon: 'LayoutDashboard', description: 'Business dashboards' },
      { id: 'reports', label: 'Reports', href: '/work/reports', icon: 'FileText', description: 'Business reports' },
      { id: 'data-explorer', label: 'Data Explorer', href: '/work/data-explorer', icon: 'Search', description: 'Ad-hoc data exploration' },
      { id: 'metrics', label: 'Metrics', href: '/work/metrics', icon: 'TrendingUp', description: 'KPI tracking' },
    ],
  },
  campaigns: {
    slug: 'campaigns',
    name: 'Campaigns',
    description: 'Campaigns workspace — campaign execution, tracking, optimization',
    icon: 'Send',
    color: '#F59E0B',
    subdomain: 'campaigns',
    workViews: [
      { id: 'active-campaigns', label: 'Active Campaigns', href: '/work/active-campaigns', icon: 'Send', description: 'Running campaigns' },
      { id: 'campaign-builder', label: 'Campaign Builder', href: '/work/campaign-builder', icon: 'Plus', description: 'Create new campaigns' },
      { id: 'audience', label: 'Audience', href: '/work/audience', icon: 'Users', description: 'Audience segments' },
      { id: 'performance', label: 'Performance', href: '/work/performance', icon: 'BarChart3', description: 'Campaign analytics' },
    ],
  },
  'knowledge-management': {
    slug: 'knowledge-management',
    name: 'Knowledge Management',
    description: 'Knowledge Management workspace — knowledge base, documentation, policies',
    icon: 'BookOpen',
    color: '#8B5CF6',
    subdomain: 'knowledge-management',
    workViews: [
      { id: 'articles', label: 'Articles', href: '/work/articles', icon: 'FileText', description: 'Knowledge articles' },
      { id: 'policies', label: 'Policies', href: '/work/policies', icon: 'Shield', description: 'Organizational policies' },
      { id: 'procedures', label: 'Procedures', href: '/work/procedures', icon: 'ListTodo', description: 'Standard procedures' },
      { id: 'taxonomy', label: 'Taxonomy', href: '/work/taxonomy', icon: 'Network', description: 'Knowledge taxonomy' },
    ],
  },
  revops: {
    slug: 'revops',
    name: 'Revenue Operations',
    description: 'RevOps workspace — revenue analytics, pipeline health, forecasting',
    icon: 'DollarSign',
    color: '#059669',
    subdomain: 'revops',
    workViews: [
      { id: 'pipeline-health', label: 'Pipeline Health', href: '/work/pipeline-health', icon: 'Activity', description: 'Pipeline health metrics' },
      { id: 'revenue-analytics', label: 'Revenue Analytics', href: '/work/revenue-analytics', icon: 'BarChart3', description: 'Revenue analysis' },
      { id: 'conversion', label: 'Conversion', href: '/work/conversion', icon: 'TrendingUp', description: 'Conversion funnel analysis' },
      { id: 'territory', label: 'Territory', href: '/work/territory', icon: 'Map', description: 'Territory planning' },
    ],
  },
  support: {
    slug: 'support',
    name: 'Support',
    description: 'Support workspace — tickets, SLA tracking, customer support',
    icon: 'Headphones',
    color: '#EF4444',
    subdomain: 'support',
    workViews: [
      { id: 'tickets', label: 'Tickets', href: '/work/tickets', icon: 'Ticket', description: 'Support tickets' },
      { id: 'sla-tracker', label: 'SLA Tracker', href: '/work/sla-tracker', icon: 'Clock', description: 'SLA compliance tracking' },
      { id: 'escalations', label: 'Escalations', href: '/work/escalations', icon: 'AlertTriangle', description: 'Escalated issues' },
      { id: 'knowledge', label: 'Support KB', href: '/work/support-kb', icon: 'BookOpen', description: 'Support knowledge base' },
    ],
  },
  brandstore: {
    slug: 'brandstore',
    name: 'Brand Store',
    description: 'Brand Store — brand assets, guidelines, templates',
    icon: 'Palette',
    color: '#D946EF',
    subdomain: 'brandstore',
    workViews: [
      { id: 'assets', label: 'Brand Assets', href: '/work/assets', icon: 'Image', description: 'Logos, images, media' },
      { id: 'guidelines', label: 'Brand Guidelines', href: '/work/guidelines', icon: 'FileText', description: 'Brand standards' },
      { id: 'templates', label: 'Templates', href: '/work/templates', icon: 'Layout', description: 'Branded templates' },
    ],
  },
  'book-of-records': {
    slug: 'book-of-records',
    name: 'Book of Records',
    description: 'Book of Records — canonical business records, audit trail',
    icon: 'Database',
    color: '#64748B',
    subdomain: 'book-of-records',
    workViews: [
      { id: 'entities', label: 'Entities', href: '/work/entities', icon: 'Database', description: 'Canonical entity records' },
      { id: 'audit-trail', label: 'Audit Trail', href: '/work/audit-trail', icon: 'FileText', description: 'Change history' },
      { id: 'reconciliation', label: 'Reconciliation', href: '/work/reconciliation', icon: 'CheckCircle', description: 'Data reconciliation' },
    ],
  },
  ops: {
    slug: 'ops',
    name: 'Ops',
    description: 'Ops workspace — operational dashboards, incident management, runbooks',
    icon: 'Terminal',
    color: '#475569',
    subdomain: 'ops',
    workViews: [
      { id: 'ops-dashboard', label: 'Ops Dashboard', href: '/work/ops-dashboard', icon: 'LayoutDashboard', description: 'Operational overview' },
      { id: 'runbooks', label: 'Runbooks', href: '/work/runbooks', icon: 'BookOpen', description: 'Operational runbooks' },
      { id: 'on-call', label: 'On-Call', href: '/work/on-call', icon: 'Phone', description: 'On-call schedule' },
      { id: 'incidents', label: 'Incidents', href: '/work/incidents', icon: 'AlertTriangle', description: 'Incident management' },
    ],
  },
}

export const SUBDOMAIN_TO_DEPARTMENT: Record<string, DepartmentSlug> = Object.fromEntries(
  Object.values(DEPARTMENT_REGISTRY).map((dept) => [dept.subdomain, dept.slug])
)

export function getDepartmentBySubdomain(subdomain: string): DepartmentDefinition | undefined {
  const slug = SUBDOMAIN_TO_DEPARTMENT[subdomain]
  return slug ? DEPARTMENT_REGISTRY[slug] : undefined
}

export function getDepartmentBySlug(slug: DepartmentSlug): DepartmentDefinition {
  return DEPARTMENT_REGISTRY[slug]
}
