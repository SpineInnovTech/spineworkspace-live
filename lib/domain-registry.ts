export type DomainLayer = 'Auth' | 'External' | 'Common' | 'Internal';

export interface DomainEntry {
  slug: string;
  subdomain: string;
  name: string;
  layer: DomainLayer;
  description: string;
  category: string;
  icon: string;
  badge?: string;
  primaryMetrics: Array<{ label: string; value: string; delta?: string; status?: 'normal' | 'positive' | 'warning' }>;
  entities: Array<{ id: string; title: string; subtitle: string; status: string; timestamp: string; type: string }>;
  capabilities: Array<{ id: string; name: string; description: string; riskLevel: 'low' | 'medium' | 'high'; requiresApproval: boolean }>;
  twinPromptSuggestion: string;
}

export const DOMAIN_REGISTRY: DomainEntry[] = [
  // -------------------------------------------------------------
  // 1. AUTH LAYER (1)
  // -------------------------------------------------------------
  {
    slug: 'auth',
    subdomain: 'auth.spineworkspace.com',
    name: 'One Access & Identity',
    layer: 'Auth',
    category: 'Identity & Access Management',
    description: 'Centralized authentication authority, multi-tenant session isolation, passkey authentication, and tenant directory federation.',
    icon: 'Shield',
    badge: 'Zero-Trust Gate',
    primaryMetrics: [
      { label: 'Active Sessions', value: '4,812', delta: '+12%', status: 'positive' },
      { label: 'MFA Enforcement', value: '100%', status: 'positive' },
      { label: 'Federated IdPs', value: '6 Active', status: 'normal' },
      { label: 'Auth Latency', value: '14ms', status: 'positive' },
    ],
    entities: [
      { id: 'sess_9921', title: 'Sarah Chen (VP Eng)', subtitle: 'Passkey Auth • tenant_customer_zero', status: 'ACTIVE', timestamp: '2m ago', type: 'Session' },
      { id: 'sess_9918', title: 'Alex Mercer (Head of Sales)', subtitle: 'SAML SSO (Okta) • US-East', status: 'ACTIVE', timestamp: '14m ago', type: 'Session' },
      { id: 'idp_okta', title: 'Corporate Okta Federation', subtitle: 'OIDC 2.0 • 1,240 Users Synced', status: 'VERIFIED', timestamp: '1h ago', type: 'IdP' },
    ],
    capabilities: [
      { id: 'auth:revoke-session', name: 'Revoke Global Session', description: 'Terminate all active JWT/OIDC tokens across tenant devices', riskLevel: 'high', requiresApproval: true },
      { id: 'auth:rotate-keys', name: 'Rotate Tenant JWKS Signing Keys', description: 'Generate fresh cryptographic keypairs for token issuing', riskLevel: 'high', requiresApproval: true },
    ],
    twinPromptSuggestion: 'Audit active tenant sessions and verify zero-trust posture across external federation.',
  },

  // -------------------------------------------------------------
  // 2. EXTERNAL WORKBENCHES LAYER (15)
  // -------------------------------------------------------------
  {
    slug: 'account-success',
    subdomain: 'account-success.spineworkspace.com',
    name: 'Account Success Workbench',
    layer: 'External',
    category: 'Customer Growth & Retention',
    description: 'Portfolio health telemetry, renewal risk signals, executive sponsor mapping, and value realization tracking.',
    icon: 'HeartHandshake',
    primaryMetrics: [
      { label: 'Net Retention (NRR)', value: '128.4%', delta: '+3.2%', status: 'positive' },
      { label: 'Portfolio Health', value: '94.2%', delta: '+1.1%', status: 'positive' },
      { label: 'Renewals at Risk', value: '2 Accounts', status: 'warning' },
      { label: 'Active QBRs', value: '8 Scheduled', status: 'normal' },
    ],
    entities: [
      { id: 'acc_acme', title: 'Acme Global Holdings', subtitle: 'Health 98% • Renewal in 42 days ($420k ARR)', status: 'HEALTHY', timestamp: '10m ago', type: 'Account' },
      { id: 'acc_novastack', title: 'NovaStack Cloud', subtitle: 'Telemetry dip detected in API usage (-18%)', status: 'AT_RISK', timestamp: '25m ago', type: 'Account' },
      { id: 'qbr_solaris', title: 'Solaris Health Executive Review', subtitle: 'Expansion proposal prepared by Twin', status: 'DRAFTED', timestamp: '2h ago', type: 'QBR' },
    ],
    capabilities: [
      { id: 'cs:schedule-qbr', name: 'Dispatch Executive QBR Invitation', description: 'Send calendar invite and compiled value dossier to sponsor', riskLevel: 'low', requiresApproval: false },
      { id: 'cs:escalate-risk', name: 'Trigger Risk Escalation Workflow', description: 'Alert VP Customer Success & deploy technical success squad', riskLevel: 'medium', requiresApproval: true },
    ],
    twinPromptSuggestion: 'Analyze NovaStack Cloud usage trends and draft proactive customer success intervention.',
  },
  {
    slug: 'technical-account-success',
    subdomain: 'technical-account-success.spineworkspace.com',
    name: 'Technical Account Success',
    layer: 'External',
    category: 'Solutions & Architecture',
    description: 'Production workload observability, enterprise architecture reviews, migration milestones, and API latency SLAs.',
    icon: 'Layers',
    primaryMetrics: [
      { label: 'API Health Score', value: '99.98%', status: 'positive' },
      { label: 'P99 Ingestion Latency', value: '38ms', delta: '-4ms', status: 'positive' },
      { label: 'Active POCs', value: '6 Enterprise', status: 'normal' },
      { label: 'Open Blockers', value: '1 Sev-2', status: 'warning' },
    ],
    entities: [
      { id: 'tas_arch_01', title: 'Vertex Enterprise Custom Schema Migration', subtitle: 'Stage 3 / 4 completed • 120M records normalized', status: 'IN_PROGRESS', timestamp: '5m ago', type: 'Architecture' },
      { id: 'tas_poc_02', title: 'FinTech Corp High-Volume Kafka Ingestion', subtitle: 'Stress test passed: 100k events/sec', status: 'VALIDATED', timestamp: '40m ago', type: 'POC' },
    ],
    capabilities: [
      { id: 'tas:deploy-schema', name: 'Apply Spine Schema Expansion', description: 'Run DDL migration on tenant operational shard', riskLevel: 'high', requiresApproval: true },
      { id: 'tas:run-benchmark', name: 'Trigger Synthetic Latency Benchmark', description: 'Execute automated stress probe across tenant gateways', riskLevel: 'low', requiresApproval: false },
    ],
    twinPromptSuggestion: 'Review FinTech Corp stress test benchmarks and generate readiness certification.',
  },
  {
    slug: 'businessops',
    subdomain: 'businessops.spineworkspace.com',
    name: 'Business Operations',
    layer: 'External',
    category: 'Operations & Strategy',
    description: 'Cross-functional KPI synthesis, business rhythm governance, operating cadence tracking, and vendor efficiency matrix.',
    icon: 'Briefcase',
    primaryMetrics: [
      { label: 'Operating Efficiency', value: '88.5%', delta: '+4.2%', status: 'positive' },
      { label: 'Cross-Org Initiatives', value: '14 Active', status: 'normal' },
      { label: 'SaaS Tool Utilization', value: '91.2%', status: 'positive' },
      { label: 'OpEx Optimization', value: '$48.5k/mo', status: 'positive' },
    ],
    entities: [
      { id: 'biz_01', title: 'Q3 Enterprise Expansion Plan', subtitle: '8 of 10 department milestones green', status: 'ON_TRACK', timestamp: '1h ago', type: 'Initiative' },
      { id: 'biz_02', title: 'Vendor Rationalization Review', subtitle: 'Identified 3 overlapping log aggregation vendors', status: 'ACTIONABLE', timestamp: '3h ago', type: 'Audit' },
    ],
    capabilities: [
      { id: 'biz:publish-brief', name: 'Publish Monthly Operating Brief', description: 'Distribute consolidated company KPI report to leadership', riskLevel: 'medium', requiresApproval: true },
    ],
    twinPromptSuggestion: 'Synthesize cross-departmental OKR progress for this week executive review.',
  },
  {
    slug: 'finance-revops',
    subdomain: 'finance-revops.spineworkspace.com',
    name: 'Finance & RevOps',
    layer: 'External',
    category: 'Revenue Operations',
    description: 'Contract reconciliation, ARR pipeline waterfalls, quota attainment models, and billing ledger synchronization.',
    icon: 'DollarSign',
    primaryMetrics: [
      { label: 'Current ARR', value: '$18.4M', delta: '+22% YoY', status: 'positive' },
      { label: 'Pipeline Coverage', value: '3.8x', status: 'positive' },
      { label: 'DSO (Days Sales Out)', value: '31 Days', delta: '-3 days', status: 'positive' },
      { label: 'Unbilled Recognized', value: '$140k', status: 'normal' },
    ],
    entities: [
      { id: 'rev_deal_88', title: 'Stripe Billing Reconciliation Run', subtitle: 'Matched 1,420 subscriptions with Stripe webhook ledger', status: 'RECONCILED', timestamp: '12m ago', type: 'Ledger' },
      { id: 'rev_opp_401', title: 'CloudScale $250k Multi-Year Deal', subtitle: 'MSA approved • Payment schedule: Net 30 Annually', status: 'PENDING_SIG', timestamp: '45m ago', type: 'Contract' },
    ],
    capabilities: [
      { id: 'revops:reconcile-billing', name: 'Trigger Outbox Ledger Reconciliation', description: 'Sync Stripe, QuickBooks, and Spine revenue tables', riskLevel: 'medium', requiresApproval: true },
      { id: 'revops:export-commission', name: 'Compute Monthly Rep Quota Attainment', description: 'Calculate team variable payouts from verified closed-won orders', riskLevel: 'low', requiresApproval: false },
    ],
    twinPromptSuggestion: 'Generate Q3 revenue waterfall breakdown comparing Salesforce pipeline vs Stripe billing.',
  },
  {
    slug: 'sales',
    subdomain: 'sales.spineworkspace.com',
    name: 'Sales Intelligence',
    layer: 'External',
    category: 'Revenue & Deal Execution',
    description: 'Predictive deal scoring, buyer committee graph, MEDDPICC qualification assistant, and proposal automation.',
    icon: 'TrendingUp',
    primaryMetrics: [
      { label: 'Weighted Pipeline', value: '$4.85M', delta: '+$340k', status: 'positive' },
      { label: 'Win Rate', value: '41.2%', delta: '+2.8%', status: 'positive' },
      { label: 'Avg Sales Cycle', value: '38 Days', delta: '-6 days', status: 'positive' },
      { label: 'Hot Deals closing Mo', value: '7 Deals', status: 'positive' },
    ],
    entities: [
      { id: 'opp_991', title: 'Helios Data Systems ($180k ARR)', subtitle: 'Decision Maker Identified: CTO • Twin drafted proposal', status: 'STAGE_4_PROPOSAL', timestamp: '18m ago', type: 'Opportunity' },
      { id: 'opp_992', title: 'Apex Logic ($95k ARR)', subtitle: 'Security questionnaire automatically filled (98% confidence)', status: 'STAGE_3_EVAL', timestamp: '1h ago', type: 'Opportunity' },
    ],
    capabilities: [
      { id: 'sales:draft-contract', name: 'Generate Governed Order Form', description: 'Compile validated pricing table into DocuSign envelope', riskLevel: 'medium', requiresApproval: true },
      { id: 'sales:enrich-lead', name: 'Enrich Inbound Contact via Clearbit', description: 'Pull company size, tech stack, and funding telemetry', riskLevel: 'low', requiresApproval: false },
    ],
    twinPromptSuggestion: 'Summarize key buyer objections from latest Gong call recording with Helios Data Systems.',
  },
  {
    slug: 'marketing',
    subdomain: 'marketing.spineworkspace.com',
    name: 'Marketing Engine',
    layer: 'External',
    category: 'Growth & Demand Generation',
    description: 'Multi-touch attribution models, campaign flight monitors, ICP intent signals, and pipeline velocity dashboards.',
    icon: 'Megaphone',
    primaryMetrics: [
      { label: 'Monthly MQLs', value: '1,420', delta: '+18%', status: 'positive' },
      { label: 'CAC Payback', value: '7.2 Mo', status: 'positive' },
      { label: 'Organic Traffic', value: '124k / mo', delta: '+14%', status: 'positive' },
      { label: 'Campaign ROI', value: '4.4x', status: 'positive' },
    ],
    entities: [
      { id: 'mkt_camp_01', title: 'Self-Organizing Workspace Launch Campaign', subtitle: 'LinkedIn Ads + Product Hunt • 4.8% CTR', status: 'ACTIVE', timestamp: '8m ago', type: 'Campaign' },
      { id: 'mkt_intent_02', title: 'Surge Intent: Enterprise Fintech', subtitle: '48 Tier-1 accounts researching Adaptive Spine categories', status: 'ACTIONABLE', timestamp: '35m ago', type: 'Intent' },
    ],
    capabilities: [
      { id: 'mkt:launch-ad-flight', name: 'Publish Ad Budget Allocation', description: 'Sync audience segments to Google Ads & LinkedIn Campaign Manager', riskLevel: 'medium', requiresApproval: true },
    ],
    twinPromptSuggestion: 'Synthesize conversion rates across the Q3 Self-Organizing Workspace webinars.',
  },
  {
    slug: 'content',
    subdomain: 'content.spineworkspace.com',
    name: 'Content & Editorial Studio',
    layer: 'External',
    category: 'Brand & Editorial',
    description: 'Knowledge-grounded authoring, editorial calendar cadence, tone-of-voice governance, and asset lifecycle tracking.',
    icon: 'FileText',
    primaryMetrics: [
      { label: 'Published Articles', value: '64', status: 'normal' },
      { label: 'Avg Read Time', value: '5m 12s', status: 'positive' },
      { label: 'Editorial Velocity', value: '6 Posts / wk', status: 'positive' },
      { label: 'Content Lead Gen', value: '380 MQLs', status: 'positive' },
    ],
    entities: [
      { id: 'cnt_post_01', title: 'Why Multi-Product SaaS is Dead: The Spine Architecture', subtitle: 'Drafted in Editorial Studio • Tone score: 98/100', status: 'IN_REVIEW', timestamp: '20m ago', type: 'Article' },
      { id: 'cnt_post_02', title: 'Zero Token Materialization in Enterprise OAuth', subtitle: 'Technical deep-dive • Approved by InfoSec', status: 'READY_TO_PUBLISH', timestamp: '2h ago', type: 'Whitepaper' },
    ],
    capabilities: [
      { id: 'cnt:publish-cms', name: 'Publish Article to CMS & RSS Feed', description: 'Compile markdown, optimize WebP assets, and deploy to edge', riskLevel: 'low', requiresApproval: true },
    ],
    twinPromptSuggestion: 'Draft social distribution threads and newsletter summaries for the Spine Architecture whitepaper.',
  },
  {
    slug: 'service',
    subdomain: 'service.spineworkspace.com',
    name: 'Professional Services',
    layer: 'External',
    category: 'Implementation & Delivery',
    description: 'Client onboarding charters, statement-of-work delivery tracking, billable utilization, and solution deployment milestones.',
    icon: 'Wrench',
    primaryMetrics: [
      { label: 'Billable Utilization', value: '86.4%', delta: '+2.1%', status: 'positive' },
      { label: 'Active Client Engagements', value: '12', status: 'normal' },
      { label: 'On-Time Delivery', value: '96.2%', status: 'positive' },
      { label: 'Customer CSAT', value: '4.9 / 5.0', status: 'positive' },
    ],
    entities: [
      { id: 'srv_eng_01', title: 'GlobalBank Spine Deployment SOW', subtitle: 'Milestone 2: D1 Shard Provisioning & Custom Connector', status: 'IN_PROGRESS', timestamp: '15m ago', type: 'Engagement' },
      { id: 'srv_eng_02', title: 'RetailCorp Catalog Normalizer Implementation', subtitle: 'Validation passed in Customer-Zero sandbox', status: 'COMPLETE', timestamp: '4h ago', type: 'Milestone' },
    ],
    capabilities: [
      { id: 'srv:signoff-milestone', name: 'Issue Client Milestone Sign-Off', description: 'Generate cryptographic audit receipt and invoice trigger', riskLevel: 'medium', requiresApproval: true },
    ],
    twinPromptSuggestion: 'Generate implementation status digest for the GlobalBank delivery steering committee.',
  },
  {
    slug: 'productengineering',
    subdomain: 'productengineering.spineworkspace.com',
    name: 'Product & Engineering',
    layer: 'External',
    category: 'R&D & Platform Engineering',
    description: 'Sprint telemetry, code review velocity, CI/CD deployment pipelines, system error budgets, and feature flag states.',
    icon: 'Cpu',
    primaryMetrics: [
      { label: 'Sprint Velocity', value: '68 Pts', delta: '+12%', status: 'positive' },
      { label: 'Deployment Frequency', value: '14 / day', status: 'positive' },
      { label: 'Change Failure Rate', value: '0.2%', delta: '-0.1%', status: 'positive' },
      { label: 'Mean Time to Recovery', value: '8 Mins', status: 'positive' },
    ],
    entities: [
      { id: 'pr_144', title: 'feat(oauth): 29-subdomain canonical projection router', subtitle: '4 files changed • CI checks green (914 tests passing)', status: 'APPROVED', timestamp: '4m ago', type: 'PullRequest' },
      { id: 'issue_982', title: 'perf(spine): optimize Context Compiler hydration caching', subtitle: 'Assigned to Sarah Chen • Target: v1.3 release', status: 'IN_PROGRESS', timestamp: '30m ago', type: 'Issue' },
    ],
    capabilities: [
      { id: 'eng:promote-prod', name: 'Promote Staging Canary to Production', description: 'Trigger blue-green worker deployment on Cloudflare Edge', riskLevel: 'high', requiresApproval: true },
      { id: 'eng:toggle-flag', name: 'Update Feature Flag Rule', description: 'Enable experimental capability for internal dogfood tenants', riskLevel: 'low', requiresApproval: false },
    ],
    twinPromptSuggestion: 'Summarize PR #144 changes and run automated regression risk assessment.',
  },
  {
    slug: 'personal',
    subdomain: 'personal.spineworkspace.com',
    name: 'Personal Executive Workspace',
    layer: 'External',
    category: 'Individual Focus & Tasks',
    description: 'Unified daily brief, prioritized executive commitments, focus time protection, and private scratchpad.',
    icon: 'User',
    primaryMetrics: [
      { label: 'Focus Score', value: '92%', status: 'positive' },
      { label: 'Priority Action Items', value: '5 Pending', status: 'normal' },
      { label: 'Meetings Remaining', value: '3 Today', status: 'normal' },
      { label: 'Time Saved by Twin', value: '2.4 hrs / day', status: 'positive' },
    ],
    entities: [
      { id: 'task_01', title: 'Review Q3 Executive Compensation Review with HR', subtitle: 'Scheduled today at 2:00 PM • Dossier prepared by Twin', status: 'UPCOMING', timestamp: '30m', type: 'Calendar' },
      { id: 'task_02', title: 'Approve Outbox Transaction Batch for Stripe Settlement', subtitle: 'Action required in Governance panel ($180k)', status: 'ACTION_REQUIRED', timestamp: '1h ago', type: 'Approval' },
    ],
    capabilities: [
      { id: 'p:block-focus', name: 'Engage Deep Work Focus Mode', description: 'Mute non-critical Slack alerts and auto-reschedule internal 1:1s', riskLevel: 'low', requiresApproval: false },
    ],
    twinPromptSuggestion: 'Prepare my executive briefing for the 2:00 PM compensation review with all context notes.',
  },
  {
    slug: 'humanresources',
    subdomain: 'humanresources.spineworkspace.com',
    name: 'Human Resources & People Ops',
    layer: 'External',
    category: 'People & Talent',
    description: 'Talent pipeline velocity, employee sentiment trends, compliance certifications, and headcount budget tracking.',
    icon: 'Users',
    primaryMetrics: [
      { label: 'Total Headcount', value: '142', delta: '+8 this qtr', status: 'normal' },
      { label: 'Offer Acceptance Rate', value: '91.4%', status: 'positive' },
      { label: 'Avg Time to Hire', value: '24 Days', status: 'positive' },
      { label: 'eNPS Score', value: '+68', status: 'positive' },
    ],
    entities: [
      { id: 'hr_cand_01', title: 'Candidate: Staff Distributed Systems Engineer', subtitle: 'Final round completed • 5 Strong Hires from panel', status: 'OFFER_PENDING', timestamp: '1h ago', type: 'Candidate' },
      { id: 'hr_comp_02', title: 'Annual Security & SOC2 Compliance Training', subtitle: '99.2% company completion rate', status: 'ON_TRACK', timestamp: '1d ago', type: 'Compliance' },
    ],
    capabilities: [
      { id: 'hr:generate-offer', name: 'Issue Offer Letter via Carta / DocuSign', description: 'Compile verified compensation package into executive signature flow', riskLevel: 'medium', requiresApproval: true },
    ],
    twinPromptSuggestion: 'Generate summary of feedback for Staff Distributed Systems Engineer candidate.',
  },
  {
    slug: 'legal',
    subdomain: 'legal.spineworkspace.com',
    name: 'Legal & Compliance',
    layer: 'External',
    category: 'Legal & Risk Management',
    description: 'Contract redline intelligence, privacy compliance registers (GDPR/CCPA), IP inventory, and regulatory filing tracking.',
    icon: 'Scale',
    primaryMetrics: [
      { label: 'Active Redlines', value: '4 Contracts', status: 'normal' },
      { label: 'Avg Turnaround', value: '1.2 Days', delta: '-0.8 days', status: 'positive' },
      { label: 'SOC2 Type II', value: 'Certified', status: 'positive' },
      { label: 'GDPR Requests', value: '0 Open', status: 'positive' },
    ],
    entities: [
      { id: 'leg_msa_01', title: 'Enterprise MSA Redline: Apex Corp', subtitle: 'Indemnity and liability cap adjustments highlighted by Twin', status: 'IN_REVIEW', timestamp: '22m ago', type: 'Agreement' },
      { id: 'leg_dpa_02', title: 'Data Processing Addendum (EU Standard Clauses)', subtitle: 'Compliant with GDPR Article 28 requirements', status: 'APPROVED', timestamp: '2d ago', type: 'DPA' },
    ],
    capabilities: [
      { id: 'leg:approve-terms', name: 'Sign-off Custom Legal Terms', description: 'Record cryptographic approval stamp on contract hash in Spine', riskLevel: 'high', requiresApproval: true },
    ],
    twinPromptSuggestion: 'Compare Apex Corp redline terms against standard IntegrateWise playbook limits.',
  },
  {
    slug: 'support',
    subdomain: 'support.spineworkspace.com',
    name: 'Customer Support Command',
    layer: 'External',
    category: 'Customer Care & SLA',
    description: 'First-response time monitors, CSAT satisfaction trends, bug escalation workflows, and ticket deflection ratios.',
    icon: 'LifeBuoy',
    primaryMetrics: [
      { label: 'First Response Time', value: '4.2 Mins', delta: '-1.5m', status: 'positive' },
      { label: 'Resolution Rate', value: '98.4%', status: 'positive' },
      { label: 'CSAT Rating', value: '4.94 / 5', status: 'positive' },
      { label: 'Open Sev-1 Incidents', value: '0', status: 'positive' },
    ],
    entities: [
      { id: 'tkt_8812', title: 'Webhooks delivery delay on US-West region', subtitle: 'Resolved: Cloudflare worker queue backpressure cleared', status: 'RESOLVED', timestamp: '14m ago', type: 'Ticket' },
      { id: 'tkt_8815', title: 'OAuth token refresh query from developer', subtitle: 'Twin drafted accurate response referencing RFC 8414', status: 'PENDING_REPLY', timestamp: '32m ago', type: 'Ticket' },
    ],
    capabilities: [
      { id: 'sup:escalate-eng', name: 'Escalate to On-Call Engineering', description: 'Page on-call engineer via PagerDuty with Spine diagnostic trace', riskLevel: 'medium', requiresApproval: false },
    ],
    twinPromptSuggestion: 'Draft technical answer for Ticket #8815 explaining zero token materialization flow.',
  },
  {
    slug: 'founderops',
    subdomain: 'founderops.spineworkspace.com',
    name: 'Founder & Board Ops',
    layer: 'External',
    category: 'Governance & Investor Relations',
    description: 'Cap table modeling, investor updates, runway telemetry, strategic board dossiers, and high-leverage decision logs.',
    icon: 'Crown',
    primaryMetrics: [
      { label: 'Runway', value: '38 Months', status: 'positive' },
      { label: 'Net Burn Multiple', value: '0.62x', delta: '-0.1x', status: 'positive' },
      { label: 'Rule of 40 Score', value: '54%', status: 'positive' },
      { label: 'Next Board Meeting', value: 'In 18 Days', status: 'normal' },
    ],
    entities: [
      { id: 'brd_deck_01', title: 'Q3 Board of Directors Briefing Pack', subtitle: 'Twin compiled ARR metrics, roadmap milestones, and cash position', status: 'DRAFTED', timestamp: '45m ago', type: 'BoardDeck' },
      { id: 'cap_sim_02', title: 'Series B Dilution & Option Pool Refresh Model', subtitle: 'Cap table scenario evaluated under $150M post-money', status: 'VERIFIED', timestamp: '1d ago', type: 'Model' },
    ],
    capabilities: [
      { id: 'fnd:send-investor-update', name: 'Dispatch Monthly Investor Newsletter', description: 'Send verified financial summary to major cap table shareholders', riskLevel: 'high', requiresApproval: true },
    ],
    twinPromptSuggestion: 'Prepare the 3 key narrative takeaways for our upcoming Q3 board meeting.',
  },
  {
    slug: 'ops',
    subdomain: 'ops.spineworkspace.com',
    name: 'Core Operations & Infrastructure',
    layer: 'External',
    category: 'Cloud Infrastructure & SRE',
    description: 'Edge worker health, Cloudflare D1 shard capacity, transactional outbox consumer lag, and DDoS mitigation posture.',
    icon: 'Activity',
    primaryMetrics: [
      { label: 'Global Edge Uptime', value: '100.00%', status: 'positive' },
      { label: 'Outbox Lag', value: '0.04s', status: 'positive' },
      { label: 'D1 Read QPS', value: '18,400', status: 'normal' },
      { label: 'Vectorize Latency', value: '12ms', status: 'positive' },
    ],
    entities: [
      { id: 'infra_node_01', title: 'Cloudflare Workers Regional Routing (280 POPS)', subtitle: 'All edge regions operating within 25ms SLA', status: 'HEALTHY', timestamp: '1m ago', type: 'EdgeFleet' },
      { id: 'infra_db_02', title: 'D1 Primary Tenant Operational Shard #01', subtitle: 'Database size: 4.2 GB • 0 lock contentions', status: 'OPTIMAL', timestamp: '10m ago', type: 'Database' },
    ],
    capabilities: [
      { id: 'ops:drain-region', name: 'Drain Edge Datacenter Region', description: 'Reroute traffic around localized transit anomalies', riskLevel: 'high', requiresApproval: true },
    ],
    twinPromptSuggestion: 'Inspect transactional outbox consumer queues and report any replication bottlenecks.',
  },

  // -------------------------------------------------------------
  // 3. COMMON SERVICES LAYER (6)
  // -------------------------------------------------------------
  {
    slug: 'onboarding',
    subdomain: 'onboarding.spineworkspace.com',
    name: 'Tenant Activation & Onboarding',
    layer: 'Common',
    category: 'Activation & Setup',
    description: 'Guided workspace initialization, enterprise identity configuration, initial connector pairing, and team invites.',
    icon: 'Sparkles',
    primaryMetrics: [
      { label: 'Activation Rate', value: '94.8%', delta: '+5%', status: 'positive' },
      { label: 'Avg Time to First Sync', value: '85 Seconds', status: 'positive' },
      { label: 'New Workspaces (WTD)', value: '62', status: 'normal' },
      { label: 'Setup Step Completion', value: '4/4 (100%)', status: 'positive' },
    ],
    entities: [
      { id: 'onb_step_01', title: 'Enterprise Identity & SSO Linking', subtitle: 'Okta / Google Workspace SAML configured', status: 'COMPLETE', timestamp: 'Verified', type: 'Step' },
      { id: 'onb_step_02', title: 'First Connector Authorization (GitHub / Salesforce)', subtitle: '2 active connections vaulted', status: 'COMPLETE', timestamp: 'Verified', type: 'Step' },
    ],
    capabilities: [
      { id: 'onb:seed-demo', name: 'Seed Customer-Zero Demo Dataset', description: 'Populate sample evidence and mock projections for user tour', riskLevel: 'low', requiresApproval: false },
    ],
    twinPromptSuggestion: 'Guide me through setting up automated team role provisioning for engineering members.',
  },
  {
    slug: 'connector',
    subdomain: 'connector.spineworkspace.com',
    name: 'External Connector Hub (OAuth)',
    layer: 'Common',
    category: 'Integration & Authentication',
    description: 'Provider-agnostic OAuth 2.0 / OIDC connection vault, authorizationRef lifecycle management, and rate-limit arbiters.',
    icon: 'Link2',
    primaryMetrics: [
      { label: 'Vaulted Connections', value: '9 Supported', status: 'positive' },
      { label: 'Token Materialization', value: '0 (Strict Zero-Trust)', status: 'positive' },
      { label: 'Daily API Sync Calls', value: '142,800', status: 'normal' },
      { label: 'OAuth Success Rate', value: '99.6%', status: 'positive' },
    ],
    entities: [
      { id: 'conn_gh', title: 'GitHub OAuth Connector', subtitle: 'authorizationRef: descope:github:auth_98124f', status: 'ACTIVE', timestamp: 'Live', type: 'Connector' },
      { id: 'conn_sf', title: 'Salesforce CRM OAuth Connector', subtitle: 'authorizationRef: descope:salesforce:auth_3381a9', status: 'ACTIVE', timestamp: 'Live', type: 'Connector' },
      { id: 'conn_gsuite', title: 'Google Workspace Connector', subtitle: 'PKCE S256 Challenge • Drive, Calendar, Gmail', status: 'READY_TO_LINK', timestamp: 'Catalog', type: 'Connector' },
    ],
    capabilities: [
      { id: 'conn:revoke-all', name: 'Revoke All Linked Account Tokens', description: 'Purge credentials from vault and notify providers of token revocation', riskLevel: 'high', requiresApproval: true },
      { id: 'conn:test-handshake', name: 'Run Synthetic OAuth Handshake', description: 'Validate provider token endpoint connectivity and scopes', riskLevel: 'low', requiresApproval: false },
    ],
    twinPromptSuggestion: 'List all active OAuth tokens and verify their expiration and granted permission scopes.',
  },
  {
    slug: 'platform',
    subdomain: 'platform.spineworkspace.com',
    name: 'Platform Core & Capability Fabric',
    layer: 'Common',
    category: 'Runtime Core & OmniRouter',
    description: 'The governed capability resolution engine, outbox transaction dispatcher, and execution boundary controller.',
    icon: 'Zap',
    primaryMetrics: [
      { label: 'Registered Capabilities', value: '148', status: 'normal' },
      { label: 'Execution Safety Gate', value: '100% Governed', status: 'positive' },
      { label: 'OmniRouter Latency', value: '6ms', status: 'positive' },
      { label: 'Audit Log Integrity', value: 'Cryptographically Chained', status: 'positive' },
    ],
    entities: [
      { id: 'cap_router_01', title: 'Capability Dispatcher: GitHub PR Merge', subtitle: 'Validated role: VP of Eng • Pre-conditions met', status: 'EXECUTED', timestamp: '12m ago', type: 'Capability' },
      { id: 'cap_router_02', title: 'Capability Dispatcher: Salesforce Deal Stage Change', subtitle: 'Validated role: Sales Exec • Audit record #44921', status: 'EXECUTED', timestamp: '48m ago', type: 'Capability' },
    ],
    capabilities: [
      { id: 'plt:lock-fabric', name: 'Trigger Emergency Capability Circuit Breaker', description: 'Temporarily freeze all outbound third-party mutations', riskLevel: 'high', requiresApproval: true },
    ],
    twinPromptSuggestion: 'Show recent capability execution audits and verify that policy constraints were honored.',
  },
  {
    slug: 'mcp',
    subdomain: 'mcp.spineworkspace.com',
    name: 'Governed MCP Server Boundary',
    layer: 'Common',
    category: 'Model Context Protocol',
    description: 'Model Context Protocol (MCP) tool and resource gateways, JSON-RPC 2.0 transports, and AI agent execution sandbox.',
    icon: 'Terminal',
    primaryMetrics: [
      { label: 'Active MCP Servers', value: '18 Live', status: 'positive' },
      { label: 'Exposed Tool Schemas', value: '240 Tools', status: 'normal' },
      { label: 'Agent Invocations / hr', value: '3,420', status: 'positive' },
      { label: 'Schema Validation', value: '100% Strict Typecheck', status: 'positive' },
    ],
    entities: [
      { id: 'mcp_srv_01', title: 'integratewise/mcp-spine-query', subtitle: 'Protocol: SSE / JSON-RPC 2.0 • Query entities across active projections', status: 'ONLINE', timestamp: 'Healthy', type: 'MCPServer' },
      { id: 'mcp_srv_02', title: 'integratewise/mcp-governed-actions', subtitle: 'Protocol: SSE • Execute verified capabilities with policy checkpoints', status: 'ONLINE', timestamp: 'Healthy', type: 'MCPServer' },
    ],
    capabilities: [
      { id: 'mcp:register-server', name: 'Register New MCP Tool Provider', description: 'Bind external Model Context Protocol endpoint to tenant sandbox', riskLevel: 'medium', requiresApproval: true },
    ],
    twinPromptSuggestion: 'Inspect MCP tool schema registry and verify query tool compatibility with Claude and Gemini.',
  },
  {
    slug: 'marketplace',
    subdomain: 'marketplace.spineworkspace.com',
    name: 'Capability & Plugin Marketplace',
    layer: 'Common',
    category: 'Extensions & Capabilities',
    description: 'Ecosystem extensions, third-party connector plugins, custom workbench manifests, and domain workflow templates.',
    icon: 'Layers',
    primaryMetrics: [
      { label: 'Available Extensions', value: '84 Verified', status: 'positive' },
      { label: 'Community Workbenches', value: '26', status: 'normal' },
      { label: 'Installed in Tenant', value: '12 Active', status: 'normal' },
      { label: 'Security Verification', value: '100% Sandboxed', status: 'positive' },
    ],
    entities: [
      { id: 'ext_01', title: 'Figma Design System Context Normalizer', subtitle: 'By IntegrateWise Labs • Syncs typography & token changes to Spine', status: 'INSTALLED', timestamp: 'v2.1', type: 'Plugin' },
      { id: 'ext_02', title: 'Datadog APM Realtime Incident Reconciler', subtitle: 'By Community Verified • Ingests alerting thresholds into Ops projection', status: 'AVAILABLE', timestamp: 'v1.4', type: 'Plugin' },
    ],
    capabilities: [
      { id: 'mkt:install-plugin', name: 'Install Verified Marketplace Plugin', description: 'Register plugin capability manifest into tenant policy engine', riskLevel: 'medium', requiresApproval: true },
    ],
    twinPromptSuggestion: 'Recommend the top 3 marketplace plugins that complement our current Salesforce & GitHub workflow.',
  },
  {
    slug: 'admin',
    subdomain: 'admin.spineworkspace.com',
    name: 'Enterprise Tenant Administration',
    layer: 'Common',
    category: 'Tenant Governance',
    description: 'Tenant isolation boundaries, role-based access control (RBAC), data retention policies, and SOC2 audit exports.',
    icon: 'Settings',
    primaryMetrics: [
      { label: 'Tenant Provisioning', value: 'Isolated D1 Shard', status: 'positive' },
      { label: 'Assigned User Roles', value: '4 Tiers', status: 'normal' },
      { label: 'Retention Policy', value: '365 Days Immutable', status: 'positive' },
      { label: 'Audit Trail', value: 'Zero-Tamper Chain', status: 'positive' },
    ],
    entities: [
      { id: 'adm_role_01', title: 'Role: Executive Operator (Sarah Chen)', subtitle: 'Full projection visibility & high-risk capability approval authority', status: 'ACTIVE', timestamp: 'Primary', type: 'Role' },
      { id: 'adm_role_02', title: 'Role: Read-Only Compliance Auditor', subtitle: 'Scoped to SOC2 evidence and transactional audit logs', status: 'ACTIVE', timestamp: 'Audit', type: 'Role' },
    ],
    capabilities: [
      { id: 'adm:export-audit', name: 'Export Cryptographic Audit Dossier', description: 'Generate signed CSV/JSON log bundle for external SOC2 auditors', riskLevel: 'medium', requiresApproval: false },
    ],
    twinPromptSuggestion: 'Generate tenant compliance summary for annual security recertification.',
  },

  // -------------------------------------------------------------
  // 4. INTERNAL REFERENCE & KNOWLEDGE LAYER (6)
  // -------------------------------------------------------------
  {
    slug: 'docs',
    subdomain: 'docs.spineworkspace.com',
    name: 'Architecture & Developer Docs',
    layer: 'Internal',
    category: 'Documentation & Specs',
    description: 'Canonical platform specifications, API reference, RFC 8414 OAuth documentation, and Workbench doctrine.',
    icon: 'BookOpen',
    primaryMetrics: [
      { label: 'Documented APIs', value: '54 Endpoints', status: 'positive' },
      { label: 'Architecture RFCs', value: '12 Canonical', status: 'normal' },
      { label: 'SDK Languages', value: 'TypeScript / Node', status: 'normal' },
      { label: 'Doc Freshness', value: 'Synced with Repo', status: 'positive' },
    ],
    entities: [
      { id: 'doc_rfc_09', title: 'ADR 009: Canonical Storage Authority (Neon + D1)', subtitle: 'Architecture decision record governing tenant shard isolation', status: 'ACCEPTED', timestamp: 'Canonical', type: 'RFC' },
      { id: 'doc_spec_oauth', title: 'IntegrateWise OAuth 2.0 & Token Vault Specification', subtitle: 'RFC 8414 & Descope Connection Hub integration guide', status: 'CURRENT', timestamp: 'v1.2', type: 'Spec' },
    ],
    capabilities: [
      { id: 'doc:search', name: 'Query Vectorized Documentation Index', description: 'Semantic search over all architecture contracts and code references', riskLevel: 'low', requiresApproval: false },
    ],
    twinPromptSuggestion: 'Explain how the ActiveContextBundle is compiled from the Spine store using the Context Compiler.',
  },
  {
    slug: 'brandstore',
    subdomain: 'brandstore.spineworkspace.com',
    name: 'Brand & Design System Store',
    layer: 'Internal',
    category: 'Design System & Assets',
    description: 'Design system primitives, Dark Glass visual tokens, typography hierarchies, and official logo vector assets.',
    icon: 'Palette',
    primaryMetrics: [
      { label: 'Design System', value: '@integratewise/ui', status: 'positive' },
      { label: 'Visual Language', value: 'Dark Glass Precision', status: 'positive' },
      { label: 'Icon Library', value: 'Lucide Icons', status: 'normal' },
      { label: 'Token Adherence', value: '100% Semantic Tokens', status: 'positive' },
    ],
    entities: [
      { id: 'tok_01', title: 'Color Palette: Dark Precision Neutrals', subtitle: 'Deep obsidian base (#090a0f), Card surface (#11141f), Accent (#3b82f6)', status: 'ACTIVE', timestamp: 'Tokens', type: 'Token' },
      { id: 'tok_02', title: 'Typography Scale: Major Second (1.125)', subtitle: 'Display headings paired with high-legibility body tracking', status: 'ACTIVE', timestamp: 'Typography', type: 'Token' },
    ],
    capabilities: [
      { id: 'brand:download-kit', name: 'Export SVG Vector Brand Asset Kit', description: 'Download official IntegrateWise logos, banners, and badges', riskLevel: 'low', requiresApproval: false },
    ],
    twinPromptSuggestion: 'Check our UI design tokens to ensure all contrast ratios pass WCAG AA requirements.',
  },
  {
    slug: 'orgmemory',
    subdomain: 'orgmemory.spineworkspace.com',
    name: 'Organizational Memory & Vector Knowledge',
    layer: 'Internal',
    category: 'Episodic Memory & Truth',
    description: 'Historical decision logs, past meeting rationales, project post-mortems, and vectorized semantic context store.',
    icon: 'BrainCircuit',
    primaryMetrics: [
      { label: 'Indexed Decisions', value: '840 Recorded', status: 'positive' },
      { label: 'Vector Embeddings', value: '240,000 Nodes', status: 'positive' },
      { label: 'Context Retrieval', value: '< 18ms', status: 'positive' },
      { label: 'Memory Accuracy', value: '99.4%', status: 'positive' },
    ],
    entities: [
      { id: 'mem_dec_01', title: 'Decision: Consolidate 15 apps into unified web runtime', subtitle: 'Rationale: Eliminate micro-frontend latency and establish single Spine projection contract', status: 'RECORDED', timestamp: 'Aug 2026', type: 'Memory' },
      { id: 'mem_dec_02', title: 'Decision: Enforce Zero Token Materialization in OAuth', subtitle: 'Security boundary: Token vault handles raw credentials; workspace receives only authorizationRef', status: 'RECORDED', timestamp: 'Aug 2026', type: 'Memory' },
    ],
    capabilities: [
      { id: 'mem:record-decision', name: 'Record Executive Key Decision', description: 'Commit rationale, attendees, and constraints into immutable memory', riskLevel: 'low', requiresApproval: false },
    ],
    twinPromptSuggestion: 'Why did we choose Cloudflare D1 for operational tenant shards instead of raw Postgres?',
  },
  {
    slug: 'portfolio',
    subdomain: 'portfolio.spineworkspace.com',
    name: 'Internal Operations & Portfolio',
    layer: 'Internal',
    category: 'Company Operations',
    description: 'IntegrateWise operational footprint, internal business unit performance, capital allocation, and team allocation metrics.',
    icon: 'PieChart',
    primaryMetrics: [
      { label: 'Total Company ARR', value: '$18.4M', status: 'positive' },
      { label: 'Team Size', value: '142 Global', status: 'normal' },
      { label: 'Operating Margin', value: '38%', status: 'positive' },
      { label: 'Gross Margins', value: '84.2%', status: 'positive' },
    ],
    entities: [
      { id: 'port_unit_01', title: 'Spine Core Runtime Platform Unit', subtitle: 'Lead: Sarah Chen • 42 Engineers • $12.4M ARR attribution', status: 'GROWING', timestamp: 'Active', type: 'BusinessUnit' },
      { id: 'port_unit_02', title: 'Enterprise Connector Ecosystem Unit', subtitle: 'Lead: David Vance • 24 Engineers • $6.0M ARR attribution', status: 'OPTIMIZING', timestamp: 'Active', type: 'BusinessUnit' },
    ],
    capabilities: [
      { id: 'port:update-allocation', name: 'Update R&D Capital Allocation', description: 'Recalibrate headcount and Cloudflare compute budget across units', riskLevel: 'high', requiresApproval: true },
    ],
    twinPromptSuggestion: 'Give me a breakdown of gross margin across our enterprise versus self-serve revenue lines.',
  },
  {
    slug: 'changelog',
    subdomain: 'changelog.spineworkspace.com',
    name: 'Product Changelog & Release Feed',
    layer: 'Internal',
    category: 'Product Updates',
    description: 'Chronological timeline of platform releases, new capability rollouts, performance optimizations, and breaking changes.',
    icon: 'History',
    primaryMetrics: [
      { label: 'Current Release', value: 'v1.2.4 Production', status: 'positive' },
      { label: 'Deploy Cadence', value: 'Daily Continuous', status: 'positive' },
      { label: 'Total Releases', value: '184 Tagged', status: 'normal' },
      { label: 'Uptime in v1.2', value: '100.00%', status: 'positive' },
    ],
    entities: [
      { id: 'rel_124', title: 'v1.2.4: 29-Subdomain Registry & Complete Frontend Wiring', subtitle: 'Deployed unified routing layer across Auth, External, Common, and Internal layers', status: 'CURRENT_PROD', timestamp: 'Just now', type: 'Release' },
      { id: 'rel_123', title: 'v1.2.3: Provider-Agnostic OAuth 2.0 Token Vault', subtitle: 'Decoupled raw access tokens with signed HMAC state & PKCE S256 challenge', status: 'SHIPPED', timestamp: '1d ago', type: 'Release' },
      { id: 'rel_120', title: 'v1.2.0: Adaptive Spine Operational Substrate', subtitle: 'Consolidated micro-frontends into unified projection engine', status: 'SHIPPED', timestamp: '2w ago', type: 'Major' },
    ],
    capabilities: [
      { id: 'rel:publish-release', name: 'Publish Official Release Notes', description: 'Broadcast release notification to all customer-zero tenants', riskLevel: 'low', requiresApproval: true },
    ],
    twinPromptSuggestion: 'Draft user-facing changelog notes summarizing the new 29-subdomain workspace router.',
  },
  {
    slug: 'blog',
    subdomain: 'blog.spineworkspace.com',
    name: 'IntegrateWise Engineering Blog',
    layer: 'Internal',
    category: 'Engineering & Thought Leadership',
    description: 'Deep technical articles, distributed systems architecture insights, and the future of self-organizing workspaces.',
    icon: 'Rss',
    primaryMetrics: [
      { label: 'Monthly Readers', value: '88,400', delta: '+24%', status: 'positive' },
      { label: 'Published Articles', value: '42 Deep Dives', status: 'normal' },
      { label: 'HackerNews Frontpage', value: '6 Features', status: 'positive' },
      { label: 'Subscriber List', value: '24,500 Engineers', status: 'positive' },
    ],
    entities: [
      { id: 'blog_01', title: 'The Fall of the Multi-SaaS Stack: Why Projections Beat Databases', subtitle: 'By Sarah Chen • 12 min read • 4,200 bookmark saves', status: 'FEATURED', timestamp: '3d ago', type: 'Post' },
      { id: 'blog_02', title: 'How We Built Zero-Token Materialization for Enterprise OAuth', subtitle: 'By Platform Security Team • 8 min read', status: 'PUBLISHED', timestamp: '1w ago', type: 'Post' },
    ],
    capabilities: [
      { id: 'blog:submit-draft', name: 'Submit Engineering Blog Draft for Review', description: 'Run editorial tone checker and schedule technical review', riskLevel: 'low', requiresApproval: false },
    ],
    twinPromptSuggestion: 'Draft an outline for an engineering post on how the Adaptive Spine reconciles out-of-order events.',
  },
];

export const LAYER_METADATA: Record<DomainLayer, { label: string; count: number; description: string }> = {
  Auth: { label: 'Auth Layer', count: 1, description: 'Identity, authentication authority, session lifecycle & zero-trust federation' },
  External: { label: 'External Workbenches', count: 15, description: 'Domain-specific projections compiled directly over the Adaptive Spine' },
  Common: { label: 'Common Platform Services', count: 6, description: 'Core runtime, OAuth connector hub, MCP protocol boundary & marketplace' },
  Internal: { label: 'Internal Reference & Memory', count: 6, description: 'Architecture specifications, design system, organizational memory & blogs' },
};
