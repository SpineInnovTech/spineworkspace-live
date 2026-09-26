/**
 * Department Seed Projections & Entity Seed
 *
 * Base schema + seed data for EVERY role/department, aligned to the exact
 * KPI field names each domain view reads (see apps/web/src/components/l1/domains/*).
 *
 * This is the canonical "mock" wiring: when the gateway/projection API is
 * unreachable, useSpineEntities / useHydrateProjection fall back to this data
 * (see api-client.ts -> spineSeedInterceptor). Views render realistic,
 * KPI-shaped data without any backend.
 *
 * Each department seed has two shapes:
 *   1. projection: { summary: {...KPIs}, entities: { tableName: rows[] } }
 *   2. entities:    { entityType: rows[] }  (for useSpineEntities(type))
 */

// ─── Helpers ─────────────────────────────────────────────────────────────────

const daysAgo = (n: number) => new Date(Date.now() - n * 86_400_000).toISOString();
const daysAhead = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString();

export interface DeptSeed {
  /** Projection shape consumed by useHydrateProjection: { summary, <entity arrays> } */
  projection: Record<string, any>;
  /** Entity rows keyed by Spine entity type, consumed by useSpineEntities(type) */
  entities: Record<string, any[]>;
}

// ═══════════════════════════════════════════════════════════════════════════════
// SALES / SALESOPS
//   Views read: deals[], contacts[], activities[], activityByDay[], sequences[],
//   summary { winRate, winRateDelta, avgDealCycleDays, activityScore, pipelineVelocity, weeklyTrend[] }
// ═══════════════════════════════════════════════════════════════════════════════

const salesDeals = [
  {
    id: "d1",
    name: "Vertex Manufacturing",
    accountName: "Vertex Mfg",
    amount: 380_000,
    stage: "Negotiation",
    probability: 70,
    owner: { initials: "AP" },
    closeDate: daysAhead(-14),
    daysSinceLastActivity: 2,
    nextStep: "Legal review",
  },
  {
    id: "d2",
    name: "Crestline Bank",
    accountName: "Crestline",
    amount: 620_000,
    stage: "Proposal",
    probability: 55,
    owner: { initials: "MS" },
    closeDate: daysAhead(-28),
    daysSinceLastActivity: 6,
    nextStep: "Pricing sent",
  },
  {
    id: "d3",
    name: "Lumen Health",
    accountName: "Lumen",
    amount: 180_000,
    stage: "Discovery",
    probability: 30,
    owner: { initials: "AP" },
    closeDate: daysAhead(-60),
    daysSinceLastActivity: 9,
    nextStep: "Demo booked",
  },
  {
    id: "d4",
    name: "Kinetic Apparel",
    accountName: "Kinetic",
    amount: 90_000,
    stage: "Demo",
    probability: 40,
    owner: { initials: "SK" },
    closeDate: daysAhead(-21),
    daysSinceLastActivity: 1,
    nextStep: "Follow-up",
  },
  {
    id: "d5",
    name: "Boreal Energy",
    accountName: "Boreal",
    amount: 950_000,
    stage: "Negotiation",
    probability: 80,
    owner: { initials: "MS" },
    closeDate: daysAhead(-7),
    daysSinceLastActivity: 3,
    nextStep: "Redlines",
  },
  {
    id: "d6",
    name: "Northwind Logistics",
    accountName: "Northwind",
    amount: 240_000,
    stage: "Proposal",
    probability: 50,
    owner: { initials: "PR" },
    closeDate: daysAhead(-30),
    daysSinceLastActivity: 4,
    nextStep: "Exec intro",
  },
];

const salesContacts = [
  {
    id: "c1",
    name: "Priya Nair",
    title: "VP Sales",
    accountName: "Vertex Mfg",
    leadScore: 88,
    lifecycle: "customer",
    lastActivity: daysAgo(1),
  },
  {
    id: "c2",
    name: "Rahul Mehta",
    title: "CFO",
    accountName: "Crestline",
    leadScore: 74,
    lifecycle: "customer",
    lastActivity: daysAgo(3),
  },
  {
    id: "c3",
    name: "Sara Kim",
    title: "Director IT",
    accountName: "Lumen Health",
    leadScore: 91,
    lifecycle: "lead",
    lastActivity: daysAgo(0),
  },
  {
    id: "c4",
    name: "Tom Reyes",
    title: "COO",
    accountName: "Kinetic Apparel",
    leadScore: 63,
    lifecycle: "lead",
    lastActivity: daysAgo(2),
  },
  {
    id: "c5",
    name: "Anita Rao",
    title: "Procurement",
    accountName: "Boreal Energy",
    leadScore: 82,
    lifecycle: "customer",
    lastActivity: daysAgo(1),
  },
];

const salesActivityByDay = [
  { day: "Mon", calls: 12, emails: 34, meetings: 4 },
  { day: "Tue", calls: 18, emails: 41, meetings: 6 },
  { day: "Wed", calls: 9, emails: 28, meetings: 3 },
  { day: "Thu", calls: 21, emails: 47, meetings: 7 },
  { day: "Fri", calls: 15, emails: 39, meetings: 5 },
];

const salesSequences = [
  {
    id: "s1",
    name: "Enterprise Onboarding",
    steps: 5,
    status: "active",
    enrolled: 42,
    replied: 18,
    converted: 7,
    avgOpen: 61,
  },
  {
    id: "s2",
    name: "Re-engage Dormant",
    steps: 3,
    status: "paused",
    enrolled: 120,
    replied: 22,
    converted: 3,
    avgOpen: 38,
  },
];

const SALES_SEED: DeptSeed = {
  projection: {
    summary: {
      winRate: 42,
      winRateDelta: 4,
      avgDealCycleDays: 34,
      activityScore: 7.8,
      pipelineVelocity: 1_240_000,
      openDeals: salesDeals.filter((d) => !["Closed Won", "Closed Lost"].includes(d.stage)).length,
      weeklyTrend: [
        { created: 5, closed: 2, lost: 1 },
        { created: 6, closed: 3, lost: 0 },
        { created: 4, closed: 2, lost: 2 },
      ],
    },
    deals: salesDeals,
    contacts: salesContacts,
    activityByDay: salesActivityByDay,
    activities: salesActivityByDay,
    sequences: salesSequences,
  },
  entities: {
    deal: salesDeals.map((d) => ({ ...d, type: "deal" })),
    contact: salesContacts.map((c) => ({ ...c, type: "contact" })),
  },
};

// ═══════════════════════════════════════════════════════════════════════════════
// SERVICE / CUSTOMER SUCCESS
//   Views read: tickets[], customers[], knowledgeArticles[], serviceMetrics[],
//   summary { slaCompliance, avgResolutionTime, escalationRate, firstContactResolution },
//   ticketsByDay[], csatResponses[], summary { overallCsat, firstResponseCsat, resolutionQualityCsat, nps }
// ═══════════════════════════════════════════════════════════════════════════════

const serviceTickets = [
  {
    ticket_id: "t1",
    subject: "Sync stuck on Salesforce",
    customer_name: "Brightwave Foods",
    priority: "P1",
    status: "Open",
    assignee: "Support",
    sla_status: "Breach",
    customerId: "a4",
  },
  {
    ticket_id: "t2",
    subject: "Tally connector OAuth",
    customer_name: "Helix Pharma",
    priority: "P2",
    status: "In Progress",
    assignee: "Support",
    sla_status: "On Track",
    customerId: "a2",
  },
  {
    ticket_id: "t3",
    subject: "Dashboard slow load",
    customer_name: "Aperture Robotics",
    priority: "P3",
    status: "Open",
    assignee: "Support",
    sla_status: "On Track",
    customerId: "a3",
  },
  {
    ticket_id: "t4",
    subject: "WhatsApp template rejected",
    customer_name: "Northwind Logistics",
    priority: "P2",
    status: "Resolved",
    assignee: "Support",
    sla_status: "Met",
    customerId: "a1",
  },
];

const serviceCustomers = [
  {
    customer_id: "a1",
    customer_name: "Northwind Logistics",
    tier: "Enterprise",
    health_score: 64,
    open_tickets: 1,
    avg_resolution_time: "6h",
  },
  {
    customer_id: "a2",
    customer_name: "Helix Pharma",
    tier: "Enterprise",
    health_score: 58,
    open_tickets: 2,
    avg_resolution_time: "9h",
  },
  {
    customer_id: "a3",
    customer_name: "Aperture Robotics",
    tier: "Mid",
    health_score: 71,
    open_tickets: 1,
    avg_resolution_time: "4h",
  },
  {
    customer_id: "a4",
    customer_name: "Brightwave Foods",
    tier: "Mid",
    health_score: 41,
    open_tickets: 3,
    avg_resolution_time: "14h",
  },
];

const serviceKnowledge = [
  {
    id: "k1",
    title: "Resolving Salesforce sync stalls",
    category: "Integration",
    excerpt: "Clear the connector cursor and re-run the delta ingest.",
    view_count: 412,
    helpfulness_rating: 4.6,
    updated_at: daysAgo(2),
  },
  {
    id: "k2",
    title: "OAuth refresh playbook",
    category: "Auth",
    excerpt: "Rotate client secrets before expiry; use Nango refresh tokens.",
    view_count: 288,
    helpfulness_rating: 4.2,
    updated_at: daysAgo(5),
  },
];

const SERVICE_SEED: DeptSeed = {
  projection: {
    summary: {
      slaCompliance: 92,
      avgResolutionTime: "7h",
      escalationRate: 8,
      firstContactResolution: 81,
      overallCsat: 4.3,
      firstResponseCsat: 4.1,
      resolutionQualityCsat: 4.4,
      nps: 52,
    },
    tickets: serviceTickets,
    customers: serviceCustomers,
    knowledgeArticles: serviceKnowledge,
    ticketsByDay: [
      { opened: 6, resolved: 5 },
      { opened: 4, resolved: 4 },
      { opened: 7, resolved: 6 },
      { opened: 3, resolved: 4 },
      { opened: 5, resolved: 5 },
    ],
    csatResponses: [
      {
        score: 5,
        customer_name: "Orion Capital",
        comment: "Fast resolution",
        created_at: daysAgo(1),
      },
      { score: 4, customer_name: "Stellar Foods", comment: "Good", created_at: daysAgo(2) },
      {
        score: 3,
        customer_name: "Brightwave Foods",
        comment: "Slow on P1",
        created_at: daysAgo(0),
      },
    ],
  },
  entities: {
    ticket: serviceTickets.map((t) => ({ ...t, type: "ticket" })),
    customer: serviceCustomers.map((c) => ({ ...c, type: "customer", name: c.customer_name })),
  },
};

// ═══════════════════════════════════════════════════════════════════════════════
// FINANCE
//   Views read: revenue[], summary { mrr, arr, growthRate, growthDelta },
//   expenses[], summary { burnRate, runway }, invoices[], financialReports[],
//   summary { grossMargin, netMargin, collectionsRate, operatingCashflow },
//   forecasts[], summary { forecastBestCase, forecastCommitted, forecastConservative, forecastPlanPct },
//   budgets[]
// ═══════════════════════════════════════════════════════════════════════════════

const financeInvoices = [
  {
    invoice_number: "INV-2041",
    customer_name: "Helix Pharma",
    amount: 96_000,
    status: "Overdue",
    due_date: daysAgo(12),
    issue_date: daysAgo(47),
  },
  {
    invoice_number: "INV-2052",
    customer_name: "Northwind Logistics",
    amount: 70_000,
    status: "Sent",
    due_date: daysAhead(14),
    issue_date: daysAgo(1),
  },
  {
    invoice_number: "INV-2058",
    customer_name: "Orion Capital",
    amount: 130_000,
    status: "Sent",
    due_date: daysAhead(3),
    issue_date: daysAgo(0),
  },
  {
    invoice_number: "INV-2031",
    customer_name: "Brightwave Foods",
    amount: 26_000,
    status: "Overdue",
    due_date: daysAgo(62),
    issue_date: daysAgo(92),
  },
  {
    invoice_number: "INV-2066",
    customer_name: "Stellar Foods",
    amount: 35_000,
    status: "Draft",
    due_date: daysAhead(0),
    issue_date: daysAgo(0),
  },
];

const FINANCE_SEED: DeptSeed = {
  projection: {
    summary: {
      mrr: 2_050_000,
      arr: 24_600_000,
      growthRate: 18,
      growthDelta: 2,
      burnRate: 410_000,
      runway: 38,
      grossMargin: 78,
      netMargin: 22,
      collectionsRate: 91,
      operatingCashflow: 1_240_000,
      forecastBestCase: 28_000_000,
      forecastCommitted: 24_600_000,
      forecastConservative: 22_100_000,
      forecastPlanPct: 96,
    },
    revenue: [
      { period: "Jan", amount: 1_920_000 },
      { period: "Feb", amount: 2_010_000 },
      { period: "Mar", amount: 2_050_000 },
      { period: "Apr", amount: 2_120_000 },
    ],
    expenses: [
      { category: "Engineering", amount: 220_000 },
      { category: "G&A", amount: 90_000 },
      { category: "Sales", amount: 70_000 },
      { category: "Marketing", amount: 30_000 },
    ],
    invoices: financeInvoices,
    financialReports: [
      {
        report_id: "r1",
        title: "Q1 Board Package",
        summary: "ARR up 18% QoQ, NRR 114%.",
        type: "board",
        generated_at: daysAgo(3),
      },
      {
        report_id: "r2",
        title: "Margin Bridge",
        summary: "Gross margin expanded 240bps.",
        type: "finance",
        generated_at: daysAgo(7),
      },
    ],
    forecasts: [
      { period: "Q2", forecast_amount: 6_800_000, actual_amount: 6_400_000 },
      { period: "Q3", forecast_amount: 7_400_000, actual_amount: 0 },
    ],
    budgets: [
      {
        team: "Engineering",
        budget_allocated: 2_600_000,
        actual_spent: 1_980_000,
        utilization: 76,
      },
      { team: "Sales", budget_allocated: 900_000, actual_spent: 610_000, utilization: 68 },
      { team: "Marketing", budget_allocated: 480_000, actual_spent: 390_000, utilization: 81 },
    ],
  },
  entities: {
    invoice: financeInvoices.map((i) => ({ ...i, type: "invoice" })),
  },
};

// ═══════════════════════════════════════════════════════════════════════════════
// REVOPS
//   Views read: deals[], pipelineByStage[], summary { quotaQ1, closedWonQ1, forecastQ1 },
//   leaderboard[], summary { quotaQ1, closedWonQ1 }, deals[] (analytics)
// ═══════════════════════════════════════════════════════════════════════════════

const revopsLeaderboard = [
  { name: "Mia S.", initials: "MS", revenue: 1_570_000, deals: 5, quota: 1_800_000 },
  { name: "Alex P.", initials: "AP", revenue: 1_320_000, deals: 4, quota: 1_600_000 },
  { name: "Sana K.", initials: "SK", revenue: 980_000, deals: 3, quota: 1_200_000 },
];

const REVOPS_SEED: DeptSeed = {
  projection: {
    summary: {
      quotaQ1: 12_000_000,
      closedWonQ1: 8_900_000,
      forecastQ1: 11_400_000,
      pipelineCoverage: 3.2,
      winRate: 42,
      avgDealSize: 410_000,
      avgSalesCycle: 34,
    },
    deals: salesDeals,
    pipelineByStage: [
      { stage: "Discovery", count: 8, value: 2_400_000 },
      { stage: "Demo", count: 6, value: 3_100_000 },
      { stage: "Proposal", count: 5, value: 4_200_000 },
      { stage: "Negotiation", count: 4, value: 5_600_000 },
    ],
    leaderboard: revopsLeaderboard,
  },
  entities: {
    deal: salesDeals.map((d) => ({ ...d, type: "deal" })),
  },
};

// ═══════════════════════════════════════════════════════════════════════════════
// PRODUCT ENGINEERING
//   Views read: roadmapItems[], features[], bugs[], sprints[], releases[], pe_metrics[]
// ═══════════════════════════════════════════════════════════════════════════════

const peRoadmap = [
  {
    title: "Approval Gate v2",
    quarter: "Q3",
    target_date: daysAhead(40),
    theme: "Governance",
    category: "Platform",
    status: "in_progress",
    priority: "high",
    effort: "L",
    owner: "Sana K.",
  },
  {
    title: "Memory Replay UI",
    quarter: "Q3",
    target_date: daysAhead(60),
    theme: "Memory",
    category: "Twin",
    status: "planned",
    priority: "med",
    effort: "M",
    owner: "Theo D.",
  },
  {
    title: "Tally bi-dir sync",
    quarter: "Q2",
    target_date: daysAgo(10),
    theme: "Connectors",
    category: "Integration",
    status: "shipped",
    priority: "high",
    effort: "L",
    owner: "Alex P.",
  },
];
const peBugs = [
  {
    bug_id: "b1",
    title: "Ingestion lag on batch",
    component: "Spine",
    severity: "critical",
    status: "open",
    assignee: "SRE",
    reported_at: daysAgo(0),
  },
  {
    bug_id: "b2",
    title: "Webhook retry storm",
    component: "Webhooks",
    severity: "high",
    status: "open",
    assignee: "SRE",
    reported_at: daysAgo(1),
  },
  {
    bug_id: "b3",
    title: "Avatar flicker",
    component: "UI",
    severity: "low",
    status: "resolved",
    assignee: "Theo D.",
    reported_at: daysAgo(4),
  },
];
const peSprints = [
  { sprint_name: "Sprint 24", velocity: 42, completed_points: 38, committed_points: 44 },
  { sprint_name: "Sprint 23", velocity: 40, completed_points: 40, committed_points: 41 },
];
const peReleases = [
  {
    release_id: "r1",
    version: "2.4.0",
    status: "deployed",
    features_count: 6,
    bugs_fixed: 14,
    release_date: daysAgo(3),
  },
  {
    release_id: "r2",
    version: "2.5.0-beta",
    status: "beta",
    features_count: 3,
    bugs_fixed: 4,
    release_date: daysAhead(7),
  },
];

const PE_SEED: DeptSeed = {
  projection: {
    summary: {
      deployments: 18,
      activeSprints: 1,
      openBugs: peBugs.filter((b) => b.status === "open").length,
      mergedPRs: 64,
      avgVelocity: 41,
      sprintsTracked: 12,
    },
    roadmapItems: peRoadmap,
    features: [{ title: "Approval Gate v2", owner: "Sana K.", team: "Core", progress: 62 }],
    bugs: peBugs,
    sprints: peSprints,
    releases: peReleases,
    pe_metrics: [
      { label: "Deployments", value: 18 },
      { label: "Open Bugs", value: 3 },
    ],
  },
  entities: {
    bug: peBugs.map((b) => ({ ...b, type: "bug" })),
    roadmap_item: peRoadmap.map((r) => ({ ...r, type: "roadmap_item" })),
  },
};

// ═══════════════════════════════════════════════════════════════════════════════
// PROCUREMENT
//   Views read: vendors[], purchaseOrders[], contracts[], spendCategories[], summary
// ═══════════════════════════════════════════════════════════════════════════════

const procVendors = [
  {
    vendor_id: "v1",
    vendor_name: "Amazon Web Services",
    category: "Cloud",
    tier: "strategic",
    performance_score: 94,
    contract_value: 180_000,
    risk_level: "low",
  },
  {
    vendor_id: "v2",
    vendor_name: "Salesforce",
    category: "CRM",
    tier: "strategic",
    performance_score: 88,
    contract_value: 96_000,
    risk_level: "low",
  },
  {
    vendor_id: "v3",
    vendor_name: "DataDog",
    category: "Monitoring",
    tier: "preferred",
    performance_score: 79,
    contract_value: 42_000,
    risk_level: "medium",
  },
  {
    vendor_id: "v4",
    vendor_name: "Slack",
    category: "Comms",
    tier: "approved",
    performance_score: 91,
    contract_value: 28_800,
    risk_level: "low",
  },
];
const procPOs = [
  {
    po_number: "PO-7741",
    vendor_name: "AWS",
    amount: 15_400,
    status: "approved",
    requested_by: "Eng",
    delivery_date: daysAhead(7),
  },
  {
    po_number: "PO-7745",
    vendor_name: "Slack",
    amount: 2_400,
    status: "delivered",
    requested_by: "Ops",
    delivery_date: daysAgo(3),
  },
  {
    po_number: "PO-7750",
    vendor_name: "DataDog",
    amount: 3_500,
    status: "pending",
    requested_by: "Eng",
    delivery_date: daysAhead(14),
  },
];
const procContracts = [
  {
    contract_id: "k1",
    contract_type: "MSA",
    vendor_name: "Northwind",
    value: 240_000,
    end_date: daysAhead(38),
    auto_renew: true,
    owner: "Legal",
  },
  {
    contract_id: "k2",
    contract_type: "DPA",
    vendor_name: "Helix",
    value: 60_000,
    end_date: daysAhead(12),
    auto_renew: false,
    owner: "Legal",
  },
  {
    contract_id: "k4",
    contract_type: "NDA",
    vendor_name: "Aperture",
    value: 0,
    end_date: daysAhead(7),
    auto_renew: false,
    owner: "Legal",
  },
];

const PROCUREMENT_SEED: DeptSeed = {
  projection: {
    summary: { totalBudget: 420_000, actualSpend: 311_200, variancePct: 26 },
    vendors: procVendors,
    purchaseOrders: procPOs,
    contracts: procContracts,
    spendCategories: [
      { category_name: "Cloud", budget_allocated: 200_000, actual_spend: 154_000 },
      { category_name: "Software", budget_allocated: 140_000, actual_spend: 107_200 },
      { category_name: "Services", budget_allocated: 80_000, actual_spend: 50_000 },
    ],
  },
  entities: {
    vendor: procVendors.map((v) => ({ ...v, type: "vendor", name: v.vendor_name })),
    contract: procContracts.map((c) => ({ ...c, type: "contract" })),
  },
};

// ═══════════════════════════════════════════════════════════════════════════════
// MARKETING
//   Views read: campaigns[], leads[], marketingMetrics[], summary { cac, leadToWinRate, paidROI, costPerLead },
//   channelPerformance[] (filtered by channel), forms[]
// ═══════════════════════════════════════════════════════════════════════════════

const mktgCampaigns = [
  {
    campaign_id: "c1",
    name: "Q4 ABM — Logistics",
    channel: "Paid",
    start_date: daysAgo(20),
    end_date: daysAhead(20),
    status: "active",
    budget: 40_000,
    pipeline_generated: 320_000,
    leads_generated: 142,
    progress: 64,
  },
  {
    campaign_id: "c2",
    name: "Spine Launch Webinar",
    channel: "Event",
    start_date: daysAgo(10),
    end_date: daysAhead(5),
    status: "active",
    budget: 12_000,
    pipeline_generated: 180_000,
    leads_generated: 318,
    progress: 80,
  },
  {
    campaign_id: "c3",
    name: "Pharma Vertical Email",
    channel: "Email",
    start_date: daysAgo(15),
    end_date: daysAhead(15),
    status: "active",
    budget: 8_000,
    pipeline_generated: 90_000,
    leads_generated: 67,
    progress: 55,
  },
];
const mktgLeads = [
  {
    lead_id: "l1",
    name: "Sara Kim",
    company: "Lumen Health",
    source: "Webinar",
    lead_score: 91,
    status: "qualified",
    last_activity: daysAgo(0),
  },
  {
    lead_id: "l2",
    name: "Tom Reyes",
    company: "Kinetic",
    source: "ABM",
    lead_score: 63,
    status: "new",
    last_activity: daysAgo(2),
  },
  {
    lead_id: "l3",
    name: "Anita Rao",
    company: "Boreal",
    source: "Referral",
    lead_score: 82,
    status: "qualified",
    last_activity: daysAgo(1),
  },
];

const MARKETING_SEED: DeptSeed = {
  projection: {
    summary: { cac: 184, leadToWinRate: 22, paidROI: 3.4, costPerLead: 41 },
    campaigns: mktgCampaigns,
    leads: mktgLeads,
    channelPerformance: [
      {
        channel: "email",
        impressions: 120_000,
        clicks: 9_600,
        ctr: 8,
        conversions: 210,
        engagement: 62,
        cost: 8_000,
      },
      {
        channel: "social",
        impressions: 340_000,
        clicks: 14_200,
        ctr: 4.2,
        conversions: 180,
        engagement: 54,
        cost: 22_000,
      },
      {
        channel: "blog",
        impressions: 88_000,
        clicks: 7_400,
        ctr: 8.4,
        conversions: 140,
        engagement: 71,
        cost: 0,
      },
      {
        channel: "website",
        impressions: 210_000,
        clicks: 18_900,
        ctr: 9,
        conversions: 320,
        engagement: 66,
        cost: 0,
      },
    ],
    forms: [
      {
        name: "Demo Request",
        type: "modal",
        submissions: 214,
        conversion_rate: 6.2,
        crm_connected: true,
      },
      {
        name: "Webinar Signup",
        type: "embedded",
        submissions: 318,
        conversion_rate: 9.1,
        crm_connected: true,
      },
    ],
  },
  entities: {
    campaign: mktgCampaigns.map((c) => ({ ...c, type: "campaign" })),
    lead: mktgLeads.map((l) => ({ ...l, type: "lead" })),
  },
};

// ═══════════════════════════════════════════════════════════════════════════════
// IT ADMIN
//   Views read: systems[], incidents[], vulnerabilities[], certificates[]
// ═══════════════════════════════════════════════════════════════════════════════

const itSystems = [
  {
    system_id: "s1",
    system_name: "Spine Ingest",
    type: "Data",
    version: "2.4.0",
    status: "healthy",
    environment: "prod",
    uptime_percent: 99.98,
    criticality: "critical",
    last_patched: daysAgo(20),
  },
  {
    system_id: "s2",
    system_name: "Auth",
    type: "Security",
    version: "1.9.2",
    status: "degraded",
    environment: "prod",
    uptime_percent: 99.2,
    criticality: "critical",
    last_patched: daysAgo(5),
  },
  {
    system_id: "s3",
    system_name: "Webhooks",
    type: "Integration",
    version: "1.2.0",
    status: "healthy",
    environment: "prod",
    uptime_percent: 99.9,
    criticality: "high",
    last_patched: daysAgo(12),
  },
];
const itIncidents = [
  {
    incident_id: "i1",
    title: "Ingestion pipeline lag",
    affected_systems: ["Spine Ingest"],
    severity: "SEV2",
    status: "Mitigating",
    detected_at: daysAgo(0),
    mttr: 42,
    root_cause: "Batch worker saturation",
  },
  {
    incident_id: "i2",
    title: "Auth 5xx burst",
    affected_systems: ["Auth"],
    severity: "SEV1",
    status: "Resolved",
    detected_at: daysAgo(1),
    mttr: 18,
    root_cause: "Token validation race",
  },
];
const itVulns = [
  {
    cve_id: "CVE-2026-1042",
    affected_systems: ["Auth"],
    severity: "critical",
    status: "open",
    patch_available: true,
    remediation_deadline: daysAhead(6),
  },
  {
    cve_id: "CVE-2026-1108",
    affected_systems: ["Webhooks"],
    severity: "medium",
    status: "patched",
    patch_available: true,
    remediation_deadline: daysAgo(2),
  },
];
const itCerts = [
  {
    certificate_id: "cert1",
    domain: "app.spineworkspace.com",
    issuer: "Let's Encrypt",
    key_algorithm: "ECDSA",
    days_to_expiry: 18,
    expiry_date: daysAhead(18),
    auto_renew: true,
    status: "ok",
  },
  {
    certificate_id: "cert2",
    domain: "gateway.spineworkspace.com",
    issuer: "DigiCert",
    key_algorithm: "RSA",
    days_to_expiry: 4,
    expiry_date: daysAhead(4),
    auto_renew: false,
    status: "warning",
  },
];

const IT_ADMIN_SEED: DeptSeed = {
  projection: {
    summary: {
      systemsHealthy: itSystems.filter((s) => s.status === "healthy").length,
      openIncidents: itIncidents.filter((i) => i.status !== "Resolved").length,
      criticalVulns: itVulns.filter((v) => v.severity === "critical" && v.status === "open").length,
    },
    systems: itSystems,
    incidents: itIncidents,
    vulnerabilities: itVulns,
    certificates: itCerts,
  },
  entities: {
    system: itSystems.map((s) => ({ ...s, type: "system" })),
    incident: itIncidents.map((i) => ({ ...i, type: "incident" })),
  },
};

// ═══════════════════════════════════════════════════════════════════════════════
// ACCOUNT SUCCESS (CSM)
//   Views read: account_master[], task_item[], engagement_log[], risk[], insight[]
//   summary { avgHealth, totalArr, renewals60, atRisk }
// ═══════════════════════════════════════════════════════════════════════════════

const acctMaster = [
  {
    accountId: "a1",
    accountName: "Northwind Logistics",
    arr: 840_000,
    healthScore: 64,
    healthScoreChange: -3,
    industryVertical: "Logistics",
    contractType: "Enterprise",
    daysToRenewal: 38,
    accountStatus: "active",
  },
  {
    accountId: "a2",
    accountName: "Helix Pharma",
    arr: 1_200_000,
    healthScore: 58,
    healthScoreChange: -8,
    industryVertical: "Pharma",
    contractType: "Enterprise",
    daysToRenewal: 38,
    accountStatus: "active",
  },
  {
    accountId: "a3",
    accountName: "Aperture Robotics",
    arr: 520_000,
    healthScore: 71,
    healthScoreChange: 2,
    industryVertical: "Robotics",
    contractType: "Mid",
    daysToRenewal: 64,
    accountStatus: "active",
  },
  {
    accountId: "a4",
    accountName: "Brightwave Foods",
    arr: 310_000,
    healthScore: 41,
    healthScoreChange: -12,
    industryVertical: "Food",
    contractType: "Mid",
    daysToRenewal: 22,
    accountStatus: "at_risk",
  },
  {
    accountId: "a5",
    accountName: "Orion Capital",
    arr: 1_600_000,
    healthScore: 82,
    healthScoreChange: 5,
    industryVertical: "Finance",
    contractType: "Enterprise",
    daysToRenewal: 21,
    accountStatus: "active",
  },
];
const acctRisks = [
  {
    riskId: "r1",
    riskTitle: "Helix SSO blocked",
    riskLevel: "C1",
    account: "Helix Pharma",
    accountId: "a2",
  },
  {
    riskId: "r2",
    riskTitle: "Brightwave P1 unresolved",
    riskLevel: "C1",
    account: "Brightwave Foods",
    accountId: "a4",
  },
  {
    riskId: "r3",
    riskTitle: "Northwind dunning",
    riskLevel: "C2",
    account: "Northwind Logistics",
    accountId: "a1",
  },
];

const ACCOUNT_SUCCESS_SEED: DeptSeed = {
  projection: {
    summary: {
      avgHealth: Math.round(acctMaster.reduce((s, a) => s + a.healthScore, 0) / acctMaster.length),
      totalArr: acctMaster.reduce((s, a) => s + a.arr, 0),
      renewals60: acctMaster.filter((a) => a.daysToRenewal <= 60).length,
      renewals60Arr: acctMaster.filter((a) => a.daysToRenewal <= 60).reduce((s, a) => s + a.arr, 0),
      atRisk: acctMaster.filter((a) => a.accountStatus === "at_risk" || a.healthScore < 50).length,
    },
    account_master: acctMaster,
    task_item: [
      {
        id: "tk1",
        title: "Helix SSO follow-up",
        status: "open",
        dueDate: daysAhead(2),
        accountId: "a2",
      },
      {
        id: "tk2",
        title: "Brightwave QBR",
        status: "open",
        dueDate: daysAhead(5),
        accountId: "a4",
      },
    ],
    engagement_log: [
      { id: "e1", engagementDate: daysAgo(1), engagementType: "QBR", accountId: "a2" },
      { id: "e2", engagementDate: daysAgo(3), engagementType: "Check-in", accountId: "a5" },
    ],
    risk: acctRisks,
    insight: [
      { id: "in1", title: "Helix renewal risk", accountId: "a2", severity: "high" },
      { id: "in2", title: "Orion expansion signal", accountId: "a5", severity: "medium" },
    ],
  },
  entities: {
    account_master: acctMaster.map((a) => ({ ...a, type: "account_master" })),
    risk: acctRisks.map((r) => ({ ...r, type: "risk" })),
  },
};

// ═══════════════════════════════════════════════════════════════════════════════
// STUDENT / TEACHER
//   Views read: student[], course[], assignment[], generated_insight[],
//   summary { totalStudents, avgGpa, atRiskCount, activeCourses, attendanceRate, completionRate }
// ═══════════════════════════════════════════════════════════════════════════════

const stStudents = [
  {
    student_id: "st1",
    student_name: "Aarav Shah",
    program: "CS",
    cohort: "2026",
    gpa: 3.8,
    attendance_rate: 94,
    enrollment_status: "active",
    engagement_score: 88,
    at_risk: false,
  },
  {
    student_id: "st2",
    student_name: "Mei Lin",
    program: "CS",
    cohort: "2026",
    gpa: 2.1,
    attendance_rate: 61,
    enrollment_status: "active",
    engagement_score: 44,
    at_risk: true,
  },
  {
    student_id: "st3",
    student_name: "Jordan Lee",
    program: "Design",
    cohort: "2025",
    gpa: 3.2,
    attendance_rate: 88,
    enrollment_status: "active",
    engagement_score: 71,
    at_risk: false,
  },
];
const stCourses = [
  {
    course_id: "cr1",
    course_name: "Algorithms",
    semester: "Fall",
    instructor: "Dr. Rao",
    enrollment_count: 42,
    avg_grade: 3.4,
    completion_rate: 92,
  },
  {
    course_id: "cr2",
    course_name: "UX Studio",
    semester: "Fall",
    instructor: "Dr. Menon",
    enrollment_count: 28,
    avg_grade: 3.6,
    completion_rate: 96,
  },
];

const STUDENT_TEACHER_SEED: DeptSeed = {
  projection: {
    summary: {
      totalStudents: stStudents.length,
      avgGpa: 3.0,
      atRiskCount: stStudents.filter((s) => s.at_risk).length,
      activeCourses: stCourses.length,
      attendanceRate: 81,
      completionRate: 94,
    },
    students: stStudents,
    courses: stCourses,
    assignments: [
      {
        assignment_id: "as1",
        title: "Hash Maps Lab",
        due_date: daysAhead(5),
        submissions: 38,
        status: "active",
        avg_score: 82,
        late_submissions: 2,
        course_id: "cr1",
      },
      {
        assignment_id: "as2",
        title: "Prototype v1",
        due_date: daysAhead(10),
        submissions: 20,
        status: "upcoming",
        avg_score: 0,
        late_submissions: 0,
        course_id: "cr2",
      },
    ],
    generated_insight: [
      { id: "gi1", title: "Mei Lin disengaging", severity: "high", student_id: "st2" },
    ],
  },
  entities: {
    student: stStudents.map((s) => ({ ...s, type: "student" })),
    course: stCourses.map((c) => ({ ...c, type: "course" })),
  },
};

// ═══════════════════════════════════════════════════════════════════════════════
// MASTER MAP — department key (matches useHydrateProjection alias) → seed
// ═══════════════════════════════════════════════════════════════════════════════

export const DEPARTMENT_SEED: Record<string, DeptSeed> = {
  SALES: SALES_SEED,
  SALESOPS: SALES_SEED,
  SERVICE: SERVICE_SEED,
  CUSTOMER_SUCCESS: SERVICE_SEED,
  ACCOUNT_SUCCESS: ACCOUNT_SUCCESS_SEED,
  FINANCE: FINANCE_SEED,
  REVOPS: REVOPS_SEED,
  PRODUCT_ENGINEERING: PE_SEED,
  PROCUREMENT: PROCUREMENT_SEED,
  MARKETING: MARKETING_SEED,
  IT_ADMIN: IT_ADMIN_SEED,
  STUDENT_TEACHER: STUDENT_TEACHER_SEED,
  PERSONAL: {
    projection: { summary: {}, tasks: [], bookmarks: [], notes: [] },
    entities: { task: [], bookmark: [], note: [] },
  },
};

/**
 * Resolve a department seed by the normalized department code used by
 * useHydrateProjection (e.g. "salesops" → "SALES").
 */
export function getDepartmentSeed(department: string): DeptSeed | null {
  const key = department.toUpperCase().trim();
  // Direct match (e.g. FINANCE) or alias handled by the registry's alias table
  return DEPARTMENT_SEED[key] || null;
}
