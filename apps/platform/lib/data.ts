export type AgentId = 'triage' | 'twin' | 'coworker'

export interface Agent {
  id: AgentId
  name: string
  role: string
  description: string
  status: 'active' | 'idle' | 'awaiting-approval'
  tasksToday: number
  approvalsPending: number
}

export const agents: Agent[] = [
  {
    id: 'triage',
    name: 'Triage',
    role: 'Intake & routing',
    description:
      'Classifies every inbound signal — tickets, events, webhooks — and routes it to the right surface or agent.',
    status: 'active',
    tasksToday: 142,
    approvalsPending: 3,
  },
  {
    id: 'twin',
    name: 'Twin',
    role: 'Context gathering',
    description:
      'Gathers context on every user action via AI Search. Not a sidebar — an ambient layer across the workspace.',
    status: 'active',
    tasksToday: 897,
    approvalsPending: 0,
  },
  {
    id: 'coworker',
    name: 'Co-worker',
    role: 'Execution',
    description:
      'Executes multi-step work across connected tools. Proposes actions; a human always approves before anything runs.',
    status: 'awaiting-approval',
    tasksToday: 38,
    approvalsPending: 5,
  },
]

export interface Approval {
  id: string
  agent: AgentId
  title: string
  detail: string
  target: string
  risk: 'low' | 'medium' | 'high'
  requestedAt: string
}

export const approvals: Approval[] = [
  {
    id: 'apr-1041',
    agent: 'coworker',
    title: 'Create 12 Jira issues from triaged bug reports',
    detail:
      'Batch-create issues in project SPINE from this morning’s triaged intake. Labels and priorities pre-mapped.',
    target: 'Jira · SPINE',
    risk: 'low',
    requestedAt: '4m ago',
  },
  {
    id: 'apr-1040',
    agent: 'coworker',
    title: 'Update Salesforce opportunity stages (8 records)',
    detail:
      'Move 8 opportunities to “Negotiation” based on signed-quote signals from DocuSign connector.',
    target: 'Salesforce · Prod',
    risk: 'medium',
    requestedAt: '11m ago',
  },
  {
    id: 'apr-1039',
    agent: 'triage',
    title: 'Escalate incident cluster to on-call channel',
    detail:
      '14 correlated error events from the gateway worker in the last 20 minutes. Proposes paging #on-call.',
    target: 'Slack · #on-call',
    risk: 'high',
    requestedAt: '18m ago',
  },
  {
    id: 'apr-1038',
    agent: 'coworker',
    title: 'Send renewal summary email to 3 accounts',
    detail:
      'Drafted renewal summaries from workspace notes and billing data. Human review required before send.',
    target: 'Gmail · Workspaces',
    risk: 'medium',
    requestedAt: '32m ago',
  },
  {
    id: 'apr-1037',
    agent: 'coworker',
    title: 'Archive 47 stale Notion pages',
    detail:
      'Pages untouched for 180+ days across the Ops teamspace. Reversible — archive only, no deletion.',
    target: 'Notion · Ops',
    risk: 'low',
    requestedAt: '1h ago',
  },
]

export type ConnectorCategory =
  | 'CRM'
  | 'Messaging'
  | 'Dev Tools'
  | 'Storage'
  | 'Finance'
  | 'Productivity'
  | 'Data'
  | 'Support'

export interface Connector {
  id: string
  name: string
  category: ConnectorCategory
  status: 'connected' | 'available'
  installs: number
  mcp: boolean
}

const connectorSeed: Array<[string, ConnectorCategory, boolean, boolean]> = [
  ['Salesforce', 'CRM', true, true],
  ['HubSpot', 'CRM', true, true],
  ['Pipedrive', 'CRM', false, false],
  ['Zoho CRM', 'CRM', false, false],
  ['Slack', 'Messaging', true, true],
  ['Microsoft Teams', 'Messaging', true, false],
  ['Discord', 'Messaging', false, true],
  ['Telegram', 'Messaging', false, false],
  ['GitHub', 'Dev Tools', true, true],
  ['GitLab', 'Dev Tools', false, true],
  ['Jira', 'Dev Tools', true, true],
  ['Linear', 'Dev Tools', true, true],
  ['Sentry', 'Dev Tools', false, true],
  ['CircleCI', 'Dev Tools', false, false],
  ['Google Drive', 'Storage', true, false],
  ['Dropbox', 'Storage', false, false],
  ['Box', 'Storage', false, false],
  ['OneDrive', 'Storage', false, false],
  ['Stripe', 'Finance', true, true],
  ['QuickBooks', 'Finance', false, false],
  ['Xero', 'Finance', false, false],
  ['Brex', 'Finance', false, false],
  ['Notion', 'Productivity', true, true],
  ['Coda', 'Productivity', false, false],
  ['Airtable', 'Productivity', true, true],
  ['Asana', 'Productivity', false, false],
  ['Monday.com', 'Productivity', false, false],
  ['Trello', 'Productivity', false, false],
  ['Snowflake', 'Data', false, true],
  ['BigQuery', 'Data', false, true],
  ['Postgres', 'Data', true, true],
  ['MySQL', 'Data', false, false],
  ['Zendesk', 'Support', true, true],
  ['Intercom', 'Support', false, true],
  ['Freshdesk', 'Support', false, false],
  ['Help Scout', 'Support', false, false],
]

export const connectors: Connector[] = connectorSeed.map(
  ([name, category, connected, mcp], i) => ({
    id: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    name,
    category,
    status: connected ? 'connected' : 'available',
    installs: 4200 - i * 97,
    mcp,
  }),
)

export const connectorTotal = 64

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
      'Single source of truth for the Q3 connector rollout. Twin keeps this page in sync with signals from Jira, Slack, and the gateway workers.',
  },
  {
    id: 'b3',
    type: 'callout',
    content:
      'Co-worker proposed 3 updates to this page from yesterday’s standup notes. Review them in the approval queue.',
  },
  { id: 'b4', type: 'divider', content: '' },
  { id: 'b5', type: 'heading', content: 'This week' },
  { id: 'b6', type: 'todo', content: 'Ship Salesforce bidirectional sync', checked: true },
  { id: 'b7', type: 'todo', content: 'Gateway worker: add retry budget per connector', checked: false },
  { id: 'b8', type: 'todo', content: 'MCP marketplace: publish 19-tool manifest', checked: true },
  { id: 'b9', type: 'todo', content: 'Approve Co-worker’s Zendesk macro migration plan', checked: false },
  {
    id: 'b10',
    type: 'text',
    content:
      'Notes: cascade discovery is live — host platform → connected tools → workspace. Fortress Spine remains untouchable by external agents.',
  },
]

export interface ActivityItem {
  id: string
  agent: AgentId
  action: string
  target: string
  time: string
  kind: 'executed' | 'proposed' | 'gathered'
}

export const activity: ActivityItem[] = [
  { id: 'a1', agent: 'twin', action: 'Gathered context for opportunity review', target: 'Salesforce', time: '2m', kind: 'gathered' },
  { id: 'a2', agent: 'coworker', action: 'Proposed Jira batch creation', target: 'Jira', time: '4m', kind: 'proposed' },
  { id: 'a3', agent: 'triage', action: 'Routed 6 tickets to Support surface', target: 'Zendesk', time: '9m', kind: 'executed' },
  { id: 'a4', agent: 'twin', action: 'Indexed 12 new workspace pages', target: 'Workspace', time: '14m', kind: 'gathered' },
  { id: 'a5', agent: 'coworker', action: 'Executed approved invoice sync', target: 'Stripe', time: '26m', kind: 'executed' },
  { id: 'a6', agent: 'triage', action: 'Classified webhook burst as duplicate', target: 'Gateway', time: '31m', kind: 'executed' },
  { id: 'a7', agent: 'coworker', action: 'Proposed renewal email drafts', target: 'Gmail', time: '32m', kind: 'proposed' },
  { id: 'a8', agent: 'twin', action: 'Linked brainstorm session to org memory', target: 'Memory', time: '48m', kind: 'gathered' },
]
