/**
 * Account Screenshot Matrix — canonical fixture data for the 11 Account states.
 *
 * Each state is a fixture configuration that must be rendered, screenshotted at
 * 4 breakpoints, and vision-reviewed before an Account Workbench surface is released.
 *
 * These fixtures are AccountMaster-shaped (matching the csm-intelligence-data
 * AccountMaster interface) so they can be injected once the workspace entity hook
 * is wired to a real API. The Playwright suite intercepts the entity API and
 * returns this fixture data for deterministic screenshot capture.
 *
 * State coverage:
 *   healthy / at-risk / partial-context / stale-context / restricted-finance /
 *   source-degraded / awaiting-approval / executing-action /
 *   provider-acknowledged / verified-outcome / indeterminate-outcome
 */

export interface AccountFixtureState {
  /** Canonical state id, matches ACCOUNT_SCREENSHOT_STATES. */
  state: string;
  /** Human-readable description of what this state tests. */
  description: string;
  /** The account data rendered in this state. */
  account: AccountMasterFixture;
  /** Additional work items / signals / proposals shown in this state. */
  work?: WorkItemFixture[];
  signals?: SignalFixture[];
  proposals?: ProposalFixture[];
  /** Data-quality / coverage metadata shown in the context header. */
  coverage?: CoverageFixture;
}

export interface AccountMasterFixture {
  accountId: string;
  accountName: string;
  csmNarrative: string;
  industryVertical: string;
  industrySubSector: string;
  contractType: string;
  contractStartDate: string;
  contractEndDate: string;
  renewalDate: string;
  daysToRenewal: number;
  renewalRiskLevel: "Low" | "Medium" | "High" | "Critical";
  arr: number;
  acv: number;
  customerSuccessManager: string;
  accountExecutive: string;
  solutionsArchitect: string;
  executiveSponsorCustomer: string;
  executiveSponsorMuleSoft: string;
  healthScore: number;
  healthScoreTrend3M: "Improving" | "Stable" | "Declining";
  healthScoreChange: number;
  spRating: string;
  customerAnnualRevenue: number;
  employeeCount: number;
  geography: string;
  country: string;
  primaryContactName: string;
  primaryContactEmail: string;
  primaryContactRole: string;
  accountStatus: "Active" | "Onboarding" | "At Risk" | "Churned";
  lastEngagementDate: string;
  nextEngagementDue: string;
  engagementCadence: string;
  createdDate: string;
  lastModified: string;
  modifiedBy: string;
  dataSource: string;
}

export interface WorkItemFixture {
  taskId: string;
  taskName: string;
  account: string;
  owner: string;
  dueDate: string;
  status: "Open" | "In Progress" | "Done" | "Overdue" | "Blocked";
  priority: "Critical" | "High" | "Medium" | "Low";
  linkedRisk: string;
  linkedInitiative: string;
  linkedObjective: string;
  linkedMetric: string;
  source: string;
  externalTaskId: string;
}

export interface SignalFixture {
  signalId: string;
  account: string;
  severity: "critical" | "high" | "medium" | "low";
  title: string;
  description: string;
  linkedKpi: string;
  status: "new" | "acknowledged" | "actioned" | "dismissed";
  generatedAt: string;
}

export interface ProposalFixture {
  id: string;
  entity_id: string;
  entity_type: string;
  action_description: string;
  signal_severity: "critical" | "high" | "medium" | "low";
  status:
    | "pending_review"
    | "approved"
    | "rejected"
    | "executing"
    | "acknowledged"
    | "verified"
    | "unresolved";
  prepared_at: string;
}

export interface CoverageFixture {
  /** Which sources are connected for this account. */
  connectedSources: string[];
  /** Which sources are missing/degraded. */
  degradedSources: string[];
  /** When the data was last refreshed (ISO). */
  lastRefreshed: string;
  /** Whether the user has restricted access to some data. */
  restricted: boolean;
  /** Human-readable freshness label. */
  freshnessLabel: "fresh" | "stale" | "partial" | "degraded" | "restricted";
}

const baseAccount: AccountMasterFixture = {
  accountId: "acme-corp",
  accountName: "Acme Corporation",
  csmNarrative: "Strategic account undergoing digital transformation.",
  industryVertical: "Enterprise Software",
  industrySubSector: "Cloud Services",
  contractType: "Annual",
  contractStartDate: "2025-01-15",
  contractEndDate: "2026-01-14",
  renewalDate: "2026-01-14",
  daysToRenewal: 45,
  renewalRiskLevel: "Low",
  arr: 480000,
  acv: 450000,
  customerSuccessManager: "Sarah Chen",
  accountExecutive: "Marcus Webb",
  solutionsArchitect: "Priya Patel",
  executiveSponsorCustomer: "Diana Rodriguez (CIO)",
  executiveSponsorMuleSoft: "James O'Brien (VP CS)",
  healthScore: 85,
  healthScoreTrend3M: "Improving",
  healthScoreChange: 4,
  spRating: "A",
  customerAnnualRevenue: 250000000,
  employeeCount: 3200,
  geography: "North America",
  country: "United States",
  primaryContactName: "Diana Rodriguez",
  primaryContactEmail: "diana.rodriguez@acme.com",
  primaryContactRole: "Chief Information Officer",
  accountStatus: "Active",
  lastEngagementDate: "2026-09-10",
  nextEngagementDue: "2026-09-28",
  engagementCadence: "Bi-weekly",
  createdDate: "2025-01-15",
  lastModified: "2026-09-12",
  modifiedBy: "Sarah Chen",
  dataSource: "Salesforce",
};

export const ACCOUNT_FIXTURE_STATES: AccountFixtureState[] = [
  {
    state: "account-healthy",
    description: "Account in good standing — high health, improving trend, low renewal risk.",
    account: { ...baseAccount },
    coverage: {
      connectedSources: ["Salesforce", "Gainsight", "Zendesk"],
      degradedSources: [],
      lastRefreshed: "2026-09-15T08:00:00Z",
      restricted: false,
      freshnessLabel: "fresh",
    },
  },
  {
    state: "account-at-risk",
    description:
      "Account flagged at-risk — declining health, high renewal risk, overdue engagement.",
    account: {
      ...baseAccount,
      healthScore: 52,
      healthScoreTrend3M: "Declining",
      healthScoreChange: -8,
      renewalRiskLevel: "High",
      accountStatus: "At Risk",
      daysToRenewal: 38,
      lastEngagementDate: "2026-08-02",
      nextEngagementDue: "2026-09-20",
    },
    signals: [
      {
        signalId: "sig-001",
        account: "acme-corp",
        severity: "high",
        title: "Health score dropped 8 points in 30 days",
        description: "Engagement frequency fell below the bi-weekly cadence target.",
        linkedKpi: "engagement_cadence_adherence",
        status: "new",
        generatedAt: "2026-09-14T10:00:00Z",
      },
    ],
    coverage: {
      connectedSources: ["Salesforce", "Gainsight"],
      degradedSources: [],
      lastRefreshed: "2026-09-15T08:00:00Z",
      restricted: false,
      freshnessLabel: "fresh",
    },
  },
  {
    state: "account-partial-context",
    description: "Some sources connected, some missing — coverage gap visible to user.",
    account: { ...baseAccount, healthScore: 71 },
    coverage: {
      connectedSources: ["Salesforce"],
      degradedSources: [],
      lastRefreshed: "2026-09-14T08:00:00Z",
      restricted: false,
      freshnessLabel: "partial",
    },
  },
  {
    state: "account-stale-context",
    description: "Data is stale — last refresh was weeks ago, freshness warning visible.",
    account: { ...baseAccount, healthScore: 68, healthScoreTrend3M: "Stable" },
    coverage: {
      connectedSources: ["Salesforce", "Gainsight"],
      degradedSources: [],
      lastRefreshed: "2026-08-20T08:00:00Z",
      restricted: false,
      freshnessLabel: "stale",
    },
  },
  {
    state: "account-restricted-finance",
    description: "User lacks permission to see financial data (ARR, revenue) — restricted state.",
    account: { ...baseAccount, arr: 0, acv: 0, customerAnnualRevenue: 0 },
    coverage: {
      connectedSources: ["Salesforce", "Gainsight"],
      degradedSources: [],
      lastRefreshed: "2026-09-15T08:00:00Z",
      restricted: true,
      freshnessLabel: "restricted",
    },
  },
  {
    state: "account-source-degraded",
    description: "A connected source is degraded — data quality warning visible.",
    account: { ...baseAccount, healthScore: 74 },
    coverage: {
      connectedSources: ["Salesforce"],
      degradedSources: ["Gainsight", "Zendesk"],
      lastRefreshed: "2026-09-15T06:00:00Z",
      restricted: false,
      freshnessLabel: "degraded",
    },
  },
  {
    state: "account-awaiting-approval",
    description: "A prepared action is pending human approval — approval state visible.",
    account: { ...baseAccount, healthScore: 58, renewalRiskLevel: "High" },
    proposals: [
      {
        id: "prop-001",
        entity_id: "acme-corp",
        entity_type: "account",
        action_description: "Escalate to executive sponsor and schedule renewal QBR",
        signal_severity: "high",
        status: "pending_review",
        prepared_at: "2026-09-14T14:00:00Z",
      },
    ],
    coverage: {
      connectedSources: ["Salesforce", "Gainsight"],
      degradedSources: [],
      lastRefreshed: "2026-09-15T08:00:00Z",
      restricted: false,
      freshnessLabel: "fresh",
    },
  },
  {
    state: "account-executing-action",
    description: "An approved action is currently executing — execution status visible.",
    account: { ...baseAccount, healthScore: 60 },
    proposals: [
      {
        id: "prop-001",
        entity_id: "acme-corp",
        entity_type: "account",
        action_description: "Escalate to executive sponsor and schedule renewal QBR",
        signal_severity: "high",
        status: "executing",
        prepared_at: "2026-09-14T14:00:00Z",
      },
    ],
    coverage: {
      connectedSources: ["Salesforce", "Gainsight"],
      degradedSources: [],
      lastRefreshed: "2026-09-15T08:00:00Z",
      restricted: false,
      freshnessLabel: "fresh",
    },
  },
  {
    state: "account-provider-acknowledged",
    description: "The executing action has been acknowledged by the provider — acknowledged state.",
    account: {
      ...baseAccount,
      healthScore: 63,
      healthScoreTrend3M: "Improving",
      healthScoreChange: 3,
    },
    proposals: [
      {
        id: "prop-001",
        entity_id: "acme-corp",
        entity_type: "account",
        action_description: "Escalate to executive sponsor and schedule renewal QBR",
        signal_severity: "medium",
        status: "acknowledged",
        prepared_at: "2026-09-14T14:00:00Z",
      },
    ],
    coverage: {
      connectedSources: ["Salesforce", "Gainsight"],
      degradedSources: [],
      lastRefreshed: "2026-09-15T08:00:00Z",
      restricted: false,
      freshnessLabel: "fresh",
    },
  },
  {
    state: "account-verified-outcome",
    description:
      "The action completed and the outcome was verified — verified state, KPI improved.",
    account: {
      ...baseAccount,
      healthScore: 82,
      healthScoreTrend3M: "Improving",
      healthScoreChange: 12,
      renewalRiskLevel: "Low",
    },
    proposals: [
      {
        id: "prop-001",
        entity_id: "acme-corp",
        entity_type: "account",
        action_description: "Escalate to executive sponsor and schedule renewal QBR",
        signal_severity: "low",
        status: "verified",
        prepared_at: "2026-09-14T14:00:00Z",
      },
    ],
    coverage: {
      connectedSources: ["Salesforce", "Gainsight", "Zendesk"],
      degradedSources: [],
      lastRefreshed: "2026-09-15T08:00:00Z",
      restricted: false,
      freshnessLabel: "fresh",
    },
  },
  {
    state: "account-indeterminate-outcome",
    description: "The action completed but the outcome could not be verified — unresolved state.",
    account: { ...baseAccount, healthScore: 65, healthScoreTrend3M: "Stable" },
    proposals: [
      {
        id: "prop-001",
        entity_id: "acme-corp",
        entity_type: "account",
        action_description: "Escalate to executive sponsor and schedule renewal QBR",
        signal_severity: "medium",
        status: "unresolved",
        prepared_at: "2026-09-14T14:00:00Z",
      },
    ],
    coverage: {
      connectedSources: ["Salesforce"],
      degradedSources: ["Gainsight"],
      lastRefreshed: "2026-09-15T08:00:00Z",
      restricted: false,
      freshnessLabel: "partial",
    },
  },
];

/**
 * Lookup a fixture state by id.
 */
export function getFixtureState(state: string): AccountFixtureState | undefined {
  return ACCOUNT_FIXTURE_STATES.find((s) => s.state === state);
}
