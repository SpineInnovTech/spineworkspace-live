/**
 * Admin control-plane surface registry.
 *
 * This is a UI projection — canonical truth still lives in the Spine and is
 * accessed through the governed API. Each `ConsoleView` describes a control-plane
 * surface that can be rendered by `PlatformConsole`.
 */

export type AdminSurfaceId =
  | 'overview'
  | 'connectors'
  | 'marketplace'
  | 'mcp-servers'
  | 'agents'
  | 'pipelines'
  | 'automations'
  | 'observability'
  | 'governance'
  | 'settings'
  | 'organizations'
  | 'users'

export const adminSurfaceIds: AdminSurfaceId[] = [
  'overview',
  'connectors',
  'marketplace',
  'mcp-servers',
  'agents',
  'pipelines',
  'automations',
  'observability',
  'governance',
  'settings',
  'organizations',
  'users',
]

export type ConsoleStatus =
  | 'Healthy'
  | 'Active'
  | 'Degraded'
  | 'Pending'
  | 'Paused'
  | 'Revoked'

export type MarketplaceRecordKind =
  | 'connector'
  | 'mcp'
  | 'plugin'
  | 'pack'

export interface ConsoleRecord {
  id: string
  name: string
  type: string
  owner: string
  status: ConsoleStatus
  updated: string
  detail: string
  meta: string[]
  kind?: MarketplaceRecordKind
}

export interface ConsoleMetric {
  label: string
  value: string
  change: string
}

export interface ConsoleView {
  slug: AdminSurfaceId
  section: string
  eyebrow: string
  title: string
  description: string
  action: string
  icon: keyof typeof iconNames
  metrics: ConsoleMetric[]
  records: ConsoleRecord[]
  /** Approximate API routes this surface reads from / writes to. */
  apis?: string[]
  /** Backend service bindings the API routes forward to. */
  services?: string[]
  /** Runtime agents that participate in this surface. */
  agents?: string[]
  /** Primary Adaptive Spine entity projected by this surface. */
  spineEntity?: string
}

export const iconNames = {
  Activity: 'Activity',
  BookOpen: 'BookOpen',
  BrainCircuit: 'BrainCircuit',
  Cable: 'Cable',
  CloudUpload: 'CloudUpload',
  Database: 'Database',
  Gauge: 'Gauge',
  GitBranch: 'GitBranch',
  Globe2: 'Globe2',
  LayoutDashboard: 'LayoutDashboard',
  LockKeyhole: 'LockKeyhole',
  Plug: 'Plug',
  Rocket: 'Rocket',
  Server: 'Server',
  ShieldCheck: 'ShieldCheck',
  Sparkles: 'Sparkles',
  Store: 'Store',
  UsersRound: 'UsersRound',
  Workflow: 'Workflow',
} as const

const updatedAt = ['2 min ago', '18 min ago', '1 hour ago', 'Yesterday']

function withUpdated(
  items: Omit<ConsoleRecord, 'updated'>[],
): ConsoleRecord[] {
  return items.map((item, index) => ({
    ...item,
    updated: updatedAt[index % updatedAt.length],
  }))
}

function computeMetrics(records: ConsoleRecord[]): ConsoleMetric[] {
  const active = records.filter((r) =>
    ['Healthy', 'Active'].includes(r.status),
  ).length
  const issues = records.filter((r) =>
    ['Degraded', 'Pending'].includes(r.status),
  ).length
  const revoked = records.filter((r) => r.status === 'Revoked').length

  return [
    { label: 'Total', value: String(records.length), change: '+4.2%' },
    { label: 'Active', value: String(active), change: '+2.1%' },
    { label: 'Issues', value: String(issues + revoked), change: '-8.4%' },
  ]
}

const workspaceRecords = withUpdated([
  {
    id: 'acme-prod',
    name: 'Acme Production',
    type: 'Workspace',
    owner: 'Jordan Lee',
    status: 'Healthy',
    detail: 'Primary production workspace serving the customer API.',
    meta: ['us-east-1', '24 services', '99.98% uptime'],
  },
  {
    id: 'acme-staging',
    name: 'Acme Staging',
    type: 'Environment',
    owner: 'Mina Patel',
    status: 'Active',
    detail: 'Pre-release environment for integration testing.',
    meta: ['us-east-1', '18 services', 'Last deploy 42m ago'],
  },
  {
    id: 'northstar',
    name: 'Northstar Labs',
    type: 'Workspace',
    owner: 'Alex Morgan',
    status: 'Degraded',
    detail: 'A connector is reporting elevated latency.',
    meta: ['eu-west-1', '11 services', '2 alerts'],
  },
  {
    id: 'sandbox',
    name: 'Sandbox',
    type: 'Environment',
    owner: 'Taylor Kim',
    status: 'Paused',
    detail: 'Non-production workspace paused by policy.',
    meta: ['us-west-2', '4 services', 'Policy: idle'],
  },
])

const connectorRecords = withUpdated([
  {
    id: 'salesforce',
    name: 'Salesforce',
    type: 'CRM',
    owner: 'Platform team',
    status: 'Active',
    detail: 'Bidirectional CRM sync with opportunity and account projection.',
    meta: ['OAuth', 'managed', 'Last sync 2m ago'],
  },
  {
    id: 'slack',
    name: 'Slack',
    type: 'Messaging',
    owner: 'Operations',
    status: 'Active',
    detail: 'Host-delegated messaging connector for notifications and triage.',
    meta: ['2 workspaces', 'Webhook', 'Last delivery 8m ago'],
  },
  {
    id: 'sentry',
    name: 'Sentry',
    type: 'Observability',
    owner: 'Reliability',
    status: 'Degraded',
    detail: 'Event ingestion is delayed for one project.',
    meta: ['14 projects', '1 delayed stream', 'EU region'],
  },
  {
    id: 'github',
    name: 'GitHub',
    type: 'Dev Tools',
    owner: 'Platform team',
    status: 'Healthy',
    detail: 'Repository and deployment access for platform projects.',
    meta: ['OAuth', '12 repositories', 'Last sync 4m ago'],
  },
])

const mcpServerRecords = withUpdated([
  {
    id: 'iw-spine-mcp',
    name: 'IW-Spine-Network MCP',
    type: 'Protocol',
    owner: 'AI platform',
    status: 'Active',
    detail: 'Remote 19-tool protocol endpoint exposing Spine entities.',
    meta: ['19 tools', 'JSON + text fallback', 'Promoted'],
  },
  {
    id: 'mcp-pool',
    name: 'IW MCP Pool Connector',
    type: 'Pool',
    owner: 'AI platform',
    status: 'Healthy',
    detail: 'Published pool of 25+ MCP servers across environments.',
    meta: ['25 tools', 'One manifest', 'Customer Zero'],
  },
  {
    id: 'github-copilot-mcp',
    name: 'GitHub Copilot MCP',
    type: 'Provider',
    owner: 'AI platform',
    status: 'Healthy',
    detail: 'Developer-focused MCP with repo context.',
    meta: ['12 tools', 'Host aware', 'Connected'],
  },
])

const marketplaceRecords = withUpdated([
  {
    id: 'mk-0',
    name: 'Salesforce Revenue Pack',
    type: 'Pack',
    owner: 'IntegrateWise',
    status: 'Active',
    detail: 'Opportunity, renewal and pipeline projections with governed writeback.',
    meta: ['4,120 installs', 'Plugin + MCP', 'Revenue'],
    kind: 'pack',
  },
  {
    id: 'mk-1',
    name: 'IW-Spine-Network MCP',
    type: 'MCP server',
    owner: 'IntegrateWise',
    status: 'Active',
    detail: 'Remote 19-tool protocol endpoint with Open Workbench handoff.',
    meta: ['12,840 installs', '19 tools', 'Featured'],
    kind: 'mcp',
  },
  {
    id: 'mk-2',
    name: 'IW-Spine-Network Plugin',
    type: 'Plugin',
    owner: 'IntegrateWise',
    status: 'Healthy',
    detail: 'Focused control surface inside ChatGPT, Claude and compatible hosts.',
    meta: ['9,310 installs', 'Host UI', 'Featured'],
    kind: 'plugin',
  },
  {
    id: 'mk-3',
    name: 'Incident Response MCP',
    type: 'MCP server',
    owner: 'IntegrateWise',
    status: 'Active',
    detail: 'Correlate signals, propose escalations, and page on-call under approval.',
    meta: ['3,380 installs', '7 tools', 'Operations'],
    kind: 'mcp',
  },
  {
    id: 'mk-4',
    name: 'Stripe Connector',
    type: 'Connector',
    owner: 'IntegrateWise',
    status: 'Healthy',
    detail: 'Payment and payout projections with human-approval writeback.',
    meta: ['Managed OAuth', 'Spine native', 'Finance'],
    kind: 'connector',
  },
])

const agentRecords = withUpdated([
  {
    id: 'agent-twin',
    name: 'Silent Twin',
    type: 'Workbench agent',
    owner: 'AI platform',
    status: 'Active',
    detail: 'Non-authoritative cognitive participant that surfaces contextually.',
    meta: ['Reasoning', 'Governed', 'Silent by default'],
  },
  {
    id: 'agent Hermes-router',
    name: 'Hermes Router',
    type: 'Integration agent',
    owner: 'Platform team',
    status: 'Healthy',
    detail: 'Routes sync events between connectors and the Spine.',
    meta: ['Sync', 'Retries', '2 ms avg'],
  },
])

const pipelineRecords = withUpdated([
  {
    id: 'pipeline-normalize',
    name: 'Normalize → Store',
    type: 'ETL',
    owner: 'Data platform',
    status: 'Active',
    detail: 'Load, normalize, and store stage of the frozen pipeline.',
    meta: ['1.2M rows/day', '3 workers', '97% success'],
  },
  {
    id: 'pipeline-approve',
    name: 'Approve → Act',
    type: 'Governance',
    owner: 'Governance',
    status: 'Pending',
    detail: 'Human-approval gate before execution of Twin action.',
    meta: ['14 queued', 'Avg 4m wait', 'HITL'],
  },
])

const automationRecords = withUpdated([
  {
    id: 'auto-renewal',
    name: 'Renewal summary draft',
    type: 'Workflow',
    owner: 'Revenue ops',
    status: 'Active',
    detail: 'Drafts renewal summary when quote is signed and date is within 14 days.',
    meta: ['Human approve', 'Twin assemble', 'Email'],
  },
  {
    id: 'auto-incident',
    name: 'Incident escalation',
    type: 'Workflow',
    owner: 'SRE',
    status: 'Paused',
    detail: 'Proposes on-call page when correlated gateway errors exceed threshold.',
    meta: ['Pause mode', 'High-risk', 'Slack'],
  },
])

const observabilityRecords = withUpdated([
  {
    id: 'obs-gw',
    name: 'Gateway worker',
    type: 'Service',
    owner: 'SRE',
    status: 'Healthy',
    detail: 'Entry point for all platform API traffic.',
    meta: ['99.99% avail', '1.2 ms p99', 'Auto-scaling'],
  },
  {
    id: 'obs-sync',
    name: 'Sync worker',
    type: 'Service',
    owner: 'SRE',
    status: 'Degraded',
    detail: 'One connector stream is exceeding upstream timeout.',
    meta: ['3 retries', 'eu-west-1', '5 alerts'],
  },
])

const governanceRecords = withUpdated([
  {
    id: 'gov-1041',
    name: 'Draft renewal summary email',
    type: 'Proposal',
    owner: 'Twin',
    status: 'Pending',
    detail: 'Prepared from signed quote, billing history and account notes.',
    meta: ['Human approval', 'Medium risk', 'Gmail'],
  },
  {
    id: 'gov-1039',
    name: 'Page on-call for incident cluster',
    type: 'Proposal',
    owner: 'Twin',
    status: 'Revoked',
    detail: 'Denied at pre-proposal: capability scope excludes incident response.',
    meta: ['DENY', 'High risk', 'Slack'],
  },
])

const settingsRecords = withUpdated([
  {
    id: 'cfg-tenant',
    name: 'Tenant schema',
    type: 'Configuration',
    owner: 'Admin',
    status: 'Active',
    detail: 'Customer Zero tenant schema and depth matrix.',
    meta: ['v1.1', '3 roles', 'Depth matrix'],
  },
  {
    id: 'cfg-policy',
    name: 'MCP routing policy',
    type: 'Policy',
    owner: 'Governance',
    status: 'Healthy',
    detail: 'Routes MCP tool calls through resolver, health, and versioning checks.',
    meta: ['55 registered', 'v2.3', 'Strict'],
  },
])

const orgRecords = withUpdated([
  {
    id: 'org-acme',
    name: 'Acme Corp',
    type: 'Organization',
    owner: 'Admin',
    status: 'Active',
    detail: 'Production customer organization on Pro plan.',
    meta: ['Pro plan', '8 members', '$249/mo'],
  },
])

const userRecords = withUpdated([
  {
    id: 'usr-operator',
    name: 'Operator',
    type: 'User',
    owner: 'Admin',
    status: 'Active',
    detail: 'Default operator role with work, operate, governance, and admin read.',
    meta: ['Operator', '4 permissions', 'Active session'],
  },
  {
    id: 'usr-admin',
    name: 'Administrator',
    type: 'User',
    owner: 'Admin',
    status: 'Healthy',
    detail: 'Full platform and organization access.',
    meta: ['Owner', 'All resources', 'Protected'],
  },
])

interface SurfaceMapping {
  apis?: string[]
  services?: string[]
  agents?: string[]
  spineEntity?: string
}

function makeView(
  slug: AdminSurfaceId,
  section: string,
  title: string,
  description: string,
  eyebrow: string,
  icon: keyof typeof iconNames,
  records: ConsoleRecord[],
  action: string,
  mapping: SurfaceMapping = {},
): ConsoleView {
  return {
    slug,
    section,
    title,
    description,
    eyebrow,
    icon,
    records,
    metrics: computeMetrics(records),
    action,
    ...mapping,
  }
}

export const adminSurfaces: Record<AdminSurfaceId, ConsoleView> = {
  overview: makeView(
    'overview',
    'Platform',
    'Platform overview',
    'A live view of alerts, integrations, model usage, failed jobs, and approvals.',
    'Control plane',
    'LayoutDashboard',
    workspaceRecords,
    'New workspace',
    {
      apis: ['/api/v1/workspace/bootstrap', '/api/v1/workspace/discovery'],
      services: ['workflow', 'gateway'],
      agents: ['TwinAgent'],
      spineEntity: 'TimelineEvent',
    },
  ),
  connectors: makeView(
    'connectors',
    'Platform',
    'Connectors',
    'Manage external systems connected to your workspace.',
    'Platform',
    'Cable',
    connectorRecords,
    'Add connector',
    {
      apis: ['/api/v1/connections', '/api/v1/marketplace/connectors'],
      services: ['connector', 'integration-management-mcp', 'provider-management-mcp'],
      agents: ['DiscoveryAgent'],
      spineEntity: 'Connection',
    },
  ),
  marketplace: makeView(
    'marketplace',
    'Platform',
    'Marketplace',
    'Browse connectors, MCP servers, plugins and capability packs.',
    'Capability fabric',
    'Store',
    marketplaceRecords,
    'Publish listing',
    {
      apis: ['/api/v1/workspace/marketplace-items'],
      services: ['workflow', 'marketplace-installation'],
      agents: ['DiscoveryAgent'],
      spineEntity: 'Connector',
    },
  ),
  'mcp-servers': makeView(
    'mcp-servers',
    'Platform',
    'MCP servers',
    'Register and monitor Model Context Protocol servers.',
    'AI platform',
    'Server',
    mcpServerRecords,
    'Register server',
    {
      apis: ['/api/v1/connectors/mcp-pool', '/api/v1/capabilities'],
      services: ['mcp-pool', 'integration-management-mcp'],
      agents: ['DiscoveryAgent'],
      spineEntity: 'Capability',
    },
  ),
  agents: makeView(
    'agents',
    'Platform',
    'Agents',
    'Workbench agents and governed automation participants.',
    'AI platform',
    'BrainCircuit',
    agentRecords,
    'Create agent',
    {
      apis: ['/api/v1/agents'],
      services: ['agent-registry', 'iw-agent-runtime'],
      agents: ['TwinAgent', 'CoworkerAgent', 'DiscoveryAgent', 'SchemaAgent', 'TriageAgent', 'AdaptiveAutotunerAgent'],
      spineEntity: 'Capability',
    },
  ),
  pipelines: makeView(
    'pipelines',
    'Platform',
    'Pipelines',
    'Trace data and deployment pipelines from source to production.',
    'Platform',
    'GitBranch',
    pipelineRecords,
    'New pipeline',
    {
      apis: ['/api/v1/pipelines'],
      services: ['pipeline', 'loader', 'store'],
      agents: ['AdaptiveAutotunerAgent'],
      spineEntity: 'SyncJob',
    },
  ),
  automations: makeView(
    'automations',
    'Platform',
    'Automations',
    'Schedule and operate repeatable platform workflows.',
    'Platform',
    'Workflow',
    automationRecords,
    'Create automation',
    {
      apis: ['/api/v1/workflows'],
      services: ['workflow', 'task-management'],
      agents: ['CoworkerAgent'],
      spineEntity: 'SyncJob',
    },
  ),
  observability: makeView(
    'observability',
    'Observability',
    'Observability',
    'Monitor service health, incidents, and operational signals.',
    'Reliability',
    'Activity',
    observabilityRecords,
    'Create alert',
    {
      apis: ['/api/v1/telemetry'],
      services: ['telemetry', 'signals'],
      agents: ['AdaptiveAutotunerAgent'],
      spineEntity: 'TimelineEvent',
    },
  ),
  governance: makeView(
    'governance',
    'Governance',
    'Governance',
    'Review proposals, approvals, audit records, and policy gates.',
    'Trust center',
    'ShieldCheck',
    governanceRecords,
    'New proposal',
    {
      apis: ['/api/v1/workspace/governance'],
      services: ['workflow', 'hermes'],
      agents: ['TriageAgent', 'TwinAgent'],
      spineEntity: 'TimelineEvent',
    },
  ),
  settings: makeView(
    'settings',
    'Administration',
    'Settings',
    'Configure tenant schema, policies, and platform behavior.',
    'Administration',
    'LockKeyhole',
    settingsRecords,
    'New setting',
    {
      apis: ['/api/v1/auth/session', '/api/v1/keys'],
      services: ['tenants', 'admin'],
      agents: ['TwinAgent'],
    },
  ),
  organizations: makeView(
    'organizations',
    'Administration',
    'Organizations',
    'Manage organizations, plans, members, and workspace switching.',
    'Administration',
    'UsersRound',
    orgRecords,
    'Create organization',
    {
      apis: ['/api/v1/tenants'],
      services: ['tenants', 'billing'],
      agents: ['TwinAgent'],
    },
  ),
  users: makeView(
    'users',
    'Administration',
    'Users',
    'Manage members, roles, invitations, and access reviews.',
    'Administration',
    'UsersRound',
    userRecords,
    'Invite user',
    {
      apis: ['/api/v1/auth/users'],
      services: ['tenants', 'admin'],
      agents: ['TwinAgent'],
    },
  ),
}

export function isAdminSurfaceId(value: string): value is AdminSurfaceId {
  return adminSurfaceIds.includes(value as AdminSurfaceId)
}
