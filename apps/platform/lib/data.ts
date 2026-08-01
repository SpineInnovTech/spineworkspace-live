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
