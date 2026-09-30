/**
 * Account WorkbenchProjection fixtures — projection-shaped data for the 11
 * Account states. These are the canonical fixtures the Account 360 route
 * renders from, and the shape the live backend must conform to.
 *
 * Each fixture is a complete WorkbenchProjection (the browser-safe contract),
 * so the Account 360 route renders ONLY from the projection — never from
 * component-specific API calls or raw table queries.
 *
 * State coverage: healthy / at-risk / partial-context / stale-context /
 * restricted-finance / source-degraded / awaiting-approval / executing-action /
 * provider-acknowledged / verified-outcome / indeterminate-outcome
 */

import type {
  WorkbenchProjection,
  KPIViewModel,
  SignalCard,
  WorkViewModel,
  EntityViewModel,
  EvidenceViewModel,
  ActionViewModel,
  ApprovalCard,
  TwinViewModel,
  NavigationItem,
  ContextFreshness,
  DomainCoverage,
  ActionLifecycleState,
} from "@spineworkspace/contracts";

export interface AccountProjectionFixture {
  state: string;
  description: string;
  projection: WorkbenchProjection;
}

// ─── Shared workspace / nav (stable shell) ──────────────────────────────────

const WORKSPACE = {
  id: "ws-acme",
  name: "Acme Workspace",
  role: "csm",
  department: "account-success",
  industry: "saas",
};

const STABLE_NAV: NavigationItem[] = [
  { id: "home", label: "Home", route: "/workspace/home", kind: "stable" },
  { id: "my-work", label: "My Work", route: "/workspace/my-work", kind: "stable" },
  {
    id: "communications",
    label: "Communications",
    route: "/workspace/communications",
    kind: "stable",
  },
  { id: "personal", label: "Personal", route: "/workspace/personal", kind: "stable" },
  { id: "work", label: "Work", route: "/workspace/work/account-360", kind: "work" },
  { id: "ecosystem", label: "Connected Ecosystem", route: "/ecosystem", kind: "stable" },
];

const ACME_ENTITY: EntityViewModel = {
  entityId: "acme-corp",
  entityType: "account",
  displayName: "Acme Corporation",
  fields: {
    industry: "Enterprise Software",
    owner: "Sarah Chen",
    daysToRenewal: 31,
    renewalDate: "2026-10-16",
  },
};

// ─── Fixture builder ─────────────────────────────────────────────────────────

interface FixtureSpec {
  state: string;
  description: string;
  freshness: ContextFreshness;
  coverage: DomainCoverage[];
  kpis: KPIViewModel[];
  signals: SignalCard[];
  work: WorkViewModel[];
  evidence: EvidenceViewModel[];
  actions: ActionViewModel[];
  approvals: ApprovalCard[];
  twin: TwinViewModel;
}

function kpi(
  id: string,
  name: string,
  status: KPIViewModel["status"],
  extra: Partial<KPIViewModel> = {}
): KPIViewModel {
  return { kpiId: id, name, value: 0, status, ...extra };
}

function signal(
  id: string,
  severity: SignalCard["severity"],
  title: string,
  extra: Partial<SignalCard> = {}
): SignalCard {
  return {
    signalId: id,
    severity,
    title,
    status: "new",
    generatedAt: "2026-09-15T10:00:00Z",
    ...extra,
  };
}

function workItem(
  id: string,
  title: string,
  owner: string,
  extra: Partial<WorkViewModel> = {}
): WorkViewModel {
  return { workId: id, title, owner, status: "Open", ...extra };
}

function action(
  id: string,
  label: string,
  state: ActionLifecycleState,
  permitted = true,
  extra: Partial<ActionViewModel> = {}
): ActionViewModel {
  return { actionId: id, label, permitted, lifecycleState: state, ...extra };
}

function approval(
  id: string,
  title: string,
  status: ApprovalCard["status"],
  extra: Partial<ApprovalCard> = {}
): ApprovalCard {
  return {
    approvalId: id,
    title,
    status,
    requiredAuthority: "human_approval",
    requestedAt: "2026-09-14T14:00:00Z",
    ...extra,
  };
}

function cov(
  domain: string,
  coverage: DomainCoverage["coverage"],
  quality: DomainCoverage["quality"],
  message?: string
): DomainCoverage {
  return { domain, coverage, quality, message };
}

function twin(overrides: Partial<TwinViewModel> = {}): TwinViewModel {
  return { recommendationReady: false, ...overrides };
}

function buildProjection(spec: FixtureSpec): AccountProjectionFixture {
  return {
    state: spec.state,
    description: spec.description,
    projection: {
      projectionVersion: "v1",
      workspace: WORKSPACE,
      route: { kind: "account", entityRef: "acme-corp" },
      context: {
        bundleId: `bundle-${spec.state}`,
        generatedAt: "2026-09-15T08:00:00Z",
        contentHash: `hash-${spec.state}`,
        freshness: spec.freshness,
        coverage: spec.coverage,
      },
      kpis: spec.kpis,
      signals: spec.signals,
      work: spec.work,
      entities: [ACME_ENTITY],
      evidence: spec.evidence,
      actions: spec.actions,
      approvals: spec.approvals,
      twin: spec.twin,
      navigation: STABLE_NAV,
    },
  };
}

const fullCoverage: DomainCoverage[] = [
  cov("crm.account.read", "met", "current"),
  cov("support.ticket.read", "met", "current"),
  cov("product.usage.read", "met", "current"),
];

// ─── The 11 Account states ───────────────────────────────────────────────────

export const ACCOUNT_PROJECTION_FIXTURES: AccountProjectionFixture[] = [
  buildProjection({
    state: "account-healthy",
    description: "Account in good standing — high health, improving trend.",
    freshness: "current",
    coverage: fullCoverage,
    kpis: [
      kpi("renewal_readiness", "Renewal Readiness", "healthy", {
        value: "On track",
        explanation: "Renewal in 31 days, engagement on cadence.",
        evidenceRef: "ev-1",
      }),
      kpi("support_risk", "Support Risk", "healthy", { value: "0 open escalations" }),
      kpi("payment_risk", "Payment Risk", "healthy", { value: "Current" }),
    ],
    signals: [],
    work: [],
    evidence: [
      {
        evidenceId: "ev-1",
        subjectRef: "acme-corp",
        source: "Salesforce",
        type: "record",
        title: "Renewal contract",
        summary: "Annual renewal 2026-10-16",
        observedAt: "2026-09-15T08:00:00Z",
      },
    ],
    actions: [action("act-1", "Schedule QBR", "proposed")],
    approvals: [],
    twin: twin({
      whatChanged: "No new risks.",
      whyItMatters: "Account is healthy.",
      recommendationReady: false,
    }),
  }),

  buildProjection({
    state: "account-at-risk",
    description: "Declining health, high renewal risk, overdue engagement.",
    freshness: "current",
    coverage: fullCoverage,
    kpis: [
      kpi("renewal_readiness", "Renewal Readiness", "at_risk", {
        value: "Needs attention",
        explanation: "Health dropped 8 points; renewal in 31 days.",
        evidenceRef: "ev-1",
      }),
      kpi("support_risk", "Support Risk", "critical", {
        value: "2 escalations",
        explanation: "Two high-severity cases unresolved.",
      }),
      kpi("payment_risk", "Payment Risk", "unknown", {
        value: "Permission needed",
        coverageOrLimitation: "restricted",
      }),
    ],
    signals: [
      signal("sig-1", "high", "Health score dropped 8 points in 30 days", {
        linkedKpi: "renewal_readiness",
        linkedWorkRef: "work-1",
        description: "Engagement frequency fell below cadence.",
        lifecycle: "active",
        coverage: "met",
        quality: "current",
        confidence: 0.9,
        evidenceRefs: ["ev-1"],
        linkedWork: {
          workId: "work-1",
          title: "Renewal recovery plan",
          status: "in_progress",
          ownerId: "Priya Patel",
          nextAction: "Confirm sponsor meeting",
          verificationState: "pending",
        },
      }),
    ],
    work: [
      workItem("work-1", "Renewal recovery plan", "Priya Patel", {
        status: "In Progress",
        relatedSignalRef: "sig-1",
        dueDate: "2026-09-19",
        approvalState: "pending",
      }),
    ],
    evidence: [
      {
        evidenceId: "ev-1",
        subjectRef: "acme-corp",
        source: "Gainsight",
        type: "metric",
        title: "Health score history",
        summary: "85 → 52 over 90 days",
        observedAt: "2026-09-14T00:00:00Z",
      },
    ],
    actions: [action("act-1", "Escalate to sponsor", "proposed")],
    approvals: [
      approval("ap-1", "Escalate to executive sponsor", "pending", { workRef: "work-1" }),
    ],
    twin: twin({
      whatChanged: "Health dropped 8 points.",
      whyItMatters: "Renewal in 31 days is at risk.",
      preparedNextStep: "Review the recovery plan and approve escalation.",
      preparedWorkRef: "work-1",
      recommendationReady: true,
    }),
  }),

  buildProjection({
    state: "account-partial-context",
    description: "Some sources connected, some missing — coverage gap visible.",
    freshness: "partial",
    coverage: [
      cov("crm.account.read", "met", "current"),
      cov("product.usage.read", "unmet", "unknown", "Product usage source not connected"),
      cov("support.ticket.read", "partially_met", "incomplete"),
    ],
    kpis: [
      kpi("renewal_readiness", "Renewal Readiness", "at_risk", {
        value: "Partial context",
        coverageOrLimitation: "Product usage unavailable",
      }),
      kpi("product_adoption", "Product Adoption", "unknown", {
        value: "No data",
        coverageOrLimitation: "Source not connected",
      }),
    ],
    signals: [signal("sig-2", "medium", "Product usage data unavailable")],
    work: [workItem("work-2", "Connect product usage source", "Sarah Chen", { status: "Open" })],
    evidence: [],
    actions: [action("act-2", "Request product-usage access", "proposed")],
    approvals: [],
    twin: twin({
      whatChanged: "Product usage is unavailable.",
      whyItMatters: "Cannot assess adoption risk.",
      recommendationReady: false,
    }),
  }),

  buildProjection({
    state: "account-stale-context",
    description: "Data is stale — last refresh weeks ago, freshness warning visible.",
    freshness: "stale",
    coverage: [
      cov("crm.account.read", "met", "stale", "Last synced 26 days ago"),
      cov("support.ticket.read", "met", "stale"),
    ],
    kpis: [
      kpi("renewal_readiness", "Renewal Readiness", "unknown", {
        value: "Stale",
        freshness: "stale",
        coverageOrLimitation: "Data is 26 days old",
      }),
    ],
    signals: [],
    work: [],
    evidence: [],
    actions: [action("act-3", "Refresh data", "proposed")],
    approvals: [],
    twin: twin({
      whatChanged: "Context is stale.",
      whyItMatters: "Decisions may rely on outdated data.",
      recommendationReady: false,
    }),
  }),

  buildProjection({
    state: "account-restricted-finance",
    description: "User lacks permission for financial data — restricted state.",
    freshness: "current",
    coverage: [
      cov("crm.account.read", "met", "current"),
      cov("finance.invoice.read", "restricted", "unknown", "Requires finance permission"),
    ],
    kpis: [
      kpi("renewal_readiness", "Renewal Readiness", "at_risk", { value: "Needs attention" }),
      kpi("payment_risk", "Payment Risk", "unknown", {
        value: "Permission needed",
        coverageOrLimitation: "restricted",
      }),
    ],
    signals: [],
    work: [workItem("work-3", "Request finance access", "Sarah Chen", { status: "Open" })],
    evidence: [],
    actions: [
      action("act-4", "View payment history", "proposed", false, {
        restrictionReason: "Requires finance permission",
      }),
      action("act-5", "Request finance access", "proposed", true),
    ],
    approvals: [],
    twin: twin({
      whatChanged: "Finance data is restricted.",
      whyItMatters: "Cannot assess payment risk.",
      recommendationReady: false,
    }),
  }),

  buildProjection({
    state: "account-source-degraded",
    description: "A connected source is degraded — data quality warning visible.",
    freshness: "partial",
    coverage: [
      cov("crm.account.read", "met", "current"),
      cov("support.ticket.read", "partially_met", "incomplete", "Zendesk sync degraded"),
      cov("product.usage.read", "unmet", "unknown", "Source offline"),
    ],
    kpis: [
      kpi("support_risk", "Support Risk", "unknown", {
        value: "Degraded",
        coverageOrLimitation: "Zendesk sync degraded",
      }),
    ],
    signals: [signal("sig-3", "medium", "Zendesk sync degraded — support data may be incomplete")],
    work: [workItem("work-4", "Reauthorize Zendesk", "Ops", { status: "Open" })],
    evidence: [],
    actions: [action("act-6", "Reauthorize Zendesk", "proposed")],
    approvals: [],
    twin: twin({
      whatChanged: "Zendesk is degraded.",
      whyItMatters: "Support risk may be understated.",
      recommendationReady: false,
    }),
  }),

  buildProjection({
    state: "account-awaiting-approval",
    description: "A prepared action is pending human approval.",
    freshness: "current",
    coverage: fullCoverage,
    kpis: [kpi("renewal_readiness", "Renewal Readiness", "at_risk", { value: "Needs attention" })],
    signals: [signal("sig-4", "high", "Renewal recovery needed", { linkedWorkRef: "work-5" })],
    work: [
      workItem("work-5", "Renewal recovery plan", "Priya Patel", {
        status: "In Progress",
        approvalState: "pending",
        relatedSignalRef: "sig-4",
      }),
    ],
    evidence: [],
    actions: [action("act-7", "Escalate to sponsor", "awaiting_approval")],
    approvals: [
      approval("ap-2", "Escalate to executive sponsor and schedule QBR", "pending", {
        workRef: "work-5",
        actionRef: "act-7",
      }),
    ],
    twin: twin({
      whatChanged: "Renewal recovery plan prepared.",
      whyItMatters: "Awaiting your approval to escalate.",
      preparedNextStep: "Review and approve the escalation.",
      preparedWorkRef: "work-5",
      recommendationReady: true,
    }),
  }),

  buildProjection({
    state: "account-executing-action",
    description: "An approved action is currently executing.",
    freshness: "current",
    coverage: fullCoverage,
    kpis: [kpi("renewal_readiness", "Renewal Readiness", "at_risk", { value: "Needs attention" })],
    signals: [],
    work: [
      workItem("work-6", "Renewal recovery plan", "Priya Patel", {
        status: "In Progress",
        approvalState: "approved",
      }),
    ],
    evidence: [],
    actions: [
      action("act-8", "Escalate to sponsor", "executing", true, {
        executionStatus: "Updating Salesforce…",
      }),
    ],
    approvals: [
      approval("ap-3", "Escalate to executive sponsor", "approved", {
        workRef: "work-6",
        actionRef: "act-8",
      }),
    ],
    twin: twin({
      whatChanged: "Escalation is executing.",
      whyItMatters: "Salesforce update in progress.",
      recommendationReady: false,
    }),
  }),

  buildProjection({
    state: "account-provider-acknowledged",
    description: "The executing action has been acknowledged by the provider.",
    freshness: "current",
    coverage: fullCoverage,
    kpis: [kpi("renewal_readiness", "Renewal Readiness", "at_risk", { value: "Needs attention" })],
    signals: [],
    work: [
      workItem("work-7", "Renewal recovery plan", "Priya Patel", {
        status: "In Progress",
        approvalState: "approved",
      }),
    ],
    evidence: [],
    actions: [
      action("act-9", "Escalate to sponsor", "provider_acknowledged", true, {
        executionStatus: "Salesforce received the request — checking the result",
      }),
    ],
    approvals: [],
    twin: twin({
      whatChanged: "Provider acknowledged the action.",
      whyItMatters: "Waiting for verification.",
      recommendationReady: false,
    }),
  }),

  buildProjection({
    state: "account-verified-outcome",
    description: "Action completed and outcome verified — KPI improved.",
    freshness: "current",
    coverage: fullCoverage,
    kpis: [
      kpi("renewal_readiness", "Renewal Readiness", "healthy", {
        value: "On track",
        explanation: "Escalation verified; health improved.",
      }),
    ],
    signals: [],
    work: [
      workItem("work-8", "Renewal recovery plan", "Priya Patel", {
        status: "Done",
        approvalState: "approved",
      }),
    ],
    evidence: [
      {
        evidenceId: "ev-9",
        subjectRef: "acme-corp",
        source: "Salesforce",
        type: "record",
        title: "Escalation confirmed",
        summary: "Verified at 14:32",
        observedAt: "2026-09-15T14:32:00Z",
      },
    ],
    actions: [
      action("act-10", "Escalate to sponsor", "verified", true, {
        executionStatus: "Completed",
        verificationStatus: "Updated in Salesforce and confirmed at 14:32",
      }),
    ],
    approvals: [],
    twin: twin({
      whatChanged: "Escalation verified.",
      whyItMatters: "Renewal readiness improved.",
      recommendationReady: false,
    }),
  }),

  buildProjection({
    state: "account-indeterminate-outcome",
    description: "Action completed but outcome could not be verified — unresolved.",
    freshness: "current",
    coverage: fullCoverage,
    kpis: [kpi("renewal_readiness", "Renewal Readiness", "unknown", { value: "Unverified" })],
    signals: [],
    work: [
      workItem("work-9", "Renewal recovery plan", "Priya Patel", {
        status: "In Progress",
        approvalState: "approved",
      }),
    ],
    evidence: [],
    actions: [
      action("act-11", "Escalate to sponsor", "unresolved", true, {
        executionStatus: "Completed",
        verificationStatus: "We could not confirm the result yet",
      }),
    ],
    approvals: [],
    twin: twin({
      whatChanged: "Outcome could not be verified.",
      whyItMatters: "The result is indeterminate — do not assume it worked.",
      preparedNextStep: "Reconcile the outcome before closing the work.",
      recommendationReady: true,
    }),
  }),
];

export function getProjectionFixture(state: string): AccountProjectionFixture | undefined {
  return ACCOUNT_PROJECTION_FIXTURES.find((f) => f.state === state);
}
