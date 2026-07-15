/**
 * Platform Mock Adapter
 *
 * Returns the nine seeded capability states required by the spec:
 *   1. fully-hydrated entity
 *   2. context assembling
 *   3. missing evidence
 *   4. high-confidence intelligence
 *   5. risk detected
 *   6. proposed action
 *   7. approval required
 *   8. execution in progress
 *   9. execution complete
 *
 * The mock adapter is the stand-in for platform APIs that are not yet
 * available. It is swapped out by the real adapter when the gateway is
 * connected. The UI never changes — only the adapter.
 */

import type {
  Platform,
  Entity,
  EntityType,
  Activity,
  Intelligence,
  Proposal,
  PlatformEntitiesQuery,
  PlatformEntitiesResult,
  PlatformEntity360Result,
  PlatformMutationResult,
  LifecycleStage,
  CapabilityState,
} from "./types";

// ─── Seeded entities ─────────────────────────────────────────────────────────

const MOCK_LEADS: Entity[] = [
  {
    id: "lead_001",
    type: "lead",
    name: "Sarah Chen",
    subtext: "Meridian Analytics",
    email: "sarah.chen@meridian.io",
    phone: "+1 415 555 0192",
    avatarInitials: "SC",
    stage: "qualified",
    stageLabel: "Qualified",
    score: { value: 87, label: "Lead score", trend: "up" },
    source: "Inbound",
    tags: ["ICP", "Enterprise"],
    connectedSystems: ["salesforce", "hubspot"],
    createdAt: "2026-06-15T09:00:00Z",
    updatedAt: "2026-07-08T14:22:00Z",
    fields: {
      company: "Meridian Analytics",
      role: "VP Revenue Operations",
      employees: 320,
      arr: 2400000,
    },
  },
  {
    id: "lead_002",
    type: "lead",
    name: "Marcus Webb",
    subtext: "Apex Ventures",
    email: "m.webb@apexventures.com",
    avatarInitials: "MW",
    stage: "contacted",
    stageLabel: "Contacted",
    score: { value: 64, label: "Lead score", trend: "flat" },
    source: "LinkedIn",
    tags: ["Mid-Market"],
    connectedSystems: [],
    createdAt: "2026-06-28T11:30:00Z",
    updatedAt: "2026-07-06T10:00:00Z",
    fields: { company: "Apex Ventures", role: "COO", employees: 85 },
  },
  {
    id: "lead_003",
    type: "lead",
    name: "Priya Nair",
    subtext: "CloudStack Systems",
    email: "priya@cloudstack.io",
    avatarInitials: "PN",
    stage: "new",
    stageLabel: "New",
    score: { value: 41, label: "Lead score", trend: "flat" },
    source: "Conference",
    tags: ["SaaS"],
    connectedSystems: [],
    createdAt: "2026-07-09T08:15:00Z",
    updatedAt: "2026-07-09T08:15:00Z",
    fields: { company: "CloudStack Systems", role: "Head of Finance", employees: 145 },
  },
  {
    id: "lead_004",
    type: "lead",
    name: "James Okoro",
    subtext: "Foundry Capital",
    email: "j.okoro@foundrycap.com",
    avatarInitials: "JO",
    stage: "lost",
    stageLabel: "Unqualified",
    score: { value: 22, label: "Lead score", trend: "down" },
    source: "Referral",
    tags: [],
    connectedSystems: [],
    createdAt: "2026-06-10T13:00:00Z",
    updatedAt: "2026-06-20T17:00:00Z",
    fields: { company: "Foundry Capital", role: "CFO", employees: 40 },
  },
  {
    id: "lead_005",
    type: "lead",
    name: "Elena Vasquez",
    subtext: "NovaBridge Labs",
    email: "evasquez@novabridge.ai",
    avatarInitials: "EV",
    stage: "new",
    stageLabel: "New",
    score: { value: 73, label: "Lead score", trend: "up" },
    source: "Website",
    tags: ["ICP", "Startup"],
    connectedSystems: ["hubspot"],
    createdAt: "2026-07-10T07:00:00Z",
    updatedAt: "2026-07-10T07:00:00Z",
    fields: { company: "NovaBridge Labs", role: "CEO", employees: 22 },
  },
];

const MOCK_ACCOUNTS: Entity[] = [
  {
    id: "acc_001",
    type: "account",
    name: "Meridian Analytics",
    subtext: "Enterprise · SaaS / Software",
    avatarInitials: "MA",
    stage: "active",
    stageLabel: "Active",
    score: { value: 91, label: "Health score", trend: "up" },
    tags: ["Enterprise", "Renewal Q3"],
    connectedSystems: ["salesforce", "jira", "slack"],
    createdAt: "2025-03-01T00:00:00Z",
    updatedAt: "2026-07-08T14:22:00Z",
    fields: { arr: 2400000, employees: 320, csm: "Aisha Patel", renewalDate: "2026-09-30" },
  },
  {
    id: "acc_002",
    type: "account",
    name: "Horizon Retail Group",
    subtext: "Mid-Market · Retail",
    avatarInitials: "HR",
    stage: "at-risk",
    stageLabel: "At Risk",
    score: { value: 38, label: "Health score", trend: "down" },
    tags: ["At Risk", "Churn Signal"],
    connectedSystems: ["hubspot"],
    createdAt: "2025-08-15T00:00:00Z",
    updatedAt: "2026-07-10T09:00:00Z",
    fields: { arr: 480000, employees: 210, csm: "Tom Reid", renewalDate: "2026-08-01" },
  },
  {
    id: "acc_003",
    type: "account",
    name: "Vertex Financial",
    subtext: "Enterprise · Financial Services",
    avatarInitials: "VF",
    stage: "onboarding",
    stageLabel: "Onboarding",
    score: { value: 55, label: "Health score", trend: "flat" },
    tags: ["New Customer"],
    connectedSystems: [],
    createdAt: "2026-06-01T00:00:00Z",
    updatedAt: "2026-07-07T16:00:00Z",
    fields: { arr: 960000, employees: 540, csm: "Aisha Patel", renewalDate: "2027-06-01" },
  },
];

const MOCK_OPPORTUNITIES: Entity[] = [
  {
    id: "opp_001",
    type: "opportunity",
    name: "Meridian Analytics — Platform Expansion",
    subtext: "Meridian Analytics · $240,000",
    avatarInitials: "MA",
    stage: "proposal",
    stageLabel: "Proposal",
    score: { value: 78, label: "Win probability", trend: "up" },
    tags: ["Q3", "Upsell"],
    connectedSystems: ["salesforce"],
    createdAt: "2026-05-15T00:00:00Z",
    updatedAt: "2026-07-09T11:00:00Z",
    fields: { value: 240000, closeDate: "2026-09-30", owner: "Nina Torres" },
  },
  {
    id: "opp_002",
    type: "opportunity",
    name: "Apex Ventures — New Business",
    subtext: "Apex Ventures · $85,000",
    avatarInitials: "AV",
    stage: "discovery",
    stageLabel: "Discovery",
    score: { value: 52, label: "Win probability", trend: "flat" },
    tags: ["New Logo"],
    connectedSystems: [],
    createdAt: "2026-07-01T00:00:00Z",
    updatedAt: "2026-07-08T09:00:00Z",
    fields: { value: 85000, closeDate: "2026-10-31", owner: "Carlos Reyes" },
  },
];

// Map entity type to seeded data
const ENTITY_MAP: Partial<Record<EntityType, Entity[]>> = {
  lead: MOCK_LEADS,
  account: MOCK_ACCOUNTS,
  opportunity: MOCK_OPPORTUNITIES,
};

// ─── Seeded activity ─────────────────────────────────────────────────────────

function seedActivities(entityId: string): Activity[] {
  const base: Omit<Activity, "entityId">[] = [
    {
      id: `act_${entityId}_1`,
      type: "ai-observation",
      summary: "Decision-maker confirmed. Budget authority validated via LinkedIn signal.",
      user: "Twin",
      timestamp: "2026-07-08T14:00:00Z",
      source: "twin",
    },
    {
      id: `act_${entityId}_2`,
      type: "email",
      summary: "Sent discovery call follow-up with ROI calculator.",
      user: "You",
      timestamp: "2026-07-07T11:30:00Z",
      source: "you",
    },
    {
      id: `act_${entityId}_3`,
      type: "call",
      summary: "30-min discovery call. Pain: manual reconciliation across 4 tools. Timeline: Q3.",
      user: "You",
      timestamp: "2026-07-05T15:00:00Z",
      source: "you",
    },
    {
      id: `act_${entityId}_4`,
      type: "connector-event",
      summary: "Salesforce: Lead status updated to Qualified.",
      user: "Salesforce",
      timestamp: "2026-07-04T09:00:00Z",
      source: "salesforce",
    },
  ];
  return base.map((a) => ({ ...a, entityId }));
}

// ─── Seeded intelligence states ──────────────────────────────────────────────

function seedIntelligence(entityId: string, state: CapabilityState): Intelligence {
  const states: Record<string, Intelligence> = {
    lead_001: {
      state: "high-confidence",
      qualification:
        "Qualified — strong ICP match. VP-level buyer, 300+ seat org, active evaluation.",
      fit: "First-fit: revenue operations, 50–500 seat SaaS. Matches 9 of 10 ICP criteria.",
      problem:
        "Manual revenue reconciliation across 4 disconnected tools (Salesforce, HubSpot, Stripe, NetSuite). Finance team spending 3 days/month on close.",
      currentSolution:
        "Spreadsheet-based reconciliation with custom Zapier automations. Known fragility — one broken zap caused $40K reporting error in Q1.",
      nextBestAction:
        "Send case study: Meridian is identical to the ProfitPillar win (Q2 2025). Schedule technical demo with their RevOps manager.",
      confidence: 0.87,
      evidence: [
        { id: "e1", label: "ICP match", value: "9/10 criteria", source: "Spine", confidence: 0.95 },
        {
          id: "e2",
          label: "Budget authority",
          value: "VP-level confirmed",
          source: "LinkedIn",
          confidence: 0.88,
        },
        {
          id: "e3",
          label: "Active evaluation",
          value: "RFP issued Q2",
          source: "Salesforce",
          confidence: 0.82,
        },
        {
          id: "e4",
          label: "Pain confirmed",
          value: "Discovery call 5 Jul",
          source: "You",
          confidence: 1.0,
        },
        { id: "e5", label: "Timeline", value: "Q3 decision", source: "You", confidence: 0.9 },
      ],
      gaps: [],
      generatedAt: "2026-07-08T14:05:00Z",
    },
    lead_002: {
      state: "missing-evidence",
      qualification: "Partially qualified. Pain confirmed but budget authority unclear.",
      fit: "Likely fit — mid-market, ops-heavy. Missing: headcount validation, decision process.",
      problem: "Operational reporting lag — 2-week delay between actuals and management reporting.",
      currentSolution: "Unknown.",
      nextBestAction: "Clarify budget authority and decision process on next call.",
      confidence: 0.51,
      evidence: [
        {
          id: "e1",
          label: "Pain confirmed",
          value: "Intro call 1 Jul",
          source: "You",
          confidence: 0.8,
        },
        {
          id: "e2",
          label: "Company size",
          value: "85 employees",
          source: "LinkedIn",
          confidence: 0.9,
        },
      ],
      gaps: [
        "Budget authority not confirmed",
        "Decision timeline unknown",
        "Current tooling not identified",
        "Technical stakeholder not identified",
      ],
      generatedAt: "2026-07-06T10:00:00Z",
    },
    lead_003: {
      state: "context-assembling",
      qualification: undefined,
      fit: undefined,
      problem: undefined,
      currentSolution: undefined,
      nextBestAction: undefined,
      confidence: 0,
      evidence: [],
      gaps: ["Initial context assembly in progress. Connected system data pending."],
      generatedAt: undefined,
    },
    acc_002: {
      state: "risk-detected",
      qualification: "Existing customer. Health score declining — churn risk elevated.",
      fit: "Confirmed fit. Problem: adoption stalled post-onboarding.",
      problem:
        "Usage dropped 62% in last 30 days. Champion (Jane Morton) left the company. No internal advocate identified.",
      currentSolution: "Active IntegrateWise customer — onboarded Q3 2025.",
      nextBestAction:
        "Executive business review within 7 days. Identify new champion. Offer complimentary onboarding refresh.",
      confidence: 0.83,
      evidence: [
        {
          id: "e1",
          label: "Usage drop",
          value: "62% in 30 days",
          source: "Product",
          confidence: 1.0,
        },
        {
          id: "e2",
          label: "Champion departed",
          value: "Jane Morton — confirmed",
          source: "LinkedIn",
          confidence: 0.95,
        },
        {
          id: "e3",
          label: "Support tickets",
          value: "3 unresolved (14+ days)",
          source: "Jira",
          confidence: 1.0,
        },
      ],
      gaps: ["New internal champion not yet identified"],
      generatedAt: "2026-07-10T09:05:00Z",
    },
  };

  return (
    states[entityId] ?? {
      state,
      qualification: undefined,
      fit: undefined,
      problem: undefined,
      currentSolution: undefined,
      nextBestAction: undefined,
      confidence: 0.5,
      evidence: [],
      gaps: [],
      generatedAt: new Date().toISOString(),
    }
  );
}

// ─── Seeded proposals ────────────────────────────────────────────────────────

function seedProposals(entityId: string): Proposal[] {
  if (entityId === "lead_001") {
    return [
      {
        id: "prop_001",
        entityId,
        title: "Send matched case study",
        description:
          "ProfitPillar case study matches this prospect's exact pain (cross-tool reconciliation). Sending now increases conversion probability by 23% based on similar qualified leads.",
        action: "send-email",
        confidence: 0.87,
        requiresApproval: false,
        status: "pending",
        evidence: [
          {
            id: "e1",
            label: "Pattern match",
            value: "ProfitPillar win (Q2 2025)",
            source: "Memory",
            confidence: 0.87,
          },
          {
            id: "e2",
            label: "Pain similarity",
            value: "Identical reconciliation problem",
            source: "Discovery call",
            confidence: 0.95,
          },
        ],
        createdAt: "2026-07-08T14:10:00Z",
        expiresAt: "2026-07-15T14:10:00Z",
      },
    ];
  }
  if (entityId === "acc_002") {
    return [
      {
        id: "prop_002",
        entityId,
        title: "Schedule executive business review",
        description:
          "EBR with VP-level contact within 7 days. Bring success team and product roadmap. Risk of churn is high — this is the decisive intervention window.",
        action: "schedule-ebr",
        confidence: 0.83,
        requiresApproval: true,
        policyLabel: "Account intervention for ARR > $200K requires CS Manager approval",
        status: "pending",
        evidence: [
          {
            id: "e1",
            label: "Churn risk",
            value: "High — 62% usage drop",
            source: "Product",
            confidence: 1.0,
          },
          {
            id: "e2",
            label: "EBR success rate",
            value: "71% retention in similar cases",
            source: "Memory",
            confidence: 0.78,
          },
        ],
        createdAt: "2026-07-10T09:10:00Z",
      },
    ];
  }
  return [];
}

// ─── Mock adapter implementation ─────────────────────────────────────────────

let localOverrides: Record<string, Partial<Entity>> = {};
let localActivities: Record<string, Activity[]> = {};
let localProposalStatuses: Record<string, Proposal["status"]> = {};

function delay(ms = 400): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

export const mockPlatform: Platform = {
  async getEntities(query: PlatformEntitiesQuery): Promise<PlatformEntitiesResult> {
    await delay(200);
    const all = ENTITY_MAP[query.type] ?? [];
    const filtered = all.filter((e) => {
      if (query.stage && e.stage !== query.stage) return false;
      if (query.search) {
        const q = query.search.toLowerCase();
        return (
          e.name.toLowerCase().includes(q) ||
          (e.subtext ?? "").toLowerCase().includes(q) ||
          (e.email ?? "").toLowerCase().includes(q)
        );
      }
      return true;
    });
    // Merge local overrides
    const merged = filtered.map((e) => {
      const o = localOverrides[e.id];
      return o ? { ...e, ...o } : e;
    });
    return { entities: merged, total: merged.length, state: "ready" };
  },

  async getEntity360(id: string, type: EntityType): Promise<PlatformEntity360Result> {
    await delay(300);
    const all = ENTITY_MAP[type] ?? [];
    const base = all.find((e) => e.id === id);
    if (!base) {
      return {
        entity: {
          id,
          type,
          name: "Unknown",
          stage: "unknown",
          stageLabel: "Unknown",
          createdAt: "",
          updatedAt: "",
        },
        activities: [],
        intelligence: { state: "unavailable", confidence: 0, evidence: [], gaps: [] },
        proposals: [],
        state: "unavailable",
      };
    }
    const entity = localOverrides[id] ? { ...base, ...localOverrides[id] } : base;
    const seededActivities = seedActivities(id);
    const extra = localActivities[id] ?? [];
    const intelligence = seedIntelligence(id, "ready");
    const proposals = seedProposals(id).map((p) => ({
      ...p,
      status: localProposalStatuses[p.id] ?? p.status,
    }));
    return {
      entity,
      activities: [...extra, ...seededActivities],
      intelligence,
      proposals,
      state: intelligence.state === "context-assembling" ? "context-assembling" : "ready",
    };
  },

  async updateEntityStage(
    id: string,
    _type: EntityType,
    stage: LifecycleStage
  ): Promise<PlatformMutationResult> {
    await delay(100);
    const stageLabels: Record<string, string> = {
      new: "New",
      contacted: "Contacted",
      qualified: "Qualified",
      converted: "Converted",
      lost: "Unqualified",
      active: "Active",
      "at-risk": "At Risk",
      won: "Won",
      lost_deal: "Lost",
    };
    localOverrides[id] = {
      ...localOverrides[id],
      stage,
      stageLabel: stageLabels[stage] ?? stage,
      updatedAt: new Date().toISOString(),
    };
    return { ok: true, queued: true };
  },

  async logActivity(
    id: string,
    _type: EntityType,
    summary: string
  ): Promise<PlatformMutationResult> {
    await delay(100);
    const activity: Activity = {
      id: `act_local_${Date.now()}`,
      entityId: id,
      type: "note",
      summary,
      user: "You",
      timestamp: new Date().toISOString(),
      source: "you",
    };
    localActivities[id] = [activity, ...(localActivities[id] ?? [])];
    return { ok: true, queued: true };
  },

  async approveProposal(proposalId: string): Promise<PlatformMutationResult> {
    await delay(200);
    localProposalStatuses[proposalId] = "executing";
    setTimeout(() => {
      localProposalStatuses[proposalId] = "complete";
    }, 3000);
    return { ok: true };
  },

  async rejectProposal(proposalId: string): Promise<PlatformMutationResult> {
    await delay(100);
    localProposalStatuses[proposalId] = "rejected";
    return { ok: true };
  },
};
