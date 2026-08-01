// Canonical Discovery + doctrine model for the IntegrateWise browser Workbench.
// All shapes mirror the Gateway semantic contracts (Discovery manifest,
// projections, Active Context, governance gates). This module is a bounded UI
// projection — never canonical truth. In production these are hydrated from
// GET /api/v1/workspace/discovery and /api/v1/projections/*.

/* ----------------------------------------------------------------------------
 * Discovery manifest — the frontend's first read
 * ------------------------------------------------------------------------- */

export type NavMode = 'read' | 'operate' | 'admin'

export interface NavItem {
  id: string
  label: string
  route: string
  mode: NavMode
  /** kernel term this surface projects */
  kernel?: KernelTerm
  badge?: number
}

export type KernelTerm =
  | 'WORK'
  | 'CONTEXT'
  | 'SPINE'
  | 'CONTINUITY'
  | 'WORKBENCH'
  | 'TWIN'
  | 'CAPABILITY'
  | 'GOVERNANCE'
  | 'HERMES'
  | 'SYNC'
  | 'BRIDGE'
  | 'OUTCOME'

export interface DiscoveryManifest {
  tenant: { id: string; workspaceId: string; name: string }
  identity: { userId: string; name: string; role: string; permissions: string[] }
  navigation: NavItem[]
  activation: {
    state: 'not_started' | 'in_progress' | 'ready' | 'blocked'
    blockers: string[]
  }
  profile: 'cz-mcp-workbench' | 'external-mcp-workbench'
  spineNetworkId: string
}

export const discovery: DiscoveryManifest = {
  tenant: { id: 'iw-customer-zero', workspaceId: 'ws_core', name: 'Customer Zero' },
  identity: {
    userId: 'usr_operator',
    name: 'Operator',
    role: 'Operator',
    permissions: ['work.read', 'work.operate', 'governance.decide', 'admin.read'],
  },
  profile: 'cz-mcp-workbench',
  spineNetworkId: 'spn_0xA1B',
  activation: { state: 'ready', blockers: [] },
  navigation: [
    { id: 'home', label: 'Home', route: '/', mode: 'read', kernel: 'WORK' },
    { id: 'my-work', label: 'My Work', route: '/my-work', mode: 'operate', kernel: 'WORK', badge: 6 },
    { id: 'communications', label: 'Communications', route: '/communications', mode: 'read', kernel: 'CONTINUITY', badge: 3 },
    { id: 'workbench', label: 'Workbench', route: '/workbench', mode: 'operate', kernel: 'WORKBENCH' },
    { id: 'network', label: 'Network', route: '/network', mode: 'operate', kernel: 'BRIDGE' },
    { id: 'marketplace', label: 'Marketplace', route: '/marketplace', mode: 'read', kernel: 'CAPABILITY' },
    { id: 'governance', label: 'Governance', route: '/governance', mode: 'operate', kernel: 'GOVERNANCE', badge: 5 },
    { id: 'admin', label: 'Administration', route: '/admin', mode: 'admin', kernel: 'SPINE' },
  ],
}

/* ----------------------------------------------------------------------------
 * OODA — the human control grammar (the "Four Buttons")
 * ------------------------------------------------------------------------- */

export interface OodaAction {
  phase: 'Observe' | 'Orient' | 'Decide' | 'Act'
  label: string
  meaning: string
  approval: 'none' | 'policy' | 'human'
}

export const fourButtons: OodaAction[] = [
  { phase: 'Observe', label: 'Store in Spine', meaning: 'Capture truth', approval: 'none' },
  { phase: 'Orient', label: 'Ask your Twin', meaning: 'Understand the work', approval: 'none' },
  { phase: 'Decide', label: 'Assign your Twin', meaning: 'Delegate intent', approval: 'policy' },
  { phase: 'Act', label: "Approve Twin's Action", meaning: 'Authorize execution', approval: 'human' },
]

/* ----------------------------------------------------------------------------
 * Active Context — assembled from material clicks, keeps Twin silent
 * ------------------------------------------------------------------------- */

export type Freshness = 'live' | 'fresh' | 'stale'

export interface ContextEvidence {
  id: string
  label: string
  source: string
  freshness: Freshness
}

export interface ActiveContext {
  entityLabel: string
  entityType: string
  projectionId: string
  contractVersion: string
  freshness: Freshness
  oodaPhase: OodaAction['phase']
  relationships: { label: string; type: string }[]
  timeline: { at: string; event: string }[]
  evidence: ContextEvidence[]
  capabilities: { key: string; approval: 'none' | 'policy' | 'human' }[]
  /** Twin stays silent unless a material signal qualifies */
  twinSignal?: string
}

export const activeContext: ActiveContext = {
  entityLabel: 'Acme Corp — Renewal Q3',
  entityType: 'Opportunity',
  projectionId: 'proj.opportunity.detail',
  contractVersion: 'v1.4',
  freshness: 'live',
  oodaPhase: 'Orient',
  relationships: [
    { label: 'Acme Corp', type: 'Account' },
    { label: 'Master Services Agreement', type: 'Document' },
    { label: 'J. Rivera', type: 'Contact' },
    { label: 'INV-20418', type: 'Invoice' },
  ],
  timeline: [
    { at: '2m', event: 'Quote signed in DocuSign' },
    { at: '1h', event: 'Stage moved to Negotiation' },
    { at: '4h', event: 'Twin assembled renewal context' },
    { at: '1d', event: 'Support ticket #4471 resolved' },
  ],
  evidence: [
    { id: 'ev1', label: 'Signed quote', source: 'DocuSign', freshness: 'live' },
    { id: 'ev2', label: 'Billing history', source: 'Stripe', freshness: 'fresh' },
    { id: 'ev3', label: 'Account notes', source: 'Workbench', freshness: 'fresh' },
    { id: 'ev4', label: 'Last QBR deck', source: 'Google Drive', freshness: 'stale' },
  ],
  capabilities: [
    { key: 'draft.renewal.email', approval: 'human' },
    { key: 'update.opportunity.stage', approval: 'policy' },
    { key: 'summarize.account', approval: 'none' },
  ],
  twinSignal: 'Renewal date is 14 days out and the quote is signed — ready to prepare a summary when asked.',
}

/* ----------------------------------------------------------------------------
 * Governance — two gates
 * ------------------------------------------------------------------------- */

export type ProposalState =
  | 'ALLOW_TO_PROPOSE'
  | 'AWAIT_HUMAN_APPROVAL'
  | 'HUMAN_APPROVED'
  | 'DENY'

export interface PreProposalGate {
  authority: 'pass' | 'fail'
  scope: 'pass' | 'fail'
  policy: 'pass' | 'fail'
}

export interface PostProposalGate {
  risk: 'low' | 'medium' | 'high'
  evidence: 'complete' | 'partial'
  confidence: number // 0..1
}

export interface Proposal {
  id: string
  title: string
  detail: string
  capability: string
  target: string
  requestedBy: 'Twin'
  requestedAt: string
  pre: PreProposalGate
  post: PostProposalGate
  state: ProposalState
}

export const proposals: Proposal[] = [
  {
    id: 'gov-1041',
    title: 'Draft renewal summary email — Acme Corp',
    detail:
      'Prepared from signed quote, billing history and account notes. Twin drafted; no send occurs until approved.',
    capability: 'draft.renewal.email',
    target: 'Gmail · Workspaces',
    requestedBy: 'Twin',
    requestedAt: '4m ago',
    pre: { authority: 'pass', scope: 'pass', policy: 'pass' },
    post: { risk: 'medium', evidence: 'complete', confidence: 0.86 },
    state: 'AWAIT_HUMAN_APPROVAL',
  },
  {
    id: 'gov-1040',
    title: 'Move 8 opportunities to Negotiation',
    detail:
      'Stage change based on signed-quote signals from DocuSign. Reversible via projection re-write.',
    capability: 'update.opportunity.stage',
    target: 'Salesforce · Prod',
    requestedBy: 'Twin',
    requestedAt: '11m ago',
    pre: { authority: 'pass', scope: 'pass', policy: 'pass' },
    post: { risk: 'low', evidence: 'complete', confidence: 0.94 },
    state: 'AWAIT_HUMAN_APPROVAL',
  },
  {
    id: 'gov-1039',
    title: 'Page #on-call for incident cluster',
    detail:
      '14 correlated gateway errors in 20 minutes. High-risk action requires explicit human authority.',
    capability: 'notify.oncall',
    target: 'Slack · #on-call',
    requestedBy: 'Twin',
    requestedAt: '18m ago',
    pre: { authority: 'pass', scope: 'pass', policy: 'pass' },
    post: { risk: 'high', evidence: 'partial', confidence: 0.71 },
    state: 'AWAIT_HUMAN_APPROVAL',
  },
  {
    id: 'gov-1038',
    title: 'Batch-create 12 Jira issues from triaged intake',
    detail: 'Labels and priorities pre-mapped from this morning’s classified signals.',
    capability: 'create.jira.issues',
    target: 'Jira · SPINE',
    requestedBy: 'Twin',
    requestedAt: '32m ago',
    pre: { authority: 'pass', scope: 'pass', policy: 'pass' },
    post: { risk: 'low', evidence: 'complete', confidence: 0.91 },
    state: 'AWAIT_HUMAN_APPROVAL',
  },
  {
    id: 'gov-1037',
    title: 'Reconcile Stripe payouts to ledger',
    detail: 'Denied at pre-proposal: capability scope excludes finance write for current role.',
    capability: 'reconcile.payouts',
    target: 'Stripe · Ledger',
    requestedBy: 'Twin',
    requestedAt: '1h ago',
    pre: { authority: 'pass', scope: 'fail', policy: 'pass' },
    post: { risk: 'high', evidence: 'partial', confidence: 0.44 },
    state: 'DENY',
  },
]

/* ----------------------------------------------------------------------------
 * Network — connectors with origin + precedence
 * ------------------------------------------------------------------------- */

export type ConnectorOrigin = 'iw_direct' | 'host_delegated' | 'host_composed'
export type ConnectorState = 'connected' | 'available' | 'degraded' | 'unavailable'

export type ConnectorCategory =
  | 'CRM'
  | 'Messaging'
  | 'Dev Tools'
  | 'Storage'
  | 'Finance'
  | 'Productivity'
  | 'Data'
  | 'Support'
  | 'MCP'

/**
 * Connector type taxonomy per the IW connector architecture:
 * - managed: OAuth handled by SpineWorkspace, credentials stored securely
 * - mcp: AI-native structured tools via MCP protocol
 * - oauth: Generic OAuth provider (user supplies tenant credentials)
 * - api_key: API key / token auth (no OAuth)
 * - custom: Customer-built, private to their workspace
 */
export type ConnectorType = 'managed' | 'mcp' | 'oauth' | 'api_key' | 'custom'

export const connectorTypeLabel: Record<ConnectorType, string> = {
  managed: 'Managed',
  mcp: 'MCP',
  oauth: 'OAuth',
  api_key: 'API Key',
  custom: 'Custom',
}

export interface Connector {
  id: string
  name: string
  category: ConnectorCategory
  /** Connector type defines authentication and ownership model */
  type: ConnectorType
  state: ConnectorState
  origin: ConnectorOrigin | null
  /** True when this connector also exposes an MCP server */
  mcp: boolean
}

const connectorSeed: Array<
  [string, ConnectorCategory, ConnectorType, ConnectorState, ConnectorOrigin | null, boolean]
> = [
  ['Salesforce',       'CRM',         'managed', 'connected',   'iw_direct',      true],
  ['HubSpot',          'CRM',         'managed', 'connected',   'iw_direct',      true],
  ['Pipedrive',        'CRM',         'managed', 'available',   null,             false],
  ['Zoho CRM',         'CRM',         'oauth',   'available',   null,             false],
  ['Slack',            'Messaging',   'managed', 'connected',   'host_delegated', true],
  ['Microsoft Teams',  'Messaging',   'managed', 'degraded',    'iw_direct',      false],
  ['Discord',          'Messaging',   'oauth',   'available',   null,             true],
  ['Telegram',         'Messaging',   'api_key', 'available',   null,             false],
  ['GitHub',           'Dev Tools',   'managed', 'connected',   'iw_direct',      true],
  ['GitLab',           'Dev Tools',   'oauth',   'available',   null,             true],
  ['Jira',             'Dev Tools',   'managed', 'connected',   'iw_direct',      true],
  ['Linear',           'Dev Tools',   'managed', 'connected',   'host_composed',  true],
  ['Sentry',           'Dev Tools',   'managed', 'degraded',    'iw_direct',      true],
  ['CircleCI',         'Dev Tools',   'oauth',   'available',   null,             false],
  ['Google Drive',     'Storage',     'managed', 'connected',   'host_delegated', false],
  ['Dropbox',          'Storage',     'oauth',   'available',   null,             false],
  ['Box',              'Storage',     'oauth',   'available',   null,             false],
  ['OneDrive',         'Storage',     'oauth',   'unavailable', null,             false],
  ['Stripe',           'Finance',     'managed', 'connected',   'iw_direct',      true],
  ['QuickBooks',       'Finance',     'oauth',   'available',   null,             false],
  ['Xero',             'Finance',     'oauth',   'available',   null,             false],
  ['Brex',             'Finance',     'api_key', 'available',   null,             false],
  ['Notion',           'Productivity','managed', 'connected',   'iw_direct',      true],
  ['Coda',             'Productivity','oauth',   'available',   null,             false],
  ['Airtable',         'Productivity','managed', 'connected',   'iw_direct',      true],
  ['Asana',            'Productivity','oauth',   'available',   null,             false],
  ['Monday.com',       'Productivity','oauth',   'available',   null,             false],
  ['Trello',           'Productivity','oauth',   'available',   null,             false],
  ['Snowflake',        'Data',        'api_key', 'available',   null,             true],
  ['BigQuery',         'Data',        'oauth',   'available',   null,             true],
  ['Postgres',         'Data',        'api_key', 'connected',   'iw_direct',      true],
  ['MySQL',            'Data',        'api_key', 'available',   null,             false],
  ['Zendesk',          'Support',     'managed', 'connected',   'iw_direct',      true],
  ['Intercom',         'Support',     'managed', 'available',   null,             true],
  ['Freshdesk',        'Support',     'managed', 'available',   null,             false],
  ['Help Scout',       'Support',     'managed', 'available',   null,             false],
  // MCP pool entries — all type 'mcp'
  ['IW MCP Bridge',          'MCP', 'mcp', 'connected', 'iw_direct', true],
  ['Cloudflare MCP',          'MCP', 'mcp', 'connected', 'iw_direct', true],
  ['GitHub Copilot MCP',      'MCP', 'mcp', 'connected', 'iw_direct', true],
  ['Memory MCP',              'MCP', 'mcp', 'connected', 'iw_direct', true],
  ['Sequential Thinking MCP', 'MCP', 'mcp', 'connected', 'iw_direct', true],
  ['Playwright MCP',          'MCP', 'mcp', 'connected', 'iw_direct', true],
  ['Brave Search MCP',        'MCP', 'mcp', 'available', null,        true],
  ['Firecrawl MCP',           'MCP', 'mcp', 'available', null,        true],
  ['Linear MCP',              'MCP', 'mcp', 'available', null,        true],
  ['Notion MCP',              'MCP', 'mcp', 'available', null,        true],
  ['Sentry MCP',              'MCP', 'mcp', 'available', null,        true],
  ['PostHog MCP',             'MCP', 'mcp', 'available', null,        true],
  ['HubSpot MCP',             'MCP', 'mcp', 'available', null,        true],
  ['Grafana MCP',             'MCP', 'mcp', 'available', null,        true],
]

export const connectors: Connector[] = connectorSeed.map(
  ([name, category, type, state, origin, mcp]) => ({
    id: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    name,
    category,
    type,
    state,
    origin,
    mcp,
  }),
)

export const connectorTotal = 64

/* ----------------------------------------------------------------------------
 * Extended connector catalog — sourced from iw-plugin-marketplace (customer-zero)
 * 65 connectors with features, Spine-native flags, and Network publication status.
 * Used by the rich NetworkCatalog Connect tab and Marketplace surfaces.
 * --------------------------------------------------------------------------- */

export type ExtendedCategory =
  | 'All'
  | 'CRM'
  | 'Communication'
  | 'Productivity'
  | 'Finance'
  | 'DevOps'
  | 'Marketing'
  | 'Data'
  | 'AI'
  | 'Infrastructure'

export type ExtendedAuthType = 'oauth2' | 'api_key' | 'webhook'

export interface ExtendedConnector {
  id: string
  name: string
  provider: string
  description: string
  category: ExtendedCategory
  /** Brand hex color for fallback logo */
  color: string
  authType: ExtendedAuthType
  features: string[]
  docsUrl: string
  popular?: boolean
  /** Connector has first-class Spine integration */
  spineNative?: boolean
  /** Connector capability graph is published to IW-Spine-Network */
  publishedToNetwork?: boolean
}

export const extendedCatalog: ExtendedConnector[] = [
  // CRM
  { id: 'hubspot',    name: 'HubSpot',    provider: 'HubSpot',    description: 'Contacts, deals, companies and tickets', category: 'CRM', color: '#FF7A59', authType: 'oauth2',  features: ['Contacts', 'Deals', 'Companies', 'Tickets', 'Pipeline'], docsUrl: 'https://developers.hubspot.com',   popular: true, publishedToNetwork: true },
  { id: 'salesforce', name: 'Salesforce', provider: 'Salesforce', description: 'CRM records, opportunities and cases',   category: 'CRM', color: '#00A1E0', authType: 'oauth2',  features: ['Leads', 'Opportunities', 'Accounts', 'Cases'],            docsUrl: 'https://developer.salesforce.com', publishedToNetwork: true },
  { id: 'pipedrive',  name: 'Pipedrive',  provider: 'Pipedrive',  description: 'Deals, people and organizations',        category: 'CRM', color: '#2B2D42', authType: 'api_key', features: ['Deals', 'People', 'Organizations', 'Activities'],         docsUrl: 'https://developers.pipedrive.com' },
  { id: 'attio',      name: 'Attio',      provider: 'Attio',      description: 'Modern CRM with relationship intelligence', category: 'CRM', color: '#6C47FF', authType: 'api_key', features: ['Records', 'Lists', 'Notes', 'Tasks'], docsUrl: 'https://developers.attio.com', spineNative: true },
  { id: 'zoho-crm',   name: 'Zoho CRM',   provider: 'Zoho',       description: 'Leads, accounts, deals and contacts',   category: 'CRM', color: '#E42527', authType: 'oauth2',  features: ['Leads', 'Accounts', 'Deals', 'Contacts'],                 docsUrl: 'https://www.zoho.com/crm/developer' },
  { id: 'close',      name: 'Close',      provider: 'Close',      description: 'Leads, contacts, opportunities',        category: 'CRM', color: '#5CC05C', authType: 'api_key', features: ['Leads', 'Contacts', 'Opportunities'],                     docsUrl: 'https://developer.close.com' },
  // Communication
  { id: 'slack',      name: 'Slack',            provider: 'Slack',     description: 'Messages, channels, and commands',       category: 'Communication', color: '#4A154B', authType: 'oauth2',  features: ['Messages', 'Channels', 'Commands', 'Mentions'],       docsUrl: 'https://api.slack.com',    popular: true, publishedToNetwork: true },
  { id: 'gmail',      name: 'Gmail',            provider: 'Google',    description: 'Email send, read, and manage',           category: 'Communication', color: '#EA4335', authType: 'oauth2',  features: ['Read', 'Send', 'Labels', 'Threads'],                  docsUrl: 'https://developers.google.com/gmail', popular: true, publishedToNetwork: true },
  { id: 'discord',    name: 'Discord',          provider: 'Discord',   description: 'Server messages and interactions',       category: 'Communication', color: '#5865F2', authType: 'oauth2',  features: ['Messages', 'Guilds', 'Interactions'],                 docsUrl: 'https://discord.com/developers' },
  { id: 'teams',      name: 'Microsoft Teams',  provider: 'Microsoft', description: 'Teams messages and meetings',            category: 'Communication', color: '#6264A7', authType: 'oauth2',  features: ['Messages', 'Channels', 'Meetings'],                   docsUrl: 'https://learn.microsoft.com/en-us/graph' },
  { id: 'intercom',   name: 'Intercom',         provider: 'Intercom',  description: 'Customer conversations and support',     category: 'Communication', color: '#1F8EED', authType: 'oauth2',  features: ['Conversations', 'Users', 'Companies', 'Events'],      docsUrl: 'https://developers.intercom.com', publishedToNetwork: true },
  { id: 'zendesk',    name: 'Zendesk',          provider: 'Zendesk',   description: 'Tickets, users and organizations',       category: 'Communication', color: '#03363D', authType: 'oauth2',  features: ['Tickets', 'Users', 'Organizations'],                  docsUrl: 'https://developer.zendesk.com' },
  { id: 'helpscout',  name: 'Help Scout',       provider: 'Help Scout', description: 'Conversations, customers, mailboxes',  category: 'Communication', color: '#1292EE', authType: 'oauth2',  features: ['Conversations', 'Customers', 'Mailboxes'],            docsUrl: 'https://developer.helpscout.com' },
  { id: 'front',      name: 'Front',            provider: 'Front',     description: 'Conversations, inboxes, teammates',      category: 'Communication', color: '#FA3B1B', authType: 'oauth2',  features: ['Conversations', 'Inboxes', 'Teammates'],              docsUrl: 'https://dev.frontapp.com' },
  { id: 'twilio',     name: 'Twilio',           provider: 'Twilio',    description: 'SMS, voice, and messaging',              category: 'Communication', color: '#F22F46', authType: 'api_key', features: ['SMS', 'Voice', 'Messaging', 'Verify'],               docsUrl: 'https://www.twilio.com/docs' },
  { id: 'zoom',       name: 'Zoom',             provider: 'Zoom',      description: 'Meetings, webinars and recordings',      category: 'Communication', color: '#2D8CFF', authType: 'oauth2',  features: ['Meetings', 'Webinars', 'Recordings'],                 docsUrl: 'https://marketplace.zoom.us/docs/api-reference' },
  // Productivity
  { id: 'notion',          name: 'Notion',          provider: 'Notion',    description: 'Pages, databases and knowledge',     category: 'Productivity', color: '#191919', authType: 'oauth2',  features: ['Pages', 'Databases', 'Comments', 'Search'],      docsUrl: 'https://developers.notion.com', popular: true },
  { id: 'google-calendar', name: 'Google Calendar', provider: 'Google',    description: 'Events, schedules and availability', category: 'Productivity', color: '#4285F4', authType: 'oauth2',  features: ['Events', 'Calendars', 'RSVP', 'Availability'],   docsUrl: 'https://developers.google.com/calendar', publishedToNetwork: true },
  { id: 'linear',          name: 'Linear',          provider: 'Linear',    description: 'Issues, projects and cycles',        category: 'Productivity', color: '#5E6AD2', authType: 'api_key', features: ['Issues', 'Projects', 'Cycles', 'Roadmaps'],      docsUrl: 'https://developers.linear.app', spineNative: true },
  { id: 'asana',           name: 'Asana',           provider: 'Asana',     description: 'Tasks, projects and portfolios',     category: 'Productivity', color: '#FC636B', authType: 'oauth2',  features: ['Tasks', 'Projects', 'Portfolios'],                docsUrl: 'https://developers.asana.com' },
  { id: 'todoist',         name: 'Todoist',         provider: 'Doist',     description: 'Tasks, labels and projects',         category: 'Productivity', color: '#DB4035', authType: 'oauth2',  features: ['Tasks', 'Projects', 'Labels'],                    docsUrl: 'https://developer.todoist.com' },
  { id: 'google-drive',    name: 'Google Drive',    provider: 'Google',    description: 'Files, folders and documents',       category: 'Productivity', color: '#34A853', authType: 'oauth2',  features: ['Files', 'Folders', 'Sharing', 'Search'],          docsUrl: 'https://developers.google.com/drive' },
  { id: 'coda',            name: 'Coda',            provider: 'Coda',      description: 'Docs, tables and automations',       category: 'Productivity', color: '#F46A54', authType: 'api_key', features: ['Docs', 'Tables', 'Rows', 'Automations'],          docsUrl: 'https://coda.io/developers', spineNative: true },
  { id: 'clickup',         name: 'ClickUp',         provider: 'ClickUp',   description: 'Tasks, docs, goals and spaces',      category: 'Productivity', color: '#7B68EE', authType: 'api_key', features: ['Tasks', 'Docs', 'Goals', 'Spaces'],               docsUrl: 'https://clickup.com/api' },
  { id: 'trello',          name: 'Trello',          provider: 'Atlassian', description: 'Boards, lists and cards',            category: 'Productivity', color: '#0052CC', authType: 'oauth2',  features: ['Boards', 'Lists', 'Cards'],                       docsUrl: 'https://developer.atlassian.com/cloud/trello' },
  { id: 'confluence',      name: 'Confluence',      provider: 'Atlassian', description: 'Pages, spaces and templates',        category: 'Productivity', color: '#0052CC', authType: 'oauth2',  features: ['Pages', 'Spaces', 'Templates'],                   docsUrl: 'https://developer.atlassian.com/cloud/confluence' },
  { id: 'dropbox',         name: 'Dropbox',         provider: 'Dropbox',   description: 'Files, folders and sharing',         category: 'Productivity', color: '#0061FF', authType: 'oauth2',  features: ['Files', 'Folders', 'Sharing'],                    docsUrl: 'https://www.dropbox.com/developers' },
  { id: 'box',             name: 'Box',             provider: 'Box',       description: 'Files, folders and collaboration',   category: 'Productivity', color: '#0061D5', authType: 'oauth2',  features: ['Files', 'Folders', 'Collaboration'],              docsUrl: 'https://developer.box.com' },
  // Finance
  { id: 'stripe',     name: 'Stripe',     provider: 'Stripe',    description: 'Payments, subscriptions and invoices', category: 'Finance', color: '#635BFF', authType: 'api_key', features: ['Payments', 'Subscriptions', 'Invoices', 'Customers'], docsUrl: 'https://stripe.com/docs/api',  popular: true, publishedToNetwork: true },
  { id: 'quickbooks', name: 'QuickBooks', provider: 'Intuit',    description: 'Accounting, invoices and expenses',    category: 'Finance', color: '#2CA01C', authType: 'oauth2',  features: ['Invoices', 'Expenses', 'Reports', 'Customers'],       docsUrl: 'https://developer.intuit.com' },
  { id: 'xero',       name: 'Xero',       provider: 'Xero',      description: 'Accounting and payroll',               category: 'Finance', color: '#13B5EA', authType: 'oauth2',  features: ['Invoices', 'Contacts', 'Bank Feeds', 'Payroll'],      docsUrl: 'https://developer.xero.com' },
  { id: 'chargebee',  name: 'Chargebee',  provider: 'Chargebee', description: 'Subscription billing and revenue ops', category: 'Finance', color: '#FF6B2B', authType: 'api_key', features: ['Subscriptions', 'Invoices', 'Customers', 'Plans'],    docsUrl: 'https://apidocs.chargebee.com' },
  // DevOps
  { id: 'github',     name: 'GitHub',     provider: 'GitHub',    description: 'Repos, issues, PRs and CI',               category: 'DevOps', color: '#24292F', authType: 'oauth2',  features: ['Repos', 'Issues', 'PRs', 'Deployments'],      docsUrl: 'https://docs.github.com/en/rest', popular: true, publishedToNetwork: true },
  { id: 'vercel',     name: 'Vercel',     provider: 'Vercel',    description: 'Deployments, projects and domains',        category: 'DevOps', color: '#000000', authType: 'api_key', features: ['Deployments', 'Projects', 'Domains', 'Logs'],  docsUrl: 'https://vercel.com/docs/rest-api', spineNative: true },
  { id: 'jira',       name: 'Jira',       provider: 'Atlassian', description: 'Issues, sprints and epics',                category: 'DevOps', color: '#0052CC', authType: 'oauth2',  features: ['Issues', 'Sprints', 'Epics', 'Boards'],        docsUrl: 'https://developer.atlassian.com/cloud/jira' },
  { id: 'pagerduty',  name: 'PagerDuty',  provider: 'PagerDuty', description: 'Incidents, alerts and on-call',            category: 'DevOps', color: '#06AC38', authType: 'api_key', features: ['Incidents', 'Alerts', 'Services', 'On-Call'],   docsUrl: 'https://developer.pagerduty.com' },
  { id: 'sentry',     name: 'Sentry',     provider: 'Sentry',    description: 'Errors, performance and sessions',         category: 'DevOps', color: '#362D59', authType: 'api_key', features: ['Errors', 'Performance', 'Sessions', 'Releases'], docsUrl: 'https://docs.sentry.io/api' },
  { id: 'gitlab',     name: 'GitLab',     provider: 'GitLab',    description: 'Repos, CI/CD and merge requests',          category: 'DevOps', color: '#FC6D26', authType: 'oauth2',  features: ['Repos', 'CI/CD', 'Merge Requests'],            docsUrl: 'https://docs.gitlab.com/ee/api' },
  { id: 'datadog',    name: 'Datadog',    provider: 'Datadog',   description: 'Metrics, logs and APM',                    category: 'DevOps', color: '#632CA6', authType: 'api_key', features: ['Metrics', 'Logs', 'APM', 'Alerts'],            docsUrl: 'https://docs.datadoghq.com/api' },
  // Marketing
  { id: 'apollo',    name: 'Apollo.io', provider: 'Apollo',    description: 'Prospecting, sequences and enrichment',  category: 'Marketing', color: '#FF6B35', authType: 'api_key', features: ['Contacts', 'Sequences', 'Enrichment', 'Lists'],    docsUrl: 'https://apolloio.github.io/apollo-api-docs', spineNative: true },
  { id: 'mailchimp', name: 'Mailchimp', provider: 'Mailchimp', description: 'Campaigns, lists and automation',        category: 'Marketing', color: '#FFE01B', authType: 'api_key', features: ['Campaigns', 'Lists', 'Automation', 'Reports'],    docsUrl: 'https://mailchimp.com/developer' },
  { id: 'sendgrid',  name: 'SendGrid',  provider: 'Twilio',    description: 'Email delivery and analytics',           category: 'Marketing', color: '#1A82E2', authType: 'api_key', features: ['Send', 'Templates', 'Stats', 'Suppressions'],     docsUrl: 'https://docs.sendgrid.com' },
  { id: 'mixpanel',  name: 'Mixpanel',  provider: 'Mixpanel',  description: 'Product analytics and cohorts',          category: 'Marketing', color: '#7856FF', authType: 'api_key', features: ['Events', 'Users', 'Funnels', 'Cohorts'],           docsUrl: 'https://developer.mixpanel.com' },
  { id: 'amplitude', name: 'Amplitude', provider: 'Amplitude', description: 'Product analytics and experiments',      category: 'Marketing', color: '#1954A0', authType: 'api_key', features: ['Events', 'Users', 'Funnels', 'Experiments'],       docsUrl: 'https://www.docs.developers.amplitude.com' },
  { id: 'segment',   name: 'Segment',   provider: 'Twilio',    description: 'Customer data platform',                 category: 'Marketing', color: '#52BD95', authType: 'api_key', features: ['Tracks', 'Identifies', 'Sources', 'Destinations'], docsUrl: 'https://segment.com/docs/connections/sources/catalog' },
  { id: 'klaviyo',   name: 'Klaviyo',   provider: 'Klaviyo',   description: 'Email, SMS and loyalty for ecommerce',   category: 'Marketing', color: '#000000', authType: 'api_key', features: ['Campaigns', 'Flows', 'Lists', 'Profiles'],         docsUrl: 'https://developers.klaviyo.com' },
  // Data
  { id: 'postgres',  name: 'PostgreSQL', provider: 'PostgreSQL', description: 'SQL database queries and writes',   category: 'Data', color: '#336791', authType: 'api_key', features: ['Query', 'Write', 'Schema', 'Functions'],          docsUrl: 'https://www.postgresql.org/docs', spineNative: true },
  { id: 'snowflake', name: 'Snowflake',  provider: 'Snowflake',  description: 'Cloud data warehouse',             category: 'Data', color: '#29B5E8', authType: 'api_key', features: ['Query', 'Warehouses', 'Schemas', 'Tasks'],         docsUrl: 'https://docs.snowflake.com' },
  { id: 'bigquery',  name: 'BigQuery',   provider: 'Google',     description: 'Analytics data warehouse',         category: 'Data', color: '#669DF6', authType: 'oauth2',  features: ['Query', 'Jobs', 'Tables', 'Datasets'],             docsUrl: 'https://cloud.google.com/bigquery/docs' },
  { id: 'airtable',  name: 'Airtable',   provider: 'Airtable',   description: 'Bases, tables and records',        category: 'Data', color: '#FFBF00', authType: 'api_key', features: ['Records', 'Tables', 'Views', 'Automations'],       docsUrl: 'https://airtable.com/developers' },
  { id: 'mongodb',   name: 'MongoDB',    provider: 'MongoDB',    description: 'Document database and Atlas',      category: 'Data', color: '#00ED64', authType: 'api_key', features: ['Collections', 'Documents', 'Indexes', 'Atlas'],    docsUrl: 'https://www.mongodb.com/docs/atlas' },
  // AI
  { id: 'openai',      name: 'OpenAI',       provider: 'OpenAI',       description: 'GPT models, embeddings and fine-tuning',  category: 'AI', color: '#10A37F', authType: 'api_key', features: ['Chat', 'Embeddings', 'Images', 'Fine-tune'],           docsUrl: 'https://platform.openai.com/docs', spineNative: true },
  { id: 'anthropic',   name: 'Anthropic',    provider: 'Anthropic',    description: 'Claude models and constitutional AI',     category: 'AI', color: '#D4A574', authType: 'api_key', features: ['Messages', 'Vision', 'Tool Use', 'Streaming'],         docsUrl: 'https://docs.anthropic.com', spineNative: true, publishedToNetwork: true },
  { id: 'huggingface', name: 'Hugging Face', provider: 'Hugging Face', description: 'Models, datasets and spaces',            category: 'AI', color: '#FFD21E', authType: 'api_key', features: ['Inference', 'Models', 'Datasets', 'Spaces'],           docsUrl: 'https://huggingface.co/docs/api-inference' },
  { id: 'perplexity',  name: 'Perplexity',   provider: 'Perplexity AI', description: 'AI search and research',               category: 'AI', color: '#1FB8CD', authType: 'api_key', features: ['Search', 'Research', 'Citations'],                      docsUrl: 'https://docs.perplexity.ai', spineNative: true },
  { id: 'mistral',     name: 'Mistral AI',   provider: 'Mistral',      description: 'Open-source frontier models',            category: 'AI', color: '#FF7000', authType: 'api_key', features: ['Chat', 'Embeddings', 'Code', 'Streaming'],              docsUrl: 'https://docs.mistral.ai' },
  { id: 'cohere',      name: 'Cohere',       provider: 'Cohere',       description: 'Language AI for enterprise',             category: 'AI', color: '#D18EE2', authType: 'api_key', features: ['Generate', 'Embed', 'Classify', 'Rerank'],              docsUrl: 'https://docs.cohere.com' },
  // Infrastructure
  { id: 'cloudflare', name: 'Cloudflare',    provider: 'Cloudflare', description: 'Workers, KV, D1 and R2 storage',       category: 'Infrastructure', color: '#F48120', authType: 'api_key', features: ['Workers', 'KV', 'D1', 'R2', 'Pages'],        docsUrl: 'https://developers.cloudflare.com', spineNative: true },
  { id: 'aws',        name: 'AWS',           provider: 'Amazon',     description: 'S3, Lambda, SQS and more',              category: 'Infrastructure', color: '#FF9900', authType: 'api_key', features: ['S3', 'Lambda', 'SQS', 'DynamoDB'],            docsUrl: 'https://docs.aws.amazon.com' },
  { id: 'supabase',   name: 'Supabase',      provider: 'Supabase',   description: 'Postgres, Auth, Storage and Realtime',  category: 'Infrastructure', color: '#3ECF8E', authType: 'api_key', features: ['Postgres', 'Auth', 'Storage', 'Realtime'],    docsUrl: 'https://supabase.com/docs', spineNative: true },
  { id: 'neon',       name: 'Neon',          provider: 'Neon',       description: 'Serverless Postgres with branching',    category: 'Infrastructure', color: '#00E59B', authType: 'api_key', features: ['Postgres', 'Branches', 'Compute', 'Pooling'],  docsUrl: 'https://neon.tech/docs', spineNative: true },
  { id: 'upstash',    name: 'Upstash Redis', provider: 'Upstash',    description: 'Serverless Redis for edge',             category: 'Infrastructure', color: '#00E9A3', authType: 'api_key', features: ['Redis', 'Kafka', 'QStash', 'Search'],          docsUrl: 'https://docs.upstash.com', spineNative: true },
  { id: 'n8n',        name: 'n8n',           provider: 'n8n',        description: 'Workflow automation and integrations',  category: 'Infrastructure', color: '#EA4B71', authType: 'api_key', features: ['Workflows', 'Triggers', 'Actions', 'Webhooks'],  docsUrl: 'https://docs.n8n.io', spineNative: true },
  { id: 'zapier',     name: 'Zapier',        provider: 'Zapier',     description: '5000+ app automations',                category: 'Infrastructure', color: '#FF4A00', authType: 'api_key', features: ['Triggers', 'Actions', 'Zaps', 'Webhooks'],       docsUrl: 'https://zapier.com/developer' },
  { id: 'make',       name: 'Make',          provider: 'Make',       description: 'No-code workflow automation',           category: 'Infrastructure', color: '#6D00CC', authType: 'api_key', features: ['Scenarios', 'Modules', 'Webhooks', 'Connections'], docsUrl: 'https://www.make.com/en/api-documentation' },
]

export const extendedCatalogCategories: Exclude<ExtendedCategory, 'All'>[] = [
  'CRM', 'Communication', 'Productivity', 'Finance', 'DevOps', 'Marketing', 'Data', 'AI', 'Infrastructure',
]

/** IW Spine tool manifest — the 19 verbs published at mcp.integratewise.ai */
export interface SpineTool {
  name: string
  badge: 'read' | 'write'
  description: string
  example: string
}

export const spineTools: SpineTool[] = [
  { name: 'spine.query',      badge: 'read',  description: 'Query canonical entities from the Spine — deals, accounts, contacts, tasks, meetings, and more. Returns governed, de-duplicated records regardless of source system.', example: '{"entity": "deals", "filters": {"status": "active"}, "limit": 10}' },
  { name: 'spine.search',     badge: 'read',  description: 'Semantic search across all Spine entities using natural language. Returns ranked results with provenance.', example: '{"query": "enterprise accounts at risk of churn this quarter"}' },
  { name: 'entity.get',       badge: 'read',  description: 'Fetch complete details of a single Spine entity including relationships, timeline, and provenance chain.', example: '{"entity": "accounts", "id": "acc_123", "includeRelationships": true}' },
  { name: 'memory.read',      badge: 'read',  description: 'Read working memory for the session — user context, active work items, recent decisions, org-level signals.', example: '{"scope": "all"}' },
  { name: 'memory.propose',   badge: 'write', description: 'Propose a write to Spine or working memory. All writes go through governance: proposal → triage → HITL approval → execution. Returns a proposalId.', example: '{"scope": "spine", "action": "update", "entity": "deals", "data": {"stage": "negotiation"}, "rationale": "Customer confirmed verbal agreement", "urgency": "normal"}' },
  { name: 'inbox.list',       badge: 'read',  description: 'List items in the IntegrateWise inbox — pending approvals, triage items, signals awaiting review, and proposals queued for HITL.', example: '{"filter": "pending", "type": "all", "limit": 20}' },
  { name: 'connectors.status', badge: 'read', description: 'List connected systems and their sync status. Shows which source apps are feeding data into the Spine.', example: '{"filter": "connected", "category": "CRM"}' },
  { name: 'twin.ask',         badge: 'read',  description: 'Ask the IntegrateWise Twin a question about your business data. Answers are grounded in Spine records — all claims traceable.', example: '{"question": "Which deals closed last month and what were the key blockers?"}' },
  { name: 'twin.assign',      badge: 'write', description: 'Delegate a governed task to the Twin. Returns a proposal ID — no action runs until approved.', example: '{"task": "prepare renewal summary for Acme", "urgency": "high"}' },
  { name: 'governance.approve', badge: 'write', description: 'Record a human approval token for a queued proposal. Unlocks execution.', example: '{"proposalId": "gov-1041", "decision": "approve"}' },
  { name: 'entity.read',      badge: 'read',  description: 'Read a canonical entity projection from Spine.', example: '{"entity": "opportunities", "id": "opp_abc"}' },
  { name: 'entity.propose',   badge: 'write', description: 'Propose a governed entity mutation. Goes through HITL before touching Spine.', example: '{"entity": "accounts", "id": "acc_123", "changes": {"tier": "enterprise"}}' },
  { name: 'connector.status', badge: 'read',  description: 'Check health of a single connected tool.', example: '{"provider": "salesforce"}' },
  { name: 'workspace.page.read',    badge: 'read',  description: 'Read a Workbench canvas page.', example: '{"pageId": "page_q3_rollout"}' },
  { name: 'workspace.page.propose', badge: 'write', description: 'Propose a page block change on a Workbench canvas.', example: '{"pageId": "page_q3_rollout", "blockId": "b7", "change": {"content": "Done"}}' },
  { name: 'inbox.read',       badge: 'read',  description: 'Read cross-channel communications projection.', example: '{"channel": "slack", "limit": 10}' },
  { name: 'signal.list',      badge: 'read',  description: 'List recent classified signals.', example: '{"since": "1h", "category": "CRM"}' },
  { name: 'memory.promote',   badge: 'write', description: 'Propose an operational-memory candidate for Spine.', example: '{"content": "Acme prefers async communication over calls", "entity": "acc_123"}' },
  { name: 'audit.query',      badge: 'read',  description: 'Query immutable governance audit log.', example: '{"since": "7d", "type": "approval"}' },
]

export const originLabel: Record<ConnectorOrigin, string> = {
  iw_direct: 'IW Direct',
  host_delegated: 'Host Delegated',
  host_composed: 'Host Composed',
}

/* ----------------------------------------------------------------------------
 * Home / My Work projections (composite attention, not table reads)
 * ------------------------------------------------------------------------- */

export interface AttentionItem {
  id: string
  title: string
  source: string
  kind: 'approval' | 'signal' | 'work' | 'message'
  freshness: Freshness
  at: string
}

export const homeAttention: AttentionItem[] = [
  { id: 'h1', title: '3 proposals await your approval', source: 'Governance', kind: 'approval', freshness: 'live', at: 'now' },
  { id: 'h2', title: 'Acme renewal quote signed', source: 'DocuSign', kind: 'signal', freshness: 'live', at: '2m' },
  { id: 'h3', title: 'Incident cluster on gateway worker', source: 'Sentry', kind: 'signal', freshness: 'fresh', at: '18m' },
  { id: 'h4', title: 'Renewal summary drafted for review', source: 'Twin', kind: 'work', freshness: 'fresh', at: '4m' },
  { id: 'h5', title: 'J. Rivera replied on #acme-deal', source: 'Slack', kind: 'message', freshness: 'fresh', at: '26m' },
]

export interface WorkItem {
  id: string
  title: string
  status: 'in-progress' | 'blocked' | 'review' | 'done'
  projection: string
  owner: 'You' | 'Twin'
  due: string
}

export const myWork: WorkItem[] = [
  { id: 'w1', title: 'Approve renewal summary email — Acme', status: 'review', projection: 'proj.approval', owner: 'You', due: 'Today' },
  { id: 'w2', title: 'Review incident escalation proposal', status: 'review', projection: 'proj.approval', owner: 'You', due: 'Today' },
  { id: 'w3', title: 'Q3 connector rollout page', status: 'in-progress', projection: 'proj.canvas', owner: 'You', due: 'Fri' },
  { id: 'w4', title: 'Gateway retry budget per connector', status: 'blocked', projection: 'proj.work', owner: 'You', due: 'Fri' },
  { id: 'w5', title: 'Assemble QBR context for Acme', status: 'in-progress', projection: 'proj.context', owner: 'Twin', due: 'Mon' },
  { id: 'w6', title: 'Publish 19-tool MCP manifest', status: 'done', projection: 'proj.work', owner: 'You', due: 'Done' },
]

/* ----------------------------------------------------------------------------
 * Workbench canvas blocks (entity-shaped draft projection)
 * ------------------------------------------------------------------------- */

export type BlockType = 'heading' | 'text' | 'todo' | 'callout' | 'divider'

export interface Block {
  id: string
  type: BlockType
  content: string
  checked?: boolean
}

export const initialBlocks: Block[] = [
  { id: 'b1', type: 'heading', content: 'Q3 Integration Rollout' },
  {
    id: 'b2',
    type: 'text',
    content:
      'Shared Workbench canvas for the Q3 connector rollout. This is an entity-shaped projection plus local draft state — canonical truth is promoted only through governed writeback.',
  },
  {
    id: 'b3',
    type: 'callout',
    content:
      'Twin prepared 3 edits from yesterday’s standup. They are drafts — nothing is promoted to Spine until you approve in Governance.',
  },
  { id: 'b4', type: 'divider', content: '' },
  { id: 'b5', type: 'heading', content: 'This week' },
  { id: 'b6', type: 'todo', content: 'Ship Salesforce bidirectional sync', checked: true },
  { id: 'b7', type: 'todo', content: 'Gateway worker: add retry budget per connector', checked: false },
  { id: 'b8', type: 'todo', content: 'MCP marketplace: publish 19-tool manifest', checked: true },
  { id: 'b9', type: 'todo', content: "Approve Twin's Zendesk macro migration plan", checked: false },
  {
    id: 'b10',
    type: 'text',
    content:
      'Cascade discovery is live: host platform → connected tools → workspace. The Fortress Spine remains untouchable by external agents.',
  },
]

/* ----------------------------------------------------------------------------
 * Entity table projection (Workbench)
 * ------------------------------------------------------------------------- */

export interface EntityRow {
  id: string
  name: string
  type: string
  stage: string
  freshness: Freshness
  source: string
}

export const entityRows: EntityRow[] = [
  { id: 'e1', name: 'Acme Corp — Renewal Q3', type: 'Opportunity', stage: 'Negotiation', freshness: 'live', source: 'Salesforce' },
  { id: 'e2', name: 'Globex — New Business', type: 'Opportunity', stage: 'Proposal', freshness: 'fresh', source: 'Salesforce' },
  { id: 'e3', name: 'Initech — Expansion', type: 'Opportunity', stage: 'Discovery', freshness: 'fresh', source: 'HubSpot' },
  { id: 'e4', name: 'Umbrella — Renewal', type: 'Opportunity', stage: 'Closed Won', freshness: 'stale', source: 'Salesforce' },
  { id: 'e5', name: 'Soylent — Pilot', type: 'Opportunity', stage: 'Negotiation', freshness: 'fresh', source: 'HubSpot' },
]

/* ----------------------------------------------------------------------------
 * Communications projection
 * ------------------------------------------------------------------------- */

export interface Conversation {
  id: string
  channel: string
  source: string
  preview: string
  at: string
  unread: boolean
}

export const conversations: Conversation[] = [
  { id: 'c1', channel: '#acme-deal', source: 'Slack', preview: 'J. Rivera: signed quote is in — can we get the renewal summary today?', at: '26m', unread: true },
  { id: 'c2', channel: 'Renewals inbox', source: 'Gmail', preview: 'Draft ready: "Acme Q3 renewal summary" — awaiting your approval to send.', at: '4m', unread: true },
  { id: 'c3', channel: '#on-call', source: 'Slack', preview: 'Twin proposed paging on-call for the gateway error cluster.', at: '18m', unread: true },
  { id: 'c4', channel: 'Support · #4471', source: 'Zendesk', preview: 'Ticket resolved and linked to Acme account timeline.', at: '1d', unread: false },
]

/* ----------------------------------------------------------------------------
 * Marketplace — two activation lanes (Plugin + MCP)
 * ------------------------------------------------------------------------- */

export interface MarketplaceListing {
  id: string
  name: string
  lane: 'plugin' | 'mcp'
  summary: string
  installs: number
  tools?: number
  installed: boolean
}

export const marketplace: MarketplaceListing[] = [
  { id: 'm0', name: 'IW MCP Pool Connector', lane: 'mcp', summary: 'Published pool of 25+ MCP servers for dev and customer-zero. One manifest — all environments. Download client config or query the live manifest from /api/v1/connectors/mcp-pool.', installs: 0, tools: 25, installed: true },
  { id: 'm1', name: 'IW-Spine-Network MCP', lane: 'mcp', summary: 'Remote 19-tool protocol endpoint. Text/JSON fallback plus Open Workbench handoff.', installs: 12840, tools: 19, installed: true },
  { id: 'm2', name: 'IW-Spine-Network Plugin', lane: 'plugin', summary: 'Focused control surface inside ChatGPT, Claude and compatible hosts.', installs: 9310, installed: true },
  { id: 'm3', name: 'Salesforce Revenue Pack', lane: 'plugin', summary: 'Opportunity, renewal and pipeline projections with governed writeback.', installs: 4120, installed: false },
  { id: 'm4', name: 'Incident Response MCP', lane: 'mcp', summary: 'Correlate signals, propose escalations, and page on-call under approval.', installs: 3380, tools: 7, installed: false },
  { id: 'm5', name: 'Finance Close Pack', lane: 'plugin', summary: 'Ledger reconciliation and payout projections. Human approval required.', installs: 2210, installed: false },
  { id: 'm6', name: 'Knowledge Search MCP', lane: 'mcp', summary: 'Grounded retrieval across connected documents and workspace pages.', installs: 5870, tools: 5, installed: false },
]

/* ----------------------------------------------------------------------------
 * Twin activity (silent by default — logged observations, not chatter)
 * ------------------------------------------------------------------------- */

export interface ActivityItem {
  id: string
  action: string
  target: string
  time: string
  kind: 'observed' | 'proposed' | 'assembled' | 'approved'
}

export const activity: ActivityItem[] = [
  { id: 'a1', action: 'Assembled Active Context for Acme renewal', target: 'Salesforce', time: '2m', kind: 'assembled' },
  { id: 'a2', action: 'Proposed renewal summary draft', target: 'Gmail', time: '4m', kind: 'proposed' },
  { id: 'a3', action: 'Observed signed-quote signal', target: 'DocuSign', time: '2m', kind: 'observed' },
  { id: 'a4', action: 'Proposed on-call escalation', target: 'Slack', time: '18m', kind: 'proposed' },
  { id: 'a5', action: 'Human approved Stripe invoice sync', target: 'Stripe', time: '26m', kind: 'approved' },
  { id: 'a6', action: 'Observed webhook burst; classified duplicate', target: 'Gateway', time: '31m', kind: 'observed' },
]

/* ----------------------------------------------------------------------------
 * Browser states doctrine (every major surface must support these)
 * ------------------------------------------------------------------------- */

export type SurfaceState =
  | 'loading'
  | 'empty'
  | 'ready'
  | 'stale'
  | 'partial'
  | 'degraded'
  | 'unauthorized'
  | 'forbidden'
  | 'conflict'
  | 'pending-approval'
  | 'executing'
  | 'reconciled'
  | 'revoked'
