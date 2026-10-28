import { isDonorRuntimeAdapterId, type DonorRuntimeAdapterId } from "./adapter-contract";
import { withCanonicalDonorSourcePath } from "./domain-view-donor-paths";
import { getProjection } from "./registry";
import type { ProjectionId, ViewKind } from "./types";

export type DonorMigrationDecision = "Keep" | "Merge" | "Adapt";
export type ContextualActionPlacement =
  | "section"
  | "record"
  | "selection"
  | "signal"
  | "canvas"
  | "proposal";

export interface DonorRuntimeBinding {
  projectionId: ProjectionId;
  host: string;
  viewId: string;
  viewKind: ViewKind;
  viewEntity: string;
  entityKinds: readonly string[];
  /**
   * Synthesis payload contract. Presence marks the binding as a synthesis
   * view: the adapter receives only records whose entity type is declared in
   * allowedKinds, grouped by kind, while primaryKind remains the view's
   * canonical entity. Multi-kind access is evidence access, not permission
   * to infer canonical state. Absence means the single-kind entity contract
   * (entityKinds gates the payload to viewEntity).
   */
  payloadContract?: {
    primaryKind: string;
    allowedKinds: readonly string[];
  };
  donor: {
    repository: string;
    commit: string;
    sourcePath: string;
    sourceExport: string;
  };
  decision: DonorMigrationDecision;
  rationale: string;
  receivingAdapter: DonorRuntimeAdapterId;
  readQuery: string;
  governedCommands: readonly string[];
  capabilityIds: readonly string[];
  canvasBlockIds: readonly string[];
  contextualActionPlacements: readonly ContextualActionPlacement[];
  acceptanceTest: string;
}

export interface ExpectedDonorRuntimeBinding {
  projectionId: ProjectionId;
  viewId: string;
  host?: string;
  viewKind?: ViewKind;
  viewEntity?: string;
}

/**
 * Explicit acceptance lists for reviewed views.
 */
export const REVIEWED_SALES_VIEW_IDS = [
  "pipeline",
  "deals",
  "contacts",
  "activities",
  "sequences",
  "dashboard",
  "accounts",
  "clients",
  "client-detail",
  "analytics",
] as const;
export const REVIEWED_SUPPORT_VIEW_IDS = [
  "tickets",
  "dashboard",
  "customers",
  "knowledge",
  "sla-tracker",
  "satisfaction",
  "analytics",
] as const;

export const REVIEWED_CONTENT_VIEW_IDS = ["dashboard", "articles"] as const;

export const REVIEWED_PERSONAL_VIEW_IDS = ["dashboard", "tasks"] as const;

export const REVIEWED_HUMANRESOURCES_VIEW_IDS = ["dashboard", "employees", "positions"] as const;

export const REVIEWED_LEGAL_VIEW_IDS = [
  "dashboard",
  "contracts",
  "compliance",
  "regulatory",
] as const;

export const REVIEWED_PRODUCT_VIEW_IDS = [
  "dashboard",
  "roadmap",
  "features",
  "releases",
  "feedback",
] as const;

export const REVIEWED_OPERATIONS_VIEW_IDS = [
  "dashboard",
  "projects",
  "sla",
  "resources",
  "schedule",
] as const;

export const REVIEWED_CAMPAIGNS_VIEW_IDS = [
  "dashboard",
  "active-campaigns",
  "campaign-builder",
  "content-library",
  "email",
  "social",
  "forms",
  "attribution",
  "performance",
] as const;
export const REVIEWED_KNOWLEDGE_MANAGEMENT_VIEW_IDS = [
  "dashboard",
  "knowledge-hub",
  "articles",
  "documents",
  "policies",
  "procedures",
] as const;
export const REVIEWED_BUSINESS_INTELLIGENCE_VIEW_IDS = [
  "dashboard",
  "data-sources",
  "metrics",
  "analytics",
] as const;
export const REVIEWED_OPS_VIEW_IDS = [
  "dashboard",
  "systems",
  "incidents",
  "security",
  "devices",
  "network",
  "certificates",
  "licenses",
  "software",
  "access",
  "vendors",
  "requests",
  "audits",
  "data-flow",
  "analytics",
] as const;
export const REVIEWED_BRANDSTORE_VIEW_IDS = ["content-library", "assets", "campaigns"] as const;
export const REVIEWED_FOUNDER_VIEW_IDS = [
  "strategic-hub",
  "strategy-leadership",
  "strategic-priorities",
  "command-center",
  "metrics",
] as const;
export const REVIEWED_BOOK_OF_RECORDS_VIEW_IDS = ["projects"] as const;
export const REVIEWED_TECHNICAL_ACCOUNT_SUCCESS_VIEW_IDS = [
  "dashboard",
  "accounts",
  "tasks",
] as const;
export const REVIEWED_MARKETING_VIEW_IDS = [
  "dashboard",
  "campaigns",
  "leads",
  "forms",
  "email-studio",
  "content",
  "social",
  "website",
  "attribution",
  "analytics",
] as const;
export const REVIEWED_FINANCE_VIEW_IDS = [
  "dashboard",
  "revenue",
  "expenses",
  "invoices",
  "invoice-approvals",
  "budgets",
  "forecasting",
  "reports",
  "payroll",
  "banking",
  "tax",
  "compliance",
] as const;
export const REVIEWED_PRODUCT_ENGINEERING_VIEW_IDS = [
  "dashboard",
  "roadmap",
  "features",
  "sprints",
  "deployments",
  "code-reviews",
] as const;
export const REVIEWED_REVOPS_VIEW_IDS = [
  "dashboard",
  "pipeline",
  "forecast",
  "quota",
  "health",
  "territories",
  "analytics",
] as const;
export const REVIEWED_ACCOUNT_SUCCESS_VIEW_IDS = [
  "at-risk",
  "renewals",
  "account-health",
  "success-plans",
  "risk-register",
  "engagement-log",
  "meetings",
  "calendar",
  "cs-today",
  "contacts",
  "tasks",
  "initiatives",
  "strategic-objectives",
  "stakeholder-outcomes",
  "risk-matrix",
  "insights",
  "dashboard",
  "accounts",
  "account-master",
  "projects",
  "documents",
  "account-team",
  "people-team",
  "intelligence-center",
  "business-context",
  "strategic-account-success",
  "company-growth",
  "value-streams",
  "cs-accounts-hub",
  "cs-account-detail",
  "cs-contacts",
  "cs-meetings",
  "task-manager",
] as const;

/**
 * Tranche 13 — remaining-view disposition audit.
 *
 * Every canonical Account Success view carries a binding OR a disposition.
 * A disposition is not an adapter: it records *why* an unbound view stays
 * unbound (or what it would require), so the bound-count never becomes the
 * goal itself.
 *
 *   bind          → donor is lower-level operational UI worth adapting
 *   preserve      → existing/reference surface has higher fidelity than donor
 *   platform-link → capability belongs to shared Platform, not duplicated here
 *   synthesis     → genuinely cross-kind surface; requires payloadContract
 *   defer         → insufficient canonical contract or evidence
 */
export type AccountSuccessDisposition =
  | "bind"
  | "preserve"
  | "platform-link"
  | "synthesis"
  | "defer";

export interface AccountSuccessDispositionRecord {
  readonly viewId: string;
  readonly disposition: AccountSuccessDisposition;
  /**
   * Synthesis only: the entity kinds a future `payloadContract` would need.
   * Must contain the manifest view entity as primaryKind.
   */
  readonly requiredKinds?: readonly string[];
  readonly rationale: string;
}

export const ACCOUNT_SUCCESS_VIEW_DISPOSITIONS: readonly AccountSuccessDispositionRecord[] = [
  {
    viewId: "account-360",
    disposition: "preserve",
    rationale:
      "account-360-view is the reference WorkbenchProjection surface: it renders only the versioned, browser-safe projection contract. A normalized donor adapter would reduce canonical fidelity, so the existing surface remains the renderer.",
  },
  {
    viewId: "csm-accounts-hub",
    disposition: "defer",
    rationale:
      "Donor evidence domain (account + task + engagement + risk) is a subset of the cs-today multi-kind surface. Deferred unless the canonical contract distinguishes a separate role for this hub.",
  },
  {
    viewId: "capabilities",
    disposition: "platform-link",
    rationale:
      "capability records are platform configuration state, not business context. Capability Manager lives in the shared platform layer every subdomain shares (platform.spineworkspace.com); the projection links to it rather than duplicating it.",
  },
  {
    viewId: "platform-health",
    disposition: "platform-link",
    rationale:
      "integration_health is infrastructure state. Platform Observability lives in the shared platform layer every subdomain shares; the projection links to it rather than duplicating platform monitoring.",
  },
  {
    viewId: "expansion",
    disposition: "defer",
    rationale:
      "No donor source exists in the registry to verify. Requires canonical contract verification before any binding decision.",
  },
  {
    viewId: "customer-onboarding",
    disposition: "defer",
    rationale:
      "Proposed candidate view in workbook catalog (PV-CUSTOMER_SUCCESS-001); deferred until a canonical onboarding projection and verified donor adapter are bound.",
  },
];

/**
 * Manifest entries that are not views: skills, agents, workflows,
 * contextAssembly, and aiModels. They resolve through the governed
 * capability layer by construction — recorded here so the audit accounts
 * for every manifest surface without pretending they are view bindings.
 */
export const ACCOUNT_SUCCESS_CAPABILITY_DISPOSITIONS: readonly AccountSuccessDispositionRecord[] = [
  "health-analysis",
  "qbr-prep",
  "account-review",
  "expansion-analysis",
  "account-twin",
  "churn-agent",
  "renewal-reminder",
  "health-alert",
  "expansion-signal",
  "risk-escalation",
  "domain-context",
  "domain-assistant",
].map((id) => ({
  viewId: id,
  disposition: "platform-link" as const,
  rationale:
    "Manifest capability surface (skills/agents/workflows/contextAssembly/aiModels) — resolves through the governed Twin/capability layer, not a projection-rendered donor view.",
}));

/**
 * Named audit candidates that are NOT views in the Account Success manifest.
 * Recorded so the audit answers the question without inventing manifest views.
 */
export const ACCOUNT_SUCCESS_AUDIT_EXTRAS: readonly AccountSuccessDispositionRecord[] = [
  {
    viewId: "qbrs",
    disposition: "defer",
    rationale:
      "No canonical manifest view named 'qbrs' exists in the Account Success projection. The closest surface is qbr-prep, a manifest skill classified platform-link. Deferred until a canonical view contract is declared.",
  },
  {
    viewId: "bizops",
    disposition: "defer",
    rationale:
      "bizops is a separate projection (bizops.spineworkspace.com) with its own donor catalog — outside the Account Success audit scope. Its views need their own disposition pass.",
  },
];

/**
 * Marketing closure — remaining-view disposition audit.
 *
 * Every canonical Marketing view carries a binding OR a disposition,
 * same law as Account Success.
 */
export type MarketingDisposition = AccountSuccessDisposition;
export type MarketingDispositionRecord = AccountSuccessDispositionRecord ;

export const MARKETING_VIEW_DISPOSITIONS: readonly MarketingDispositionRecord[] = [
  {
    viewId: "audiences",
    disposition: "platform-link",
    rationale:
      "IW Work module maps to leads/audiences SSOT shim under domain-views/marketing; donor binding deferred — segments render via LeadsView until audience entity contract lands.",
  },
  {
    viewId: "marketing-calendar",
    disposition: "platform-link",
    rationale:
      "IW Work module uses domain-views/marketing/marketing-calendar-view; donor binding deferred until marketing_event read contract is in the donor catalog.",
  },
  {
    viewId: "launches",
    disposition: "platform-link",
    rationale:
      "IW Work module maps to campaigns/launches SSOT shim; donor binding deferred until launch entity contract lands in the donor catalog.",
  },
  {
    viewId: "email",
    disposition: "defer",
    rationale:
      "Donor-catalog-appended id, not a canonical manifest view: 'email' (table/'Email Campaign') duplicates the canonical email-studio surface (canvas/email_campaign), which is bound to marketing.email-studio. Binding this alias would create a parallel registry entry for the same domain surface, so it defers to the canonical view and fails closed rather than rendering a duplicate.",
  },
  {
    viewId: "blog",
    disposition: "defer",
    rationale:
      "Donor-catalog-appended id, not a canonical manifest view: 'blog' (table/'Content') duplicates the canonical content surface (table/content_asset), which is bound to marketing.content. Binding this alias would create a parallel registry entry for the same domain surface, so it defers to the canonical view and fails closed rather than rendering a duplicate.",
  },
  {
    viewId: "lead-scoring",
    disposition: "defer",
    rationale:
      "Proposed candidate view in workbook catalog (PV-MARKETING-005); deferred until a canonical scoring projection and verified donor source are declared.",
  },
];

/**
 * Marketing manifest capability surfaces: skills, agents, workflows,
 * contextAssembly, and aiModels resolve through the governed capability
 * layer by construction — recorded so the audit accounts for every
 * manifest surface without pretending they are view bindings.
 */
export const MARKETING_CAPABILITY_DISPOSITIONS: readonly MarketingDispositionRecord[] = [
  "content-brief",
  "campaign-analysis",
  "marketing-twin",
  "campaign-launch",
  "content-review",
  "domain-context",
  "domain-assistant",
].map((id) => ({
  viewId: id,
  disposition: "platform-link" as const,
  rationale:
    "Manifest capability surface (skills/agents/workflows/contextAssembly/aiModels) — resolves through the governed Twin/capability layer, not a projection-rendered donor view.",
}));

export const SALES_DONOR_RUNTIME_BINDINGS: readonly DonorRuntimeBinding[] = [
  {
    projectionId: "sales",
    host: "sales.spineworkspace.com",
    viewId: "pipeline",
    viewKind: "board",
    viewEntity: "opportunity",
    entityKinds: ["opportunity", "deal"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/salesops/salesops-views.tsx",
      sourceExport: "PipelineKanban",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor stage board into an evidence-aware pipeline over authorized Spine opportunities only.",
    receivingAdapter: "sales.pipeline",
    readQuery: "projection.sales.pipeline",
    governedCommands: ["sales.opportunity.propose-stage-update"],
    capabilityIds: ["sales.pipeline.read", "sales.opportunity.stage.propose"],
    canvasBlockIds: ["sales.pipeline.board", "sales.pipeline.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "sales.pipeline.authorized-kanban",
  },
  {
    projectionId: "sales",
    host: "sales.spineworkspace.com",
    viewId: "deals",
    viewKind: "table",
    viewEntity: "deal",
    entityKinds: ["deal"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/salesops/salesops-views.tsx",
      sourceExport: "DealsView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor deals table into authorized deal evidence: stage, amount, probability, owner, close date, and account/contact linkage render verbatim. Probability is an authorized field, never promoted into weighted pipeline, forecast category, risk band, or win likelihood; the donor's stage filter chips become verbatim stage evidence with disclosed missing-stage counts.",
    receivingAdapter: "sales.deals",
    readQuery: "projection.sales.deals",
    governedCommands: ["sales.deal.propose-update"],
    capabilityIds: ["sales.deals.read", "sales.deal.update.propose"],
    canvasBlockIds: ["sales.deals.table", "sales.deals.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "sales.deals.authorized-table",
  },
  {
    projectionId: "sales",
    host: "sales.spineworkspace.com",
    viewId: "contacts",
    viewKind: "table",
    viewEntity: "contact",
    entityKinds: ["contact"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/salesops/salesops-views.tsx",
      sourceExport: "ContactsView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor contacts table into authorized contact evidence: title, account linkage, email, phone, lifecycle, lead score, and last-activity render verbatim. Title is never promoted into buying authority and the donor's Hot/Warm/Cold lead-score banding is not inherited — the score renders as the authorized number only; interaction volume is never relationship strength.",
    receivingAdapter: "sales.contacts",
    readQuery: "projection.sales.contacts",
    governedCommands: ["sales.contact.propose-update"],
    capabilityIds: ["sales.contacts.read", "sales.contact.update.propose"],
    canvasBlockIds: ["sales.contacts.table", "sales.contacts.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "sales.contacts.authorized-table",
  },
  {
    projectionId: "sales",
    host: "sales.spineworkspace.com",
    viewId: "activities",
    viewKind: "feed",
    viewEntity: "activity",
    entityKinds: ["activity"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/salesops/salesops-views.tsx",
      sourceExport: "ActivitiesView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor activity timeline into a chronological evidence feed: type, subject, owner, account/deal/contact linkage, timestamp, source, and explicit outcome render verbatim. Frequency is never engagement health, type is never business outcome, and recent activity is never deal momentum; undated records are disclosed and sorted last rather than assigned a timestamp, and the donor's weekly volume chart is not inherited.",
    receivingAdapter: "sales.activities",
    readQuery: "projection.sales.activities",
    governedCommands: ["sales.activity.propose-log"],
    capabilityIds: ["sales.activities.read", "sales.activity.log.propose"],
    canvasBlockIds: ["sales.activities.feed", "sales.activities.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "sales.activities.authorized-feed",
  },
  {
    projectionId: "sales",
    host: "sales.spineworkspace.com",
    viewId: "sequences",
    viewKind: "table",
    viewEntity: "sequence",
    entityKinds: ["sequence"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/salesops/salesops-views.tsx",
      sourceExport: "SequencesView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor sequences board into authorized execution evidence: name, owner, verbatim status, steps, enrolled, replied, converted, and avg-open render as supplied numbers only. The donor's computed avg reply-rate KPI is not inherited — no conversion, response rate, effectiveness, or ROI is recomputed; enrollment is never success and missing metrics disclose rather than zero.",
    receivingAdapter: "sales.sequences",
    readQuery: "projection.sales.sequences",
    governedCommands: ["sales.sequence.propose-update"],
    capabilityIds: ["sales.sequences.read", "sales.sequence.update.propose"],
    canvasBlockIds: ["sales.sequences.table", "sales.sequences.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "sales.sequences.authorized-table",
  },
  {
    projectionId: "sales",
    host: "sales.spineworkspace.com",
    viewId: "dashboard",
    viewKind: "dashboard",
    viewEntity: "pipeline_metric",
    entityKinds: ["pipeline_metric"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/salesops/dashboard.tsx",
      sourceExport: "SalesOpsDashboard",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor sales dashboard into an authorized metric table over Spine pipeline_metric records; name, value, unit, period, and trend render verbatim as independent evidence, missing values disclose rather than zero, and the donor's computed win rate, stage roll-ups, and rep leaderboard are not inherited — no pipeline, forecast, or performance state is derived from unrelated metrics.",
    receivingAdapter: "sales.dashboard",
    readQuery: "projection.sales.dashboard",
    governedCommands: ["sales.metric.propose-update"],
    capabilityIds: ["sales.dashboard.read", "sales.metric.update.propose"],
    canvasBlockIds: ["sales.dashboard.records", "sales.dashboard.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "sales.dashboard.authorized-dashboard",
  },
  {
    projectionId: "sales",
    host: "sales.spineworkspace.com",
    viewId: "accounts",
    viewKind: "table",
    viewEntity: "account",
    entityKinds: ["account"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/salesops/views/accounts-view.tsx",
      sourceExport: "SalesopsAccountsView",
    },
    decision: "Adapt",
    rationale:
      "The pinned donor is a placeholder stub with no vocabulary to preserve; the adapter therefore renders canonical account evidence only — status, owner, industry, segment, and ARR render verbatim per record — and never inherits the stub's mock KPIs, chart series, or activity sidebar. Missing status or owner discloses rather than defaults.",
    receivingAdapter: "sales.accounts",
    readQuery: "projection.sales.accounts",
    governedCommands: ["sales.account.propose-update"],
    capabilityIds: ["sales.accounts.read", "sales.account.update.propose"],
    canvasBlockIds: ["sales.accounts.table", "sales.accounts.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "sales.accounts.authorized-table",
  },
  {
    projectionId: "sales",
    host: "sales.spineworkspace.com",
    viewId: "clients",
    viewKind: "table",
    viewEntity: "account",
    entityKinds: ["account"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/salesops/views/clients-view.tsx",
      sourceExport: "ClientsView",
    },
    decision: "Adapt",
    rationale:
      "Adapt the donor client-management surface into an authorized account relationship table: company, industry, size, tier, status, health score, revenue, and primary-contact linkage render verbatim. The donor's computed aggregates (total revenue, average health) are not inherited — health renders as the authorized number, never a derived band, and missing tier, health, or revenue evidence discloses rather than defaults.",
    receivingAdapter: "sales.clients",
    readQuery: "projection.sales.clients",
    governedCommands: ["sales.client.propose-update"],
    capabilityIds: ["sales.clients.read", "sales.client.update.propose"],
    canvasBlockIds: ["sales.clients.table", "sales.clients.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "sales.clients.authorized-table",
  },
  {
    projectionId: "sales",
    host: "sales.spineworkspace.com",
    viewId: "client-detail",
    viewKind: "canvas",
    viewEntity: "account",
    entityKinds: ["account"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/salesops/views/client-detail-view.tsx",
      sourceExport: "ClientDetailView",
    },
    decision: "Adapt",
    rationale:
      "Adapt the donor per-record client drill-down into an authorized account detail canvas: identity, tier, industry, size, health score, revenue, primary-contact linkage, owner, and lifecycle dates render verbatim per record. The donor's cross-table engagement/session/project aggregation is not synthesized — engagement counts render only when carried as authorized metadata, never fetched or inferred.",
    receivingAdapter: "sales.client-detail",
    readQuery: "projection.sales.client-detail",
    governedCommands: ["sales.client-detail.propose-update"],
    capabilityIds: ["sales.client-detail.read", "sales.client.update.propose"],
    canvasBlockIds: ["sales.client-detail.records", "sales.client-detail.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "sales.client-detail.authorized-canvas",
  },
  {
    projectionId: "sales",
    host: "sales.spineworkspace.com",
    viewId: "analytics",
    viewKind: "dashboard",
    viewEntity: "sales_metric",
    entityKinds: ["sales_metric"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/salesops/salesops-views.tsx",
      sourceExport: "SalesAnalyticsView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor sales analytics board into an authorized metric table over Spine sales_metric records; name, value, unit, signed trend, and period render verbatim as independent evidence — the donor's win rate, cycle averages, activity score, and pipeline velocity are never recomputed, a signed trend renders as the authorized figure rather than a performance verdict, and missing value or trend discloses rather than treating as flat or zero.",
    receivingAdapter: "sales.analytics",
    readQuery: "projection.sales.analytics",
    governedCommands: ["sales.metric.propose-update"],
    capabilityIds: ["sales.analytics.read", "sales.metric.update.propose"],
    canvasBlockIds: ["sales.analytics.records", "sales.analytics.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "sales.analytics.authorized-dashboard",
  },
] as const;

/**
 * Sales closure — remaining-view disposition audit.
 *
 * Every canonical Sales view carries a binding OR a disposition,
 * same law as Account Success and Marketing.
 */
export type SalesDisposition = AccountSuccessDisposition;
export type SalesDispositionRecord = AccountSuccessDispositionRecord ;

export const SALES_VIEW_DISPOSITIONS: readonly SalesDispositionRecord[] = [
  {
    viewId: "leads",
    disposition: "preserve",
    rationale:
      "Preserve the native SalesLeadsView binding in components/l1/sales/leads-view.tsx and domain-view-runtime-registry.tsx. The canonical sales.leads manifest declares table/lead; the view renders only the currently authorized lead projection, distinguishes absent data from authorized empty results, and rejects mismatched entity kinds. This native implementation does not claim donor provenance and exposes no ungoverned mutation path; regression evidence lives in leads-view.test.tsx and domain-view-runtime-registry.test.ts.",
  },
  {
    viewId: "forecast",
    disposition: "defer",
    rationale:
      "No forecast donor exists in components/l1/salesops at a21b905 — performance-view.tsx is a placeholder stub with mock stats, not forecast semantics. Deferred until a canonical forecast contract or donor evidence exists; the view fails closed rather than fabricating projections from deal data.",
  },
  {
    viewId: "opportunities",
    disposition: "defer",
    rationale:
      "Canonical manifest view that duplicates the bound pipeline surface: both are board/opportunity over the same PipelineKanban donor, and manifest enrichment already treats sales.opportunities as unmatched (no derived donor attribution). Binding would create a parallel registry entry for the same domain surface, so it defers to the canonical pipeline view and fails closed rather than rendering a duplicate.",
  },
  {
    viewId: "sales-hub",
    disposition: "defer",
    rationale:
      "Donor-catalog-appended id, not a canonical manifest view: the appended entity ('Sales Context') is a display label, not a canonical entity kind, and the donor SalesHubView is a deal-CRUD hub duplicating the bound pipeline/deals surfaces. Deferred rather than fabricating a sales_context entity or double-binding the same domain surface.",
  },
  {
    viewId: "leads-and-qualification",
    disposition: "defer",
    rationale:
      "Proposed candidate view in workbook catalog (PV-SALES-001); deferred until a canonical qualification contract and verified donor source are declared.",
  },
];

/**
 * Sales manifest capability surfaces: skills, agents, workflows,
 * contextAssembly, and aiModels resolve through the governed capability
 * layer by construction — recorded so the audit accounts for every
 * manifest surface without pretending they are view bindings.
 */
export const SALES_CAPABILITY_DISPOSITIONS: readonly SalesDispositionRecord[] = [
  "deal-analysis",
  "prospect-research",
  "email-draft",
  "sales-twin",
  "pipeline-agent",
  "deal-stage-update",
  "pipeline-review",
  "lead-routing",
  "domain-context",
  "domain-assistant",
].map((id) => ({
  viewId: id,
  disposition: "platform-link" as const,
  rationale:
    "Manifest capability surface (skills/agents/workflows/contextAssembly/aiModels) — resolves through the governed Twin/capability layer, not a projection-rendered donor view.",
}));

export const SUPPORT_DONOR_RUNTIME_BINDINGS: readonly DonorRuntimeBinding[] = [
  {
    projectionId: "support",
    host: "support.spineworkspace.com",
    viewId: "tickets",
    viewKind: "table",
    viewEntity: "ticket",
    entityKinds: ["ticket"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/service/service-views.tsx",
      sourceExport: "ServiceTicketsView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor service tickets into an evidence-aware support table over authorized Spine tickets only.",
    receivingAdapter: "support.tickets",
    readQuery: "projection.support.tickets",
    governedCommands: ["support.ticket.propose-update"],
    capabilityIds: ["support.tickets.read", "support.ticket.update.propose"],
    canvasBlockIds: ["support.tickets.table", "support.tickets.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "support.tickets.authorized-table",
  },
  {
    projectionId: "support",
    host: "support.spineworkspace.com",
    viewId: "dashboard",
    viewKind: "dashboard",
    viewEntity: "support_metric",
    entityKinds: ["support_metric"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/service/dashboard.tsx",
      sourceExport: "ServiceDashboard",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor service dashboard into an authorized metric table over Spine support_metric records; name, value, unit, period, and trend render verbatim as independent evidence — the donor's hardcoded change copy ('-7m vs last week') and threshold-based health coloring are never reproduced.",
    receivingAdapter: "support.dashboard",
    readQuery: "projection.support.dashboard",
    governedCommands: ["support.metric.propose-update"],
    capabilityIds: ["support.dashboard.read", "support.metric.update.propose"],
    canvasBlockIds: ["support.dashboard.records", "support.dashboard.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "support.dashboard.authorized-dashboard",
  },
  {
    projectionId: "support",
    host: "support.spineworkspace.com",
    viewId: "customers",
    viewKind: "table",
    viewEntity: "customer",
    entityKinds: ["customer"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/service/customers-view.tsx",
      sourceExport: "CustomersView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor customer view into an authorized customer table over Spine customer records; tier, health score, open ticket count, and average resolution time render verbatim as independent evidence — the donor's threshold-band health coloring is never reproduced, and a health verdict is never inferred from the score.",
    receivingAdapter: "support.customers",
    readQuery: "projection.support.customers",
    governedCommands: ["support.customer.propose-update"],
    capabilityIds: ["support.customers.read", "support.customer.update.propose"],
    canvasBlockIds: ["support.customers.table", "support.customers.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "support.customers.authorized-table",
  },
  {
    projectionId: "support",
    host: "support.spineworkspace.com",
    viewId: "knowledge",
    viewKind: "canvas",
    viewEntity: "article",
    entityKinds: ["article"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/service/knowledge-view.tsx",
      sourceExport: "KnowledgeView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor knowledge view into an authorized canvas of article cards over Spine article records; category, excerpt, view count, helpfulness rating, and updated date render verbatim as independent evidence — helpfulness is never recomputed and no coverage or deflection verdict is inferred from counts.",
    receivingAdapter: "support.knowledge",
    readQuery: "projection.support.knowledge",
    governedCommands: ["support.article.propose-update"],
    capabilityIds: ["support.knowledge.read", "support.article.update.propose"],
    canvasBlockIds: ["support.knowledge.canvas", "support.knowledge.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "support.knowledge.authorized-canvas",
  },
  {
    projectionId: "support",
    host: "support.spineworkspace.com",
    viewId: "sla-tracker",
    viewKind: "dashboard",
    viewEntity: "sla_metric",
    entityKinds: ["sla_metric"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/service/sla-dashboard-view.tsx",
      sourceExport: "ServiceSLADashboardView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor SLA dashboard into an authorized metric table over Spine sla_metric records; name, target, actual, and status render verbatim as independent evidence — the donor derived status from a breached flag and this adapter never re-derives breach state from a target-vs-actual comparison.",
    receivingAdapter: "support.sla-tracker",
    readQuery: "projection.support.sla-tracker",
    governedCommands: ["support.sla.propose-update"],
    capabilityIds: ["support.sla-tracker.read", "support.sla.update.propose"],
    canvasBlockIds: ["support.sla-tracker.records", "support.sla-tracker.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "support.sla-tracker.authorized-dashboard",
  },
  {
    projectionId: "support",
    host: "support.spineworkspace.com",
    viewId: "satisfaction",
    viewKind: "dashboard",
    viewEntity: "csat_metric",
    entityKinds: ["csat_metric"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/service/satisfaction-view.tsx",
      sourceExport: "SatisfactionView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor satisfaction view into an authorized metric table over Spine csat_metric records; score, scale, response count, and period render verbatim as independent evidence — the donor aggregated a star distribution from raw responses and this adapter never recomputes scores or distributions from partial records.",
    receivingAdapter: "support.satisfaction",
    readQuery: "projection.support.satisfaction",
    governedCommands: ["support.csat.propose-update"],
    capabilityIds: ["support.satisfaction.read", "support.csat.update.propose"],
    canvasBlockIds: ["support.satisfaction.records", "support.satisfaction.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "support.satisfaction.authorized-dashboard",
  },
  {
    projectionId: "support",
    host: "support.spineworkspace.com",
    viewId: "analytics",
    viewKind: "dashboard",
    viewEntity: "support_metric",
    entityKinds: ["support_metric"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/service/analytics-view.tsx",
      sourceExport: "ServiceAnalyticsView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor service analytics into authorized metric cards over Spine support_metric records; SLA compliance, escalation rate, resolution time, and first-contact resolution render only as authorized metric values — never recomputed from ticket records — and no support-wide roll-up is fabricated when metrics are absent.",
    receivingAdapter: "support.analytics",
    readQuery: "projection.support.analytics",
    governedCommands: ["support.metric.propose-update"],
    capabilityIds: ["support.analytics.read", "support.metric.update.propose"],
    canvasBlockIds: ["support.analytics.records", "support.analytics.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "support.analytics.authorized-dashboard",
  },
] as const;

export const MARKETING_DONOR_RUNTIME_BINDINGS: readonly DonorRuntimeBinding[] = [
  {
    projectionId: "marketing",
    host: "marketing.spineworkspace.com",
    viewId: "dashboard",
    viewKind: "dashboard",
    viewEntity: "marketing_metric",
    entityKinds: ["marketing_metric"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/marketing/dashboard.tsx",
      sourceExport: "MarketingDashboard",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor marketing dashboard into an authorized metric table over Spine marketing_metric records; name, value, unit, period, and trend render verbatim as independent evidence, missing values disclose rather than zero, and no pipeline, conversion, or ROI state is derived from unrelated metrics.",
    receivingAdapter: "marketing.dashboard",
    readQuery: "projection.marketing.dashboard",
    governedCommands: ["marketing.metric.propose-update"],
    capabilityIds: ["marketing.dashboard.read", "marketing.metric.update.propose"],
    canvasBlockIds: ["marketing.dashboard.records", "marketing.dashboard.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "marketing.dashboard.authorized-dashboard",
  },
  {
    projectionId: "marketing",
    host: "marketing.spineworkspace.com",
    viewId: "campaigns",
    viewKind: "board",
    viewEntity: "campaign",
    entityKinds: ["campaign"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/marketing/marketing-views.tsx",
      sourceExport: "MarketingCampaignsView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor campaigns board into status-grouped columns over Spine campaign records; channel, window dates, budget, leads_generated, pipeline_generated, and progress render verbatim as independent evidence — status buckets use authorized values only, progress is never derived from dates or spend, and pipeline value is never called revenue.",
    receivingAdapter: "marketing.campaigns",
    readQuery: "projection.marketing.campaigns",
    governedCommands: ["marketing.campaign.propose-update"],
    capabilityIds: ["marketing.campaigns.read", "marketing.campaign.update.propose"],
    canvasBlockIds: ["marketing.campaigns.board", "marketing.campaigns.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "marketing.campaigns.authorized-board",
  },
  {
    projectionId: "marketing",
    host: "marketing.spineworkspace.com",
    viewId: "leads",
    viewKind: "table",
    viewEntity: "lead",
    entityKinds: ["lead"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/marketing/marketing-views.tsx",
      sourceExport: "MarketingLeadsView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor leads table into authorized evidence over Spine lead records; company, email, source, status, score, and last-activity render verbatim — a missing score is disclosed rather than treated as cold, and activity recency is never promoted into engagement health.",
    receivingAdapter: "marketing.leads",
    readQuery: "projection.marketing.leads",
    governedCommands: ["marketing.lead.propose-update"],
    capabilityIds: ["marketing.leads.read", "marketing.lead.update.propose"],
    canvasBlockIds: ["marketing.leads.records", "marketing.leads.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "marketing.leads.authorized-table",
  },
  {
    projectionId: "marketing",
    host: "marketing.spineworkspace.com",
    viewId: "forms",
    viewKind: "table",
    viewEntity: "form",
    entityKinds: ["form"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/marketing/marketing-views.tsx",
      sourceExport: "MarketingFormsView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor forms table into authorized evidence over Spine form records; type, status, field count, views, submissions, conversion rate, last-submission, and CRM linkage render verbatim — conversion is never recomputed from views ÷ submissions, and missing rates or linkage disclose rather than fabricate.",
    receivingAdapter: "marketing.forms",
    readQuery: "projection.marketing.forms",
    governedCommands: ["marketing.form.propose-update"],
    capabilityIds: ["marketing.forms.read", "marketing.form.update.propose"],
    canvasBlockIds: ["marketing.forms.records", "marketing.forms.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "marketing.forms.authorized-table",
  },
  {
    projectionId: "marketing",
    host: "marketing.spineworkspace.com",
    viewId: "email-studio",
    viewKind: "canvas",
    viewEntity: "email_campaign",
    entityKinds: ["email_campaign"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/marketing/views/email-view.tsx",
      sourceExport: "MarketingEmailView",
    },
    decision: "Adapt",
    rationale:
      "Adapt the per-campaign donor table into an evidence card canvas over Spine email_campaign records; sent, opens, clicks, and bounces render as independent authorized counts — open/click/bounce rates are never recomputed from raw counts, and campaign performance is never summarized into a health verdict. Chosen over the hydrated ChannelView variant because the canonical entity is per-campaign, not channel aggregate.",
    receivingAdapter: "marketing.email-studio",
    readQuery: "projection.marketing.email-studio",
    governedCommands: ["marketing.campaign.propose-update"],
    capabilityIds: ["marketing.email-studio.read", "marketing.campaign.update.propose"],
    canvasBlockIds: ["marketing.email-studio.canvas", "marketing.email-studio.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "marketing.email-studio.authorized-canvas",
  },
  {
    projectionId: "marketing",
    host: "marketing.spineworkspace.com",
    viewId: "content",
    viewKind: "table",
    viewEntity: "content_asset",
    entityKinds: ["content_asset"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/marketing/views/content-view.tsx",
      sourceExport: "ContentLibraryView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor content library into authorized evidence over Spine content_asset records; type, platform, status, publish date, views, shares, engagement, and tags render verbatim — engagement renders only as the authorized figure, never recomputed from shares ÷ views, and a missing status is disclosed, never assumed draft. Chosen over the hydrated BlogView channel aggregate because the canonical entity is per-asset.",
    receivingAdapter: "marketing.content",
    readQuery: "projection.marketing.content",
    governedCommands: ["marketing.content.propose-update"],
    capabilityIds: ["marketing.content.read", "marketing.content.update.propose"],
    canvasBlockIds: ["marketing.content.records", "marketing.content.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "marketing.content.authorized-table",
  },
  {
    projectionId: "marketing",
    host: "marketing.spineworkspace.com",
    viewId: "social",
    viewKind: "dashboard",
    viewEntity: "social_metric",
    entityKinds: ["social_metric"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/marketing/marketing-views.tsx",
      sourceExport: "MarketingSocialView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor social channel view into authorized evidence over Spine social_metric records; platform, period, impressions, clicks, ctr, engagement, conversions, and cost render verbatim — ctr renders only as the authorized figure, never recomputed from clicks ÷ impressions, engagement is never derived, and no channel-performance verdict is inferred.",
    receivingAdapter: "marketing.social",
    readQuery: "projection.marketing.social",
    governedCommands: ["marketing.social.propose-update"],
    capabilityIds: ["marketing.social.read", "marketing.social.update.propose"],
    canvasBlockIds: ["marketing.social.records", "marketing.social.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "marketing.social.authorized-dashboard",
  },
  {
    projectionId: "marketing",
    host: "marketing.spineworkspace.com",
    viewId: "website",
    viewKind: "dashboard",
    viewEntity: "web_metric",
    entityKinds: ["web_metric"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/marketing/views/website-view.tsx",
      sourceExport: "WebsiteManagerView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor website manager's page vocabulary into authorized evidence over Spine web_metric records; slug, page type, status, views, unique visitors, bounce rate, conversions, seo score, and publish date render verbatim — bounce rate renders only as the authorized figure, never recomputed, a low seo score is never promoted into a page-health verdict, and missing publish dates are disclosed. Chosen over the hydrated WebsiteView channel aggregate because the canonical entity is per-page-metric.",
    receivingAdapter: "marketing.website",
    readQuery: "projection.marketing.website",
    governedCommands: ["marketing.website.propose-update"],
    capabilityIds: ["marketing.website.read", "marketing.website.update.propose"],
    canvasBlockIds: ["marketing.website.records", "marketing.website.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "marketing.website.authorized-dashboard",
  },
  {
    projectionId: "marketing",
    host: "marketing.spineworkspace.com",
    viewId: "attribution",
    viewKind: "dashboard",
    viewEntity: "attribution_metric",
    entityKinds: ["attribution_metric"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/marketing/attribution-view.tsx",
      sourceExport: "AttributionView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor attribution view into authorized evidence over Spine attribution_metric records; revenue, first-touch, last-touch, and multi-touch values render side by side as independent authorized model outputs — no attribution model is privileged into a headline figure, no conversion totals are recomputed across models, roi renders only as authorized, and a missing model column is disclosed rather than assumed zero.",
    receivingAdapter: "marketing.attribution",
    readQuery: "projection.marketing.attribution",
    governedCommands: ["marketing.attribution.propose-update"],
    capabilityIds: ["marketing.attribution.read", "marketing.attribution.update.propose"],
    canvasBlockIds: ["marketing.attribution.records", "marketing.attribution.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "marketing.attribution.authorized-dashboard",
  },
  {
    projectionId: "marketing",
    host: "marketing.spineworkspace.com",
    viewId: "analytics",
    viewKind: "dashboard",
    viewEntity: "marketing_metric",
    entityKinds: ["marketing_metric"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/marketing/marketing-views.tsx",
      sourceExport: "MarketingAnalyticsView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor analytics metric list into authorized evidence over Spine marketing_metric records; name, value, unit, trend, and period render verbatim — a signed trend renders as the authorized figure, never recolored into a performance verdict, summary roll-ups like CAC or cost-per-lead are not fabricated from partial records, and missing trend or value is disclosed, never treated as flat or zero.",
    receivingAdapter: "marketing.analytics",
    readQuery: "projection.marketing.analytics",
    governedCommands: ["marketing.analytics.propose-update"],
    capabilityIds: ["marketing.analytics.read", "marketing.analytics.update.propose"],
    canvasBlockIds: ["marketing.analytics.records", "marketing.analytics.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "marketing.analytics.authorized-dashboard",
  },
] as const;

export const FINANCE_DONOR_RUNTIME_BINDINGS: readonly DonorRuntimeBinding[] = [
  {
    projectionId: "finance",
    host: "finance.spineworkspace.com",
    viewId: "dashboard",
    viewKind: "dashboard",
    viewEntity: "revenue_metric",
    entityKinds: ["revenue_metric"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/finance/dashboard.tsx",
      sourceExport: "FinanceDashboard",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor finance control surface into authorized evidence over Spine revenue_metric records; name, category, value, unit, period, and trend render verbatim, values render currency-aware only when the record authorizes a currency, missing values are disclosed, and no burn, runway, or growth state is derived from unrelated metrics.",
    receivingAdapter: "finance.dashboard",
    readQuery: "projection.finance.dashboard",
    governedCommands: ["finance.dashboard.propose-update"],
    capabilityIds: ["finance.dashboard.read", "finance.dashboard.update.propose"],
    canvasBlockIds: ["finance.dashboard.records", "finance.dashboard.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "finance.dashboard.authorized-dashboard",
  },
  {
    projectionId: "finance",
    host: "finance.spineworkspace.com",
    viewId: "revenue",
    viewKind: "dashboard",
    viewEntity: "revenue_metric",
    entityKinds: ["revenue_metric"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/finance/finance-views.tsx",
      sourceExport: "FinanceRevenueView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor revenue breakdown into authorized evidence over Spine revenue_metric records; period, stream, amount, and change render verbatim — period-over-period change renders only when the record carries an authorized change figure, never recomputed from adjacent rows, and no MRR, ARR, or growth roll-up is fabricated from partial records.",
    receivingAdapter: "finance.revenue",
    readQuery: "projection.finance.revenue",
    governedCommands: ["finance.revenue.propose-update"],
    capabilityIds: ["finance.revenue.read", "finance.revenue.update.propose"],
    canvasBlockIds: ["finance.revenue.records", "finance.revenue.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "finance.revenue.authorized-dashboard",
  },
  {
    projectionId: "finance",
    host: "finance.spineworkspace.com",
    viewId: "expenses",
    viewKind: "table",
    viewEntity: "expense",
    entityKinds: ["expense"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/finance/finance-views.tsx",
      sourceExport: "FinanceExpensesView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor expense breakdown into authorized evidence over Spine expense records; vendor, category, amount, date, and share render verbatim — a share-of-total renders only when the record authorizes it, never recomputed from the row set, and no burn or runway figure is fabricated from partial records.",
    receivingAdapter: "finance.expenses",
    readQuery: "projection.finance.expenses",
    governedCommands: ["finance.expenses.propose-update"],
    capabilityIds: ["finance.expenses.read", "finance.expenses.update.propose"],
    canvasBlockIds: ["finance.expenses.records", "finance.expenses.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "finance.expenses.authorized-table",
  },
  {
    projectionId: "finance",
    host: "finance.spineworkspace.com",
    viewId: "invoices",
    viewKind: "table",
    viewEntity: "invoice",
    entityKinds: ["invoice"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/finance/finance-views.tsx",
      sourceExport: "FinanceInvoicesView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor invoice list into authorized evidence over Spine invoice records; number, customer, amount, status, due date, and issue date render verbatim — status renders as authorized, never re-derived from due date vs today, and no aging or collections verdict is inferred.",
    receivingAdapter: "finance.invoices",
    readQuery: "projection.finance.invoices",
    governedCommands: ["finance.invoices.propose-update"],
    capabilityIds: ["finance.invoices.read", "finance.invoices.update.propose"],
    canvasBlockIds: ["finance.invoices.records", "finance.invoices.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "finance.invoices.authorized-table",
  },
  {
    projectionId: "finance",
    host: "finance.spineworkspace.com",
    viewId: "invoice-approvals",
    viewKind: "table",
    viewEntity: "invoice",
    entityKinds: ["invoice"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/finance/invoice-approvals-view.tsx",
      sourceExport: "InvoiceApprovalsView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor approval queue into authorized evidence over Spine invoice records; vendor, amount, due date, submitter, and decision status render verbatim, grouped by the authorized status only — the donor's local approve/reject buttons are consequential execution and are not reproduced; decisions stay behind governed commands, and a missing status is disclosed, never assumed pending.",
    receivingAdapter: "finance.invoice-approvals",
    readQuery: "projection.finance.invoice-approvals",
    governedCommands: ["finance.invoice-approvals.propose-decision"],
    capabilityIds: ["finance.invoice-approvals.read", "finance.invoice-approvals.decision.propose"],
    canvasBlockIds: ["finance.invoice-approvals.records", "finance.invoice-approvals.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "finance.invoice-approvals.authorized-table",
  },
  {
    projectionId: "finance",
    host: "finance.spineworkspace.com",
    viewId: "budgets",
    viewKind: "dashboard",
    viewEntity: "budget",
    entityKinds: ["budget"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/finance/finance-views.tsx",
      sourceExport: "FinanceBudgetView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor budget utilization list into authorized evidence over Spine budget records; team, allocated, spent, remaining, utilization, and period render verbatim — remaining is never recomputed as allocated − spent and utilization is never recomputed as spent ÷ allocated; both render only when authorized, and no over/under-budget verdict is inferred.",
    receivingAdapter: "finance.budgets",
    readQuery: "projection.finance.budgets",
    governedCommands: ["finance.budgets.propose-update"],
    capabilityIds: ["finance.budgets.read", "finance.budgets.update.propose"],
    canvasBlockIds: ["finance.budgets.records", "finance.budgets.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "finance.budgets.authorized-dashboard",
  },
  {
    projectionId: "finance",
    host: "finance.spineworkspace.com",
    viewId: "forecasting",
    viewKind: "dashboard",
    viewEntity: "forecast",
    entityKinds: ["forecast"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/finance/finance-views.tsx",
      sourceExport: "FinanceForecastingView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor forecast-vs-actual chart into authorized evidence over Spine forecast records; period, scenario, forecast, actual, and variance render verbatim — variance renders only when authorized, never recomputed as actual − forecast, and no plan-attainment or confidence verdict is inferred from partial records.",
    receivingAdapter: "finance.forecasting",
    readQuery: "projection.finance.forecasting",
    governedCommands: ["finance.forecasting.propose-update"],
    capabilityIds: ["finance.forecasting.read", "finance.forecasting.update.propose"],
    canvasBlockIds: ["finance.forecasting.records", "finance.forecasting.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "finance.forecasting.authorized-dashboard",
  },
  {
    projectionId: "finance",
    host: "finance.spineworkspace.com",
    viewId: "reports",
    viewKind: "dashboard",
    viewEntity: "financial_report",
    entityKinds: ["financial_report"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/finance/finance-views.tsx",
      sourceExport: "FinanceReportsView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor report list into authorized evidence cards over Spine financial_report records; title, period, summary, type, and generation date render verbatim, a missing summary or generation date is disclosed, and no margin, collections, or cashflow roll-up is fabricated from the report list.",
    receivingAdapter: "finance.reports",
    readQuery: "projection.finance.reports",
    governedCommands: ["finance.reports.propose-generate"],
    capabilityIds: ["finance.reports.read", "finance.reports.generate.propose"],
    canvasBlockIds: ["finance.reports.records", "finance.reports.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "finance.reports.authorized-dashboard",
  },
  {
    projectionId: "finance",
    host: "finance.spineworkspace.com",
    viewId: "payroll",
    viewKind: "table",
    viewEntity: "payroll",
    entityKinds: ["payroll"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/finance/views/payroll-view.tsx",
      sourceExport: "FinancePayrollView",
    },
    decision: "Adapt",
    rationale:
      "The donor payroll view at a21b905 is an auto-generated template carrying generic mock vocabulary (id/name/status/owner/date), not payroll domain fields. Bound per the canonical contract — the adapter renders authorized payroll records with canonical field vocabulary (payee, period, gross, deductions, net, status, pay date); net is never recomputed as gross − deductions and no payroll-cost roll-up is fabricated.",
    receivingAdapter: "finance.payroll",
    readQuery: "projection.finance.payroll",
    governedCommands: ["finance.payroll.propose-update"],
    capabilityIds: ["finance.payroll.read", "finance.payroll.update.propose"],
    canvasBlockIds: ["finance.payroll.records", "finance.payroll.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "finance.payroll.authorized-table",
  },
  {
    projectionId: "finance",
    host: "finance.spineworkspace.com",
    viewId: "banking",
    viewKind: "dashboard",
    viewEntity: "bank_account",
    entityKinds: ["bank_account"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/finance/views/banking-view.tsx",
      sourceExport: "FinanceBankingView",
    },
    decision: "Adapt",
    rationale:
      "The donor banking view at a21b905 is an auto-generated template carrying generic mock vocabulary, not banking domain fields. Bound per the canonical contract — the adapter renders authorized bank_account records with canonical field vocabulary (institution, type, masked number, balance, as-of); no liquidity, runway, or cash-position verdict is inferred and balances are never summed into a fabricated total.",
    receivingAdapter: "finance.banking",
    readQuery: "projection.finance.banking",
    governedCommands: ["finance.banking.propose-update"],
    capabilityIds: ["finance.banking.read", "finance.banking.update.propose"],
    canvasBlockIds: ["finance.banking.records", "finance.banking.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "finance.banking.authorized-dashboard",
  },
  {
    projectionId: "finance",
    host: "finance.spineworkspace.com",
    viewId: "tax",
    viewKind: "table",
    viewEntity: "tax_record",
    entityKinds: ["tax_record"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/finance/views/tax-view.tsx",
      sourceExport: "FinanceTaxView",
    },
    decision: "Adapt",
    rationale:
      "The donor tax view at a21b905 is an auto-generated template carrying generic mock vocabulary, not tax domain fields. Bound per the canonical contract — the adapter renders authorized tax_record records with canonical field vocabulary (jurisdiction, type, period, amount, due, filed, status); status renders as authorized, never re-derived from due date, and no exposure or filing-risk verdict is inferred.",
    receivingAdapter: "finance.tax",
    readQuery: "projection.finance.tax",
    governedCommands: ["finance.tax.propose-update"],
    capabilityIds: ["finance.tax.read", "finance.tax.update.propose"],
    canvasBlockIds: ["finance.tax.records", "finance.tax.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "finance.tax.authorized-table",
  },
  {
    projectionId: "finance",
    host: "finance.spineworkspace.com",
    viewId: "compliance",
    viewKind: "table",
    viewEntity: "compliance_record",
    entityKinds: ["compliance_record"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/finance/views/compliance-view.tsx",
      sourceExport: "FinanceComplianceView",
    },
    decision: "Adapt",
    rationale:
      "The donor compliance view at a21b905 is an auto-generated template carrying generic mock vocabulary, not compliance domain fields. Bound per the canonical contract — the adapter renders authorized compliance_record records with canonical field vocabulary (framework, control, status, owner, reviewed, due, evidence); status renders as authorized, never re-derived from review recency, and no audit-readiness verdict is inferred.",
    receivingAdapter: "finance.compliance",
    readQuery: "projection.finance.compliance",
    governedCommands: ["finance.compliance.propose-update"],
    capabilityIds: ["finance.compliance.read", "finance.compliance.update.propose"],
    canvasBlockIds: ["finance.compliance.records", "finance.compliance.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "finance.compliance.authorized-table",
  },
] as const;

/**
 * Finance closure — remaining-view disposition audit.
 *
 * Every canonical Finance view carries a binding OR a disposition,
 * same law as Account Success and Marketing.
 */
export type FinanceDisposition = AccountSuccessDisposition;
export type FinanceDispositionRecord = AccountSuccessDispositionRecord ;

export const FINANCE_VIEW_DISPOSITIONS: readonly FinanceDispositionRecord[] = [
  {
    viewId: "subscriptions",
    disposition: "platform-link",
    rationale:
      "IW Work module uses domain-views/finance/subscriptions-view; donor binding deferred until subscription entity read contract is in the donor catalog.",
  },
  {
    viewId: "budget",
    disposition: "defer",
    rationale:
      "Donor-catalog-appended id, not a canonical manifest view: 'budget' (table/'Budget') duplicates the canonical budgets surface (table/budget), which is bound to finance.budgets. Binding this alias would create a parallel registry entry for the same domain surface, so it defers to the canonical view and fails closed rather than rendering a duplicate.",
  },
  {
    viewId: "accounts-receivable",
    disposition: "defer",
    rationale:
      "Proposed candidate view in workbook catalog (PV-FINANCE-004); deferred until a canonical AR projection and verified donor source are declared.",
  },
];

/**
 * Finance manifest capability surfaces: skills, agents, workflows,
 * contextAssembly, and aiModels resolve through the governed capability
 * layer by construction — recorded so the audit accounts for every
 * manifest surface without pretending they are view bindings.
 */
export const FINANCE_CAPABILITY_DISPOSITIONS: readonly FinanceDispositionRecord[] = [
  "revenue-analysis",
  "forecast-model",
  "finance-twin",
  "month-close",
  "invoice-overdue",
  "domain-context",
  "domain-assistant",
].map((id) => ({
  viewId: id,
  disposition: "platform-link" as const,
  rationale:
    "Manifest capability surface (skills/agents/workflows/contextAssembly/aiModels) — resolves through the governed Twin/capability layer, not a projection-rendered donor view.",
}));

export const PRODUCT_ENGINEERING_DONOR_RUNTIME_BINDINGS: readonly DonorRuntimeBinding[] = [
  {
    projectionId: "productengineering",
    host: "productengineering.spineworkspace.com",
    viewId: "dashboard",
    viewKind: "dashboard",
    viewEntity: "engineering_metric",
    entityKinds: ["engineering_metric"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/product-engineering/dashboard.tsx",
      sourceExport: "ProductDashboard",
    },
    decision: "Adapt",
    rationale:
      "Adapt the donor engineering dashboard into a verbatim metric board over authorized engineering_metric records — velocity, cycle time, and deployment frequency render only when authorized; the donor's derived summary aggregations are not reproduced and no delivery-health verdict is inferred.",
    receivingAdapter: "productengineering.dashboard",
    readQuery: "projection.productengineering.dashboard",
    governedCommands: ["productengineering.metric.update.propose"],
    capabilityIds: [
      "productengineering.dashboard.read",
      "productengineering.metric.update.propose",
    ],
    canvasBlockIds: [
      "productengineering.dashboard.metrics",
      "productengineering.dashboard.continuity",
    ],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "productengineering.dashboard.authorized-dashboard",
  },
  {
    projectionId: "productengineering",
    host: "productengineering.spineworkspace.com",
    viewId: "roadmap",
    viewKind: "board",
    viewEntity: "feature",
    entityKinds: ["feature"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/product-engineering/product-views.tsx",
      sourceExport: "ProductRoadmapView",
    },
    decision: "Adapt",
    rationale:
      "Adapt the donor roadmap board into authorized-status columns over feature records — planned/in_progress/shipped/deferred render only as authorized values; quarter, theme, owner, priority, and effort render verbatim and records without status land in an explicit unspecified column rather than being assigned one.",
    receivingAdapter: "productengineering.roadmap",
    readQuery: "projection.productengineering.roadmap",
    governedCommands: ["productengineering.roadmap.update.propose"],
    capabilityIds: ["productengineering.roadmap.read", "productengineering.roadmap.update.propose"],
    canvasBlockIds: ["productengineering.roadmap.board", "productengineering.roadmap.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "productengineering.roadmap.authorized-board",
  },
  {
    projectionId: "productengineering",
    host: "productengineering.spineworkspace.com",
    viewId: "features",
    viewKind: "table",
    viewEntity: "feature",
    entityKinds: ["feature"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/product-engineering/product-views.tsx",
      sourceExport: "ProductFeaturesView",
    },
    decision: "Adapt",
    rationale:
      "Adapt the donor features table into a verbatim feature ledger — status, progress, owner, and team are independent authorized fields; progress renders only when authorized and is never derived from status, and no delivery-confidence verdict is inferred.",
    receivingAdapter: "productengineering.features",
    readQuery: "projection.productengineering.features",
    governedCommands: ["productengineering.feature.update.propose"],
    capabilityIds: [
      "productengineering.features.read",
      "productengineering.feature.update.propose",
    ],
    canvasBlockIds: ["productengineering.features.table", "productengineering.features.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "productengineering.features.authorized-table",
  },
  {
    projectionId: "productengineering",
    host: "productengineering.spineworkspace.com",
    viewId: "sprints",
    viewKind: "board",
    viewEntity: "sprint",
    entityKinds: ["sprint"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/product-engineering/product-views.tsx",
      sourceExport: "ProductSprintsView",
    },
    decision: "Adapt",
    rationale:
      "Adapt the donor sprint board into authorized-status columns — committed and completed points render as independent authorized fields; completion rate and velocity are never recomputed from them, the donor's averaged velocity trend is not reproduced, and no sprint-health verdict is inferred.",
    receivingAdapter: "productengineering.sprints",
    readQuery: "projection.productengineering.sprints",
    governedCommands: ["productengineering.sprint.update.propose"],
    capabilityIds: ["productengineering.sprints.read", "productengineering.sprint.update.propose"],
    canvasBlockIds: ["productengineering.sprints.board", "productengineering.sprints.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "productengineering.sprints.authorized-board",
  },
  {
    projectionId: "productengineering",
    host: "productengineering.spineworkspace.com",
    viewId: "deployments",
    viewKind: "table",
    viewEntity: "deployment",
    entityKinds: ["deployment"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/product-engineering/releases-view.tsx",
      sourceExport: "ReleasesView",
    },
    decision: "Adapt",
    rationale:
      "The nearest real donor for the deployment surface is the releases changelog at a21b905 (deployed/in-testing/planned statuses over versioned release records). Adapted into a verbatim deployment ledger — version, environment, status, and deployed-at render independently; status is never re-derived from timestamps and no release-frequency verdict is inferred.",
    receivingAdapter: "productengineering.deployments",
    readQuery: "projection.productengineering.deployments",
    governedCommands: ["productengineering.deployment.update.propose"],
    capabilityIds: [
      "productengineering.deployments.read",
      "productengineering.deployment.update.propose",
    ],
    canvasBlockIds: [
      "productengineering.deployments.table",
      "productengineering.deployments.continuity",
    ],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "productengineering.deployments.authorized-table",
  },
  {
    projectionId: "productengineering",
    host: "productengineering.spineworkspace.com",
    viewId: "code-reviews",
    viewKind: "board",
    viewEntity: "code_review",
    entityKinds: ["code_review"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/product-engineering/views/code-reviews-view.tsx",
      sourceExport: "ProductEngineeringCodeReviewsView",
    },
    decision: "Adapt",
    rationale:
      "The donor code-reviews view at a21b905 is an auto-generated template carrying generic mock vocabulary, not review domain fields. Bound per the canonical contract — the adapter renders authorized code_review records with canonical field vocabulary (author, reviewer, branch, status, timestamps) grouped by authorized status; review latency and queue health are never inferred from dates or counts.",
    receivingAdapter: "productengineering.code-reviews",
    readQuery: "projection.productengineering.code-reviews",
    governedCommands: ["productengineering.review.update.propose"],
    capabilityIds: ["productengineering.reviews.read", "productengineering.review.update.propose"],
    canvasBlockIds: ["productengineering.reviews.board", "productengineering.reviews.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "productengineering.code-reviews.authorized-board",
  },
] as const;

/**
 * Product Engineering closure — remaining-view disposition audit.
 *
 * Every canonical Product Engineering view carries a binding OR a
 * disposition, same law as Account Success, Marketing, and Finance.
 */
export type ProductEngineeringDisposition = AccountSuccessDisposition;
export type ProductEngineeringDispositionRecord = AccountSuccessDispositionRecord ;

export const PRODUCT_ENGINEERING_VIEW_DISPOSITIONS: readonly ProductEngineeringDispositionRecord[] =
  [
    {
      viewId: "releases",
      disposition: "defer",
      rationale:
        "Donor-catalog-appended id, not a canonical manifest view: 'releases' (table/'Release') overlaps the canonical deployments surface (table/deployment), which is bound to productengineering.deployments with the real releases-view donor. Deferred rather than double-binding the same release/deploy domain surface under a second id.",
    },
    {
      viewId: "adoption",
      disposition: "defer",
      rationale:
        "Donor-catalog-appended id, not a canonical manifest view: no canonical adoption contract exists in the Product Engineering manifest and no real adoption donor exists at a21b905 (only the auto-generated template). Deferred until a canonical adoption contract or donor evidence exists; the view fails closed rather than rendering fabricated usage metrics.",
    },
    {
      viewId: "feedback",
      disposition: "defer",
      rationale:
        "Donor-catalog-appended id, not a canonical manifest view: 'feedback' (table/'Feedback') has a donor export in product-views.tsx, but the canonical manifest declares no feedback surface for this projection. Deferred until the canonical manifest declares the surface — donor vocabulary alone does not create product surface identity.",
    },
    {
      viewId: "technical-debt",
      disposition: "defer",
      rationale:
        "Proposed candidate view in workbook catalog (PV-ENGINEERING-003); deferred until a canonical technical debt projection and verified donor source are declared.",
    },
  ];

/**
 * Product Engineering manifest capability surfaces: skills, agents,
 * workflows, contextAssembly, and aiModels resolve through the governed
 * capability layer by construction — recorded so the audit accounts for
 * every manifest surface without pretending they are view bindings.
 */
export const PRODUCT_ENGINEERING_CAPABILITY_DISPOSITIONS: readonly ProductEngineeringDispositionRecord[] =
  [
    "roadmap-analysis",
    "product-twin",
    "release-checklist",
    "domain-context",
    "domain-assistant",
  ].map((id) => ({
    viewId: id,
    disposition: "platform-link" as const,
    rationale:
      "Manifest capability surface (skills/agents/workflows/contextAssembly/aiModels) — resolves through the governed Twin/capability layer, not a projection-rendered donor view.",
  }));

export const REVOPS_DONOR_RUNTIME_BINDINGS: readonly DonorRuntimeBinding[] = [
  {
    projectionId: "revops",
    host: "revops.spineworkspace.com",
    viewId: "dashboard",
    viewKind: "dashboard",
    viewEntity: "deal",
    entityKinds: ["deal"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/revops/dashboard.tsx",
      sourceExport: "RevOpsDashboard",
    },
    decision: "Adapt",
    rationale:
      "Adapt the donor RevOps dashboard into a verbatim deal table over authorized deal records — account, stage, amount, probability, owner, and close date render independently; the donor's derived quota-attainment and pipeline-total math is not reproduced and no pipeline verdict is inferred.",
    receivingAdapter: "revops.dashboard",
    readQuery: "projection.revops.dashboard",
    governedCommands: ["revops.deal.update.propose"],
    capabilityIds: ["revops.dashboard.read", "revops.deal.update.propose"],
    canvasBlockIds: ["revops.dashboard.deals", "revops.dashboard.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "revops.dashboard.authorized-dashboard",
  },
  {
    projectionId: "revops",
    host: "revops.spineworkspace.com",
    viewId: "pipeline",
    viewKind: "table",
    viewEntity: "deal",
    entityKinds: ["deal"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/revops/revops-views.tsx",
      sourceExport: "PipelineView",
    },
    decision: "Adapt",
    rationale:
      "Adapt the donor pipeline view into authorized-stage columns over deal records — account, amount, probability, owner, and close date render verbatim; weighted value is never computed as amount × probability and stage totals are never fabricated from partial records.",
    receivingAdapter: "revops.pipeline",
    readQuery: "projection.revops.pipeline",
    governedCommands: ["revops.deal.stage.propose"],
    capabilityIds: ["revops.pipeline.read", "revops.deal.stage.propose"],
    canvasBlockIds: ["revops.pipeline.board", "revops.pipeline.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "revops.pipeline.authorized-board",
  },
  {
    projectionId: "revops",
    host: "revops.spineworkspace.com",
    viewId: "forecast",
    viewKind: "dashboard",
    viewEntity: "forecast",
    entityKinds: ["forecast"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/revops/revops-views.tsx",
      sourceExport: "ForecastView",
    },
    decision: "Adapt",
    rationale:
      "Adapt the donor forecast view into a verbatim forecast ledger — period, closed, commit, best case, forecast, and quota are independent authorized fields. The donor derives commit and best case from closed×multiplier math; this adapter never does, and attainment percentages are never recomputed from partial records.",
    receivingAdapter: "revops.forecast",
    readQuery: "projection.revops.forecast",
    governedCommands: ["revops.forecast.update.propose"],
    capabilityIds: ["revops.forecast.read", "revops.forecast.update.propose"],
    canvasBlockIds: ["revops.forecast.table", "revops.forecast.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "revops.forecast.authorized-dashboard",
  },
  {
    projectionId: "revops",
    host: "revops.spineworkspace.com",
    viewId: "quota",
    viewKind: "table",
    viewEntity: "quota",
    entityKinds: ["quota"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/revops/revops-views.tsx",
      sourceExport: "QuotaView",
    },
    decision: "Adapt",
    rationale:
      "Adapt the donor quota leaderboard into a verbatim quota table — rep, period, quota, revenue, attainment, and deal count render as independent authorized fields; attainment is never recomputed as revenue ÷ quota and no coverage verdict is inferred.",
    receivingAdapter: "revops.quota",
    readQuery: "projection.revops.quota",
    governedCommands: ["revops.quota.update.propose"],
    capabilityIds: ["revops.quota.read", "revops.quota.update.propose"],
    canvasBlockIds: ["revops.quota.table", "revops.quota.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "revops.quota.authorized-table",
  },
  {
    projectionId: "revops",
    host: "revops.spineworkspace.com",
    viewId: "health",
    viewKind: "dashboard",
    viewEntity: "deal",
    entityKinds: ["deal"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/revops/dashboard.tsx",
      sourceExport: "RevOpsDashboard",
    },
    decision: "Adapt",
    rationale:
      "No dedicated deal-health donor exists at a21b905 — the nearest real donor is the RevOps dashboard over deal records (revops-data.ts carries the healthScore field). Adapted into a verbatim deal-health ledger: health score and risk render only when authorized, never computed from stage, age, or activity, and no at-risk verdict is inferred.",
    receivingAdapter: "revops.health",
    readQuery: "projection.revops.health",
    governedCommands: ["revops.deal.update.propose"],
    capabilityIds: ["revops.health.read", "revops.deal.update.propose"],
    canvasBlockIds: ["revops.health.deals", "revops.health.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "revops.health.authorized-dashboard",
  },
  {
    projectionId: "revops",
    host: "revops.spineworkspace.com",
    viewId: "territories",
    viewKind: "table",
    viewEntity: "territory",
    entityKinds: ["territory"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/revops/views/territories-view.tsx",
      sourceExport: "RevopsTerritoriesView",
    },
    decision: "Adapt",
    rationale:
      "The donor territories view at a21b905 is an auto-generated template carrying generic mock vocabulary, not territory domain fields. Bound per the canonical contract — the adapter renders authorized territory records with canonical field vocabulary (owner, region, accounts, quota); coverage balance and territory performance are never inferred from counts.",
    receivingAdapter: "revops.territories",
    readQuery: "projection.revops.territories",
    governedCommands: ["revops.territory.update.propose"],
    capabilityIds: ["revops.territories.read", "revops.territory.update.propose"],
    canvasBlockIds: ["revops.territories.table", "revops.territories.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "revops.territories.authorized-table",
  },
  {
    projectionId: "revops",
    host: "revops.spineworkspace.com",
    viewId: "analytics",
    viewKind: "dashboard",
    viewEntity: "revops_metric",
    entityKinds: ["revops_metric"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/revops/revops-views.tsx",
      sourceExport: "MetricsView",
    },
    decision: "Adapt",
    rationale:
      "Adapt the donor metrics board into verbatim metric cards over authorized revops_metric records — label, value, and trend render independently; win rate, average deal size, and stage velocity are never computed from deal records and no efficiency verdict is inferred.",
    receivingAdapter: "revops.analytics",
    readQuery: "projection.revops.analytics",
    governedCommands: ["revops.metric.update.propose"],
    capabilityIds: ["revops.analytics.read", "revops.metric.update.propose"],
    canvasBlockIds: ["revops.analytics.metrics", "revops.analytics.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "revops.analytics.authorized-dashboard",
  },
] as const;

/**
 * RevOps closure — remaining-view disposition audit.
 *
 * Every canonical RevOps view carries a binding OR a disposition,
 * same law as the other closed projections.
 */
export type RevOpsDisposition = AccountSuccessDisposition;
export type RevOpsDispositionRecord = AccountSuccessDispositionRecord ;

export const REVOPS_VIEW_DISPOSITIONS: readonly RevOpsDispositionRecord[] = [
  {
    viewId: "handoff",
    disposition: "defer",
    rationale:
      "No donor source exists for a handoff surface in components/l1/revops at a21b905 — the donor inventory covers dashboard, pipeline, forecast, quota, cohort, team, metrics, decision-log, and pending-review only; handoffCompliancePct is a data field, not a view. Deferred until a canonical handoff contract or donor evidence exists; the view fails closed rather than rendering a fabricated handoff list.",
  },
  {
    viewId: "attribution",
    disposition: "defer",
    rationale:
      "Donor-catalog-appended id, not a canonical manifest view: 'attribution' (dashboard/'Attribution') was appended by the donor catalog but the canonical RevOps manifest declares no attribution surface. Deferred until the canonical manifest declares the view — catalog vocabulary alone does not create product surface identity.",
  },
  {
    viewId: "cross-team-handoffs",
    disposition: "defer",
    rationale:
      "Proposed candidate view in workbook catalog (PV-REVOPS-014); deferred until a canonical handoff projection and verified donor source are declared.",
  },
];

/**
 * RevOps manifest capability surfaces: skills, agents, workflows,
 * contextAssembly, and aiModels resolve through the governed capability
 * layer by construction — recorded so the audit accounts for every
 * manifest surface without pretending they are view bindings.
 */
export const REVOPS_CAPABILITY_DISPOSITIONS: readonly RevOpsDispositionRecord[] = [
  "forecast-analysis",
  "revops-twin",
  "forecast-review",
  "domain-context",
  "domain-assistant",
].map((id) => ({
  viewId: id,
  disposition: "platform-link" as const,
  rationale:
    "Manifest capability surface (skills/agents/workflows/contextAssembly/aiModels) — resolves through the governed Twin/capability layer, not a projection-rendered donor view.",
}));

export type SupportDispositionRecord = AccountSuccessDispositionRecord ;

export const SUPPORT_VIEW_DISPOSITIONS: readonly SupportDispositionRecord[] = [
  {
    viewId: "escalations",
    disposition: "platform-link",
    rationale:
      "IW Work module uses domain-views/service/escalations-view (filtered ticket queue); donor binding deferred until escalation entity read contract is in the donor catalog.",
  },
  {
    viewId: "csat",
    disposition: "defer",
    rationale:
      "Donor-catalog-appended id duplicating the bound canonical 'satisfaction' view (csat_metric) — binding it would create a parallel surface for the same domain, the anti-pattern the registry exists to prevent. Deferred; the canonical satisfaction binding covers the surface.",
  },
  {
    viewId: "sla",
    disposition: "defer",
    rationale:
      "Donor-catalog-appended id duplicating the bound canonical 'sla-tracker' view (sla_metric) — binding it would create a parallel surface for the same domain. Deferred; the canonical sla-tracker binding covers the surface.",
  },
  {
    viewId: "sessions",
    disposition: "defer",
    rationale:
      "Donor-catalog-appended id, not a canonical manifest view: 'sessions' (feed/'Support Session') was appended by the donor catalog but the canonical Support manifest declares no sessions surface. Deferred until the canonical manifest declares the view — catalog vocabulary alone does not create product surface identity.",
  },
  {
    viewId: "case-management",
    disposition: "defer",
    rationale:
      "Proposed candidate view in workbook catalog (PV-SUPPORT-003); deferred until a canonical case management projection and verified donor source are declared.",
  },
];

/**
 * Support manifest capability surfaces: skills, agents, workflows,
 * contextAssembly, and aiModels resolve through the governed capability
 * layer by construction — recorded so the audit accounts for every
 * manifest surface without pretending they are view bindings.
 */
export const SUPPORT_CAPABILITY_DISPOSITIONS: readonly SupportDispositionRecord[] = [
  "ticket-summary",
  "resolution-suggest",
  "support-twin",
  "sla-breach",
  "ticket-routing",
  "domain-context",
  "domain-assistant",
].map((id) => ({
  viewId: id,
  disposition: "platform-link" as const,
  rationale:
    "Manifest capability surface (skills/agents/workflows/contextAssembly/aiModels) — resolves through the governed Twin/capability layer, not a projection-rendered donor view.",
}));

/**
 * The 'service' projection (Services lens / service.spineworkspace.com) is
 * distinct from 'support'. Views here stay deferred until service.* donor
 * bindings are wired; support.* remains the ticket/SLA-heavy surface.
 */
export type ServiceDispositionRecord = AccountSuccessDispositionRecord ;

export const SERVICE_VIEW_DISPOSITIONS: readonly ServiceDispositionRecord[] = [
  "dashboard",
  "tickets",
  "customers",
  "knowledge",
  "csat",
  "sla",
  "escalations",
  "agents",
].map((viewId) => ({
  viewId,
  disposition: "defer" as const,
  rationale:
    "Service projection views deferred until service.* donor bindings ship; support.* covers the support lens separately.",
}));

export const SERVICE_CAPABILITY_DISPOSITIONS: readonly ServiceDispositionRecord[] = [
  "ticket-triage",
  "service-twin",
  "escalation-workflow",
].map((id) => ({
  viewId: id,
  disposition: "platform-link" as const,
  rationale:
    "Manifest capability surface (skills/agents/workflows) on the legacy service projection — resolves through the governed Twin/capability layer, not a projection-rendered donor view.",
}));

export const CONTENT_DONOR_RUNTIME_BINDINGS: readonly DonorRuntimeBinding[] = [
  {
    projectionId: "content",
    host: "content.spineworkspace.com",
    viewId: "dashboard",
    viewKind: "dashboard",
    viewEntity: "content_metric",
    entityKinds: ["content_metric"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/marketing/views/dashboard-view.tsx",
      sourceExport: "MarketingDashboardView",
    },
    decision: "Adapt",
    rationale:
      "Adapt the canonical content dashboard contract over Spine content_metric records — the only donor surface at the cited path is an auto-generated template (mock 'Alpha Project X' data, no real content vocabulary), so the binding is canonical-contract-driven with the template status documented; name, value, unit, period, and trend render verbatim and no engagement rate or content-health verdict is derived.",
    receivingAdapter: "content.dashboard",
    readQuery: "projection.content.dashboard",
    governedCommands: ["content.metric.propose-update"],
    capabilityIds: ["content.dashboard.read", "content.metric.update.propose"],
    canvasBlockIds: ["content.dashboard.records", "content.dashboard.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "content.dashboard.authorized-dashboard",
  },
  {
    projectionId: "content",
    host: "content.spineworkspace.com",
    viewId: "articles",
    viewKind: "table",
    viewEntity: "article",
    entityKinds: ["article"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/marketing/views/content-view.tsx",
      sourceExport: "ContentLibraryView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor content library into an authorized article table over Spine article records; type, status, platform, publish date, views, shares, and engagement render verbatim as independent evidence — engagement is never recomputed as shares ÷ views and a missing status discloses rather than assuming draft.",
    receivingAdapter: "content.articles",
    readQuery: "projection.content.articles",
    governedCommands: ["content.article.propose-update"],
    capabilityIds: ["content.articles.read", "content.article.update.propose"],
    canvasBlockIds: ["content.articles.table", "content.articles.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "content.articles.authorized-table",
  },
] as const;

export type ContentDispositionRecord = AccountSuccessDispositionRecord ;

export const CONTENT_VIEW_DISPOSITIONS: readonly ContentDispositionRecord[] = [
  {
    viewId: "calendar",
    disposition: "defer",
    rationale:
      "No donor source exists for a content calendar surface in components/l1/marketing at a21b905 — 'scheduled' is an article status and published_at a field, not a content_event schedule view. Deferred until a canonical calendar contract or donor evidence exists; the view fails closed rather than fabricating a publishing schedule from article dates.",
  },
  {
    viewId: "analytics",
    disposition: "defer",
    rationale:
      "Donor-catalog-appended id, not a canonical manifest view: 'analytics' (dashboard/'Content Metric') was appended by the donor catalog but the canonical Content manifest declares no analytics surface. Deferred until the canonical manifest declares the view — catalog vocabulary alone does not create product surface identity.",
  },
  {
    viewId: "drafts",
    disposition: "defer",
    rationale:
      "Donor-catalog-appended id, not a canonical manifest view: 'drafts' (table/'Draft') was appended by the donor catalog but the canonical Content manifest declares no drafts surface — draft is an article status, not a separate surface. Deferred until the canonical manifest declares the view.",
  },
  {
    viewId: "assets",
    disposition: "defer",
    rationale:
      "Donor-catalog-appended id, not a canonical manifest view: 'assets' (table/'Media Asset') was appended by the donor catalog but the canonical Content manifest declares no media-asset surface. Deferred until the canonical manifest declares the view.",
  },
  {
    viewId: "distribution",
    disposition: "defer",
    rationale:
      "Donor-catalog-appended id, not a canonical manifest view: 'distribution' (table/'Channel') was appended by the donor catalog but the canonical Content manifest declares no distribution surface. Deferred until the canonical manifest declares the view.",
  },
  {
    viewId: "approvals",
    disposition: "defer",
    rationale:
      "Donor-catalog-appended id, not a canonical manifest view: 'approvals' (board/'Content Approval') was appended by the donor catalog but the canonical Content manifest declares no approvals surface. Deferred until the canonical manifest declares the view.",
  },
];

/**
 * Content manifest capability surfaces resolve through the governed
 * capability layer by construction — recorded so the audit accounts for
 * every manifest surface without pretending they are view bindings.
 */
export const CONTENT_CAPABILITY_DISPOSITIONS: readonly ContentDispositionRecord[] = [
  "content-analysis",
  "content-twin",
  "content-review",
].map((id) => ({
  viewId: id,
  disposition: "platform-link" as const,
  rationale:
    "Manifest capability surface (skills/agents/workflows/contextAssembly/aiModels) — resolves through the governed Twin/capability layer, not a projection-rendered donor view.",
}));

export const PERSONAL_DONOR_RUNTIME_BINDINGS: readonly DonorRuntimeBinding[] = [
  {
    projectionId: "personal",
    host: "personal.spineworkspace.com",
    viewId: "dashboard",
    viewKind: "dashboard",
    viewEntity: "personal_metric",
    entityKinds: ["personal_metric"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/personal/dashboard.tsx",
      sourceExport: "PersonalDashboard",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor personal dashboard into an authorized metric table over Spine personal_metric records; name, value, unit, period, and trend render verbatim as independent evidence — the donor's locally computed remaining-task counts and greeting states are never reproduced or derived from unrelated records.",
    receivingAdapter: "personal.dashboard",
    readQuery: "projection.personal.dashboard",
    governedCommands: ["personal.metric.propose-update"],
    capabilityIds: ["personal.dashboard.read", "personal.metric.update.propose"],
    canvasBlockIds: ["personal.dashboard.records", "personal.dashboard.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "personal.dashboard.authorized-dashboard",
  },
  {
    projectionId: "personal",
    host: "personal.spineworkspace.com",
    viewId: "tasks",
    viewKind: "board",
    viewEntity: "task",
    entityKinds: ["task"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/bizops/tasks-view.tsx",
      sourceExport: "TasksView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor task board into status-grouped columns over Spine task records; title, status, priority, assignee, and due date render verbatim as independent evidence — the donor's derived `overdue` flag (due_date < now) is never reproduced, and lateness or urgency is never inferred from dates.",
    receivingAdapter: "personal.tasks",
    readQuery: "projection.personal.tasks",
    governedCommands: ["personal.task.propose-update"],
    capabilityIds: ["personal.tasks.read", "personal.task.update.propose"],
    canvasBlockIds: ["personal.tasks.board", "personal.tasks.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "personal.tasks.authorized-board",
  },
] as const;

export type PersonalDispositionRecord = AccountSuccessDispositionRecord ;

export const PERSONAL_VIEW_DISPOSITIONS: readonly PersonalDispositionRecord[] = [
  {
    viewId: "notes",
    disposition: "defer",
    rationale:
      "No donor source exists for a notes surface in components/l1 at a21b905 — the personal donor covers dashboard, focus, knowledge, bookmarks, and hub views only, none carrying note-record vocabulary. Deferred until a canonical notes contract or donor evidence exists; the view fails closed rather than rendering a fabricated notes list.",
  },
  ...["calendar", "focus", "goals", "bookmarks", "journal"].map((viewId) => ({
    viewId,
    disposition: "defer" as const,
    rationale:
      "Donor-catalog-appended id, not a canonical manifest view — appended by the donor catalog but the canonical Personal manifest declares no such surface. Deferred until the canonical manifest declares the view; catalog vocabulary alone does not create product surface identity.",
  })),
];

/**
 * Personal manifest capability surfaces resolve through the governed
 * capability layer by construction — recorded so the audit accounts for
 * every manifest surface without pretending they are view bindings.
 */
export const PERSONAL_CAPABILITY_DISPOSITIONS: readonly PersonalDispositionRecord[] = [
  "task-management",
  "personal-twin",
  "daily-planning",
].map((id) => ({
  viewId: id,
  disposition: "platform-link" as const,
  rationale:
    "Manifest capability surface (skills/agents/workflows/contextAssembly/aiModels) — resolves through the governed Twin/capability layer, not a projection-rendered donor view.",
}));

export const HUMANRESOURCES_DONOR_RUNTIME_BINDINGS: readonly DonorRuntimeBinding[] = [
  {
    projectionId: "humanresources",
    host: "humanresources.spineworkspace.com",
    viewId: "dashboard",
    viewKind: "dashboard",
    viewEntity: "hr_metric",
    entityKinds: ["hr_metric"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/bizops/views/human-resources-view.tsx",
      sourceExport: "HumanResourcesView",
    },
    decision: "Adapt",
    rationale:
      "Adapt the donor HR view's team-composition vocabulary into an authorized metric table over Spine hr_metric records; name, value, unit, period, and trend render verbatim as independent evidence — no headcount, attrition, or engagement roll-up is fabricated from partial metrics.",
    receivingAdapter: "humanresources.dashboard",
    readQuery: "projection.humanresources.dashboard",
    governedCommands: ["hr.metric.propose-update"],
    capabilityIds: ["humanresources.dashboard.read", "hr.metric.update.propose"],
    canvasBlockIds: ["humanresources.dashboard.records", "humanresources.dashboard.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "humanresources.dashboard.authorized-dashboard",
  },
  {
    projectionId: "humanresources",
    host: "humanresources.spineworkspace.com",
    viewId: "employees",
    viewKind: "table",
    viewEntity: "employee",
    entityKinds: ["employee"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/bizops/views/human-resources-view.tsx",
      sourceExport: "HumanResourcesView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor HR team-composition vocabulary into an authorized employee table over Spine employee records; role, department, team, utilization, and status render verbatim as independent evidence — utilization is never turned into a capacity verdict and no headcount or attrition state is inferred.",
    receivingAdapter: "humanresources.employees",
    readQuery: "projection.humanresources.employees",
    governedCommands: ["hr.employee.propose-update"],
    capabilityIds: ["humanresources.employees.read", "hr.employee.update.propose"],
    canvasBlockIds: ["humanresources.employees.table", "humanresources.employees.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "humanresources.employees.authorized-table",
  },
  {
    projectionId: "humanresources",
    host: "humanresources.spineworkspace.com",
    viewId: "positions",
    viewKind: "board",
    viewEntity: "position",
    entityKinds: ["position"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/bizops/views/human-resources-view.tsx",
      sourceExport: "HumanResourcesView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor hiring-pipeline vocabulary into status-grouped columns over Spine position records; department, location, type, applicant count, and days open render verbatim as independent evidence — no hiring velocity, time-to-fill verdict, or pipeline health is derived from them.",
    receivingAdapter: "humanresources.positions",
    readQuery: "projection.humanresources.positions",
    governedCommands: ["hr.position.propose-update"],
    capabilityIds: ["humanresources.positions.read", "hr.position.update.propose"],
    canvasBlockIds: ["humanresources.positions.board", "humanresources.positions.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "humanresources.positions.authorized-board",
  },
] as const;

export type HumanResourcesDispositionRecord = AccountSuccessDispositionRecord ;

export const HUMANRESOURCES_VIEW_DISPOSITIONS: readonly HumanResourcesDispositionRecord[] = [
  "benefits",
  "onboarding",
  "performance",
  "payroll",
  "compliance",
  "employee-directory",
].map((viewId) => ({
  viewId,
  disposition: "defer" as const,
  rationale:
    "Donor-catalog-appended id, not a canonical manifest view — appended by the donor catalog but the canonical Human Resources manifest declares no such surface. Deferred until the canonical manifest declares the view; catalog vocabulary alone does not create product surface identity.",
}));

/**
 * Human Resources manifest capability surfaces resolve through the governed
 * capability layer by construction — recorded so the audit accounts for
 * every manifest surface without pretending they are view bindings.
 */
export const HUMANRESOURCES_CAPABILITY_DISPOSITIONS: readonly HumanResourcesDispositionRecord[] = [
  "employee-onboarding",
  "hr-twin",
  "hiring-workflow",
].map((id) => ({
  viewId: id,
  disposition: "platform-link" as const,
  rationale:
    "Manifest capability surface (skills/agents/workflows/contextAssembly/aiModels) — resolves through the governed Twin/capability layer, not a projection-rendered donor view.",
}));

export const LEGAL_DONOR_RUNTIME_BINDINGS: readonly DonorRuntimeBinding[] = [
  {
    projectionId: "legal",
    host: "legal.spineworkspace.com",
    viewId: "dashboard",
    viewKind: "dashboard",
    viewEntity: "contract",
    entityKinds: ["contract"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/bizops/views/legal-compliance-view.tsx",
      sourceExport: "LegalComplianceView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor legal-compliance contract vocabulary into an authorized contract dashboard over Spine contract records; counterparty, type, value, status, and end date render verbatim — the donor's 'Expiring Soon' date-arithmetic bucket is never reproduced.",
    receivingAdapter: "legal.dashboard",
    readQuery: "projection.legal.dashboard",
    governedCommands: ["legal.contract.propose-update"],
    capabilityIds: ["legal.dashboard.read", "legal.contract.update.propose"],
    canvasBlockIds: ["legal.dashboard.records", "legal.dashboard.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "legal.dashboard.authorized-dashboard",
  },
  {
    projectionId: "legal",
    host: "legal.spineworkspace.com",
    viewId: "contracts",
    viewKind: "table",
    viewEntity: "contract",
    entityKinds: ["contract"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/bizops/views/legal-compliance-view.tsx",
      sourceExport: "LegalComplianceView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor contract list into an authorized contract table over Spine contract records; counterparty, type, value, status, and start/end dates render verbatim — expiry urgency is never derived from dates and contract value never aggregates into exposure.",
    receivingAdapter: "legal.contracts",
    readQuery: "projection.legal.contracts",
    governedCommands: ["legal.contract.propose-update"],
    capabilityIds: ["legal.contracts.read", "legal.contract.update.propose"],
    canvasBlockIds: ["legal.contracts.table", "legal.contracts.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "legal.contracts.authorized-table",
  },
  {
    projectionId: "legal",
    host: "legal.spineworkspace.com",
    viewId: "compliance",
    viewKind: "table",
    viewEntity: "compliance",
    entityKinds: ["compliance"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/bizops/views/legal-compliance-view.tsx",
      sourceExport: "LegalComplianceView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor compliance-certificate vocabulary into an authorized compliance table over Spine compliance records; name/standard, issuing body, scope, expiry date, and status render verbatim — status is never re-derived from expiry dates and no compliance verdict is inferred.",
    receivingAdapter: "legal.compliance",
    readQuery: "projection.legal.compliance",
    governedCommands: ["legal.compliance.propose-update"],
    capabilityIds: ["legal.compliance.read", "legal.compliance.update.propose"],
    canvasBlockIds: ["legal.compliance.table", "legal.compliance.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "legal.compliance.authorized-table",
  },
  {
    projectionId: "legal",
    host: "legal.spineworkspace.com",
    viewId: "regulatory",
    viewKind: "table",
    viewEntity: "regulation",
    entityKinds: ["regulation"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/bizops/views/legal-compliance-view.tsx",
      sourceExport: "LegalComplianceView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor regulatory-requirement vocabulary into an authorized regulation table over Spine regulation records; name, jurisdiction, compliance deadline, and status render verbatim — deadline proximity is never turned into urgency and no regulatory posture is inferred.",
    receivingAdapter: "legal.regulatory",
    readQuery: "projection.legal.regulatory",
    governedCommands: ["legal.regulation.propose-update"],
    capabilityIds: ["legal.regulatory.read", "legal.regulation.update.propose"],
    canvasBlockIds: ["legal.regulatory.table", "legal.regulatory.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "legal.regulatory.authorized-table",
  },
] as const;

export type LegalDispositionRecord = AccountSuccessDispositionRecord ;

export const LEGAL_VIEW_DISPOSITIONS: readonly LegalDispositionRecord[] = [
  {
    viewId: "risk",
    disposition: "defer",
    rationale:
      "No donor source carries risk-record vocabulary in components/l1 at a21b905 — 'at_risk' appears only as a status string on contract/certificate/regulation records in legal-compliance-view, not as a standalone risk entity surface. Deferred until a canonical risk contract or donor evidence exists; the view fails closed rather than fabricating a risk register from status labels.",
  },
  {
    viewId: "contract-repository",
    disposition: "defer",
    rationale:
      "Proposed candidate view in workbook catalog (PV-LEGAL-003); deferred until a canonical contract repository projection and verified donor source are declared.",
  },
  ...["ip-portfolio", "disputes", "audits"].map((viewId) => ({
    viewId,
    disposition: "defer" as const,
    rationale:
      "Donor-catalog-appended id, not a canonical manifest view — appended by the donor catalog but the canonical Legal manifest declares no such surface. Deferred until the canonical manifest declares the view; catalog vocabulary alone does not create product surface identity.",
  })),
];

/**
 * Legal manifest capability surfaces resolve through the governed
 * capability layer by construction — recorded so the audit accounts for
 * every manifest surface without pretending they are view bindings.
 */
export const LEGAL_CAPABILITY_DISPOSITIONS: readonly LegalDispositionRecord[] = [
  "contract-analysis",
  "legal-twin",
  "compliance-check",
  "domain-context",
  "domain-assistant",
].map((id) => ({
  viewId: id,
  disposition: "platform-link" as const,
  rationale:
    "Manifest capability surface (skills/agents/workflows/contextAssembly/aiModels) — resolves through the governed Twin/capability layer, not a projection-rendered donor view.",
}));

export const PRODUCT_DONOR_RUNTIME_BINDINGS: readonly DonorRuntimeBinding[] = [
  {
    projectionId: "product",
    host: "product.spineworkspace.com",
    viewId: "dashboard",
    viewKind: "dashboard",
    viewEntity: "feature",
    entityKinds: ["feature"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/product-engineering/product-views.tsx",
      sourceExport: "ProductFeaturesView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor feature vocabulary into an authorized product dashboard over Spine feature records; status, progress, owner, and team render verbatim — the donor's progress-threshold color tiers are never reproduced and no delivery-confidence verdict is inferred.",
    receivingAdapter: "product.dashboard",
    readQuery: "projection.product.dashboard",
    governedCommands: ["product.feature.propose-update"],
    capabilityIds: ["product.dashboard.read", "product.feature.update.propose"],
    canvasBlockIds: ["product.dashboard.records", "product.dashboard.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "product.dashboard.authorized-dashboard",
  },
  {
    projectionId: "product",
    host: "product.spineworkspace.com",
    viewId: "roadmap",
    viewKind: "board",
    viewEntity: "feature",
    entityKinds: ["feature"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/product-engineering/product-views.tsx",
      sourceExport: "ProductRoadmapView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor roadmap vocabulary into an authorized feature-status board over Spine feature records; quarter, theme, owner, priority, and effort render verbatim and statuses group records without inventing stages or predicting delivery.",
    receivingAdapter: "product.roadmap",
    readQuery: "projection.product.roadmap",
    governedCommands: ["product.feature.propose-update"],
    capabilityIds: ["product.roadmap.read", "product.feature.update.propose"],
    canvasBlockIds: ["product.roadmap.board", "product.roadmap.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "product.roadmap.authorized-board",
  },
  {
    projectionId: "product",
    host: "product.spineworkspace.com",
    viewId: "features",
    viewKind: "table",
    viewEntity: "feature",
    entityKinds: ["feature"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/product-engineering/product-views.tsx",
      sourceExport: "ProductFeaturesView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor feature vocabulary into an authorized feature table over Spine feature records; status, progress, owner, and team render verbatim — progress is never derived from status and never becomes a health tier.",
    receivingAdapter: "product.features",
    readQuery: "projection.product.features",
    governedCommands: ["product.feature.propose-update"],
    capabilityIds: ["product.features.read", "product.feature.update.propose"],
    canvasBlockIds: ["product.features.table", "product.features.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "product.features.authorized-table",
  },
  {
    projectionId: "product",
    host: "product.spineworkspace.com",
    viewId: "releases",
    viewKind: "table",
    viewEntity: "release",
    entityKinds: ["release"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/product-engineering/product-views.tsx",
      sourceExport: "ProductReleasesView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor release-train vocabulary into an authorized release table over Spine release records; version, status, release date, feature count, and fixes render verbatim — release readiness or rollout health is never derived from counts or dates.",
    receivingAdapter: "product.releases",
    readQuery: "projection.product.releases",
    governedCommands: ["product.release.propose-update"],
    capabilityIds: ["product.releases.read", "product.release.update.propose"],
    canvasBlockIds: ["product.releases.table", "product.releases.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "product.releases.authorized-table",
  },
  {
    projectionId: "product",
    host: "product.spineworkspace.com",
    viewId: "feedback",
    viewKind: "table",
    viewEntity: "feedback",
    entityKinds: ["feedback"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/product-engineering/product-views.tsx",
      sourceExport: "ProductFeedbackView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor feedback vocabulary into an authorized feedback table over Spine feedback records; title, category, type, author, and rating render verbatim — sentiment, demand severity, or prioritization are never inferred from rating or category.",
    receivingAdapter: "product.feedback",
    readQuery: "projection.product.feedback",
    governedCommands: ["product.feedback.propose-update"],
    capabilityIds: ["product.feedback.read", "product.feedback.update.propose"],
    canvasBlockIds: ["product.feedback.table", "product.feedback.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "product.feedback.authorized-table",
  },
] as const;

export type ProductDispositionRecord = AccountSuccessDispositionRecord ;

export const PRODUCT_VIEW_DISPOSITIONS: readonly ProductDispositionRecord[] = [
  {
    viewId: "adoption",
    disposition: "defer",
    rationale:
      "No donor source carries adoption-record vocabulary in components/l1 at a21b905 — the product-engineering donor pool exposes features, roadmap, releases, and feedback but no adoption surface, and no adoption-view file exists. Deferred until a canonical adoption contract or donor evidence exists; the view fails closed rather than fabricating adoption metrics from feature progress.",
  },
];

/**
 * Product manifest capability surfaces resolve through the governed
 * capability layer by construction — recorded so the audit accounts for
 * every manifest surface without pretending they are view bindings.
 */
export const PRODUCT_CAPABILITY_DISPOSITIONS: readonly ProductDispositionRecord[] = [
  "roadmap-analysis",
  "product-twin",
  "release-checklist",
  "domain-context",
  "domain-assistant",
].map((id) => ({
  viewId: id,
  disposition: "platform-link" as const,
  rationale:
    "Manifest capability surface (skills/agents/workflows/contextAssembly/aiModels) — resolves through the governed Twin/capability layer, not a projection-rendered donor view.",
}));

export const OPERATIONS_DONOR_RUNTIME_BINDINGS: readonly DonorRuntimeBinding[] = [
  {
    projectionId: "operations",
    host: "operations.spineworkspace.com",
    viewId: "dashboard",
    viewKind: "dashboard",
    viewEntity: "project",
    entityKinds: ["project"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/bizops/views/operations-center-view.tsx",
      sourceExport: "OperationsCenterView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor operations-center project vocabulary into an authorized operations dashboard over Spine project records; status, progress, owner, and dates render verbatim — the donor's active-project count and averaged utilization are never reproduced.",
    receivingAdapter: "operations.dashboard",
    readQuery: "projection.operations.dashboard",
    governedCommands: ["operations.project.propose-update"],
    capabilityIds: ["operations.dashboard.read", "operations.project.update.propose"],
    canvasBlockIds: ["operations.dashboard.records", "operations.dashboard.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "operations.dashboard.authorized-dashboard",
  },
  {
    projectionId: "operations",
    host: "operations.spineworkspace.com",
    viewId: "projects",
    viewKind: "table",
    viewEntity: "project",
    entityKinds: ["project"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/bizops/views/operations-center-view.tsx",
      sourceExport: "OperationsCenterView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor project vocabulary into an authorized project table over Spine project records; status, progress, owner, and due date render verbatim — no active/on-track/late classification is derived from status or dates.",
    receivingAdapter: "operations.projects",
    readQuery: "projection.operations.projects",
    governedCommands: ["operations.project.propose-update"],
    capabilityIds: ["operations.projects.read", "operations.project.update.propose"],
    canvasBlockIds: ["operations.projects.table", "operations.projects.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "operations.projects.authorized-table",
  },
  {
    projectionId: "operations",
    host: "operations.spineworkspace.com",
    viewId: "sla",
    viewKind: "table",
    viewEntity: "sla",
    entityKinds: ["sla"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/service/sla-dashboard-view.tsx",
      sourceExport: "ServiceSLADashboardView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor SLA-metric vocabulary into an authorized SLA table over Spine sla records; name, target, actual, and status render verbatim — breach is never re-derived by comparing target against actual; only the authorized status renders.",
    receivingAdapter: "operations.sla",
    readQuery: "projection.operations.sla",
    governedCommands: ["operations.sla.propose-update"],
    capabilityIds: ["operations.sla.read", "operations.sla.update.propose"],
    canvasBlockIds: ["operations.sla.table", "operations.sla.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "operations.sla.authorized-table",
  },
  {
    projectionId: "operations",
    host: "operations.spineworkspace.com",
    viewId: "resources",
    viewKind: "table",
    viewEntity: "resource",
    entityKinds: ["resource"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/bizops/views/operations-center-view.tsx",
      sourceExport: "OperationsCenterView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor resource-allocation vocabulary into an authorized resource table over Spine resource records; department/role, allocation, and utilization render verbatim — the donor's allocation color tiers and averaged utilization are never reproduced.",
    receivingAdapter: "operations.resources",
    readQuery: "projection.operations.resources",
    governedCommands: ["operations.resource.propose-update"],
    capabilityIds: ["operations.resources.read", "operations.resource.update.propose"],
    canvasBlockIds: ["operations.resources.table", "operations.resources.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "operations.resources.authorized-table",
  },
  {
    projectionId: "operations",
    host: "operations.spineworkspace.com",
    viewId: "schedule",
    viewKind: "calendar",
    viewEntity: "schedule",
    entityKinds: ["schedule"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/bizops/calendar-view.tsx",
      sourceExport: "CalendarView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor calendar-event vocabulary into an authorized schedule table over Spine schedule records; title, type, date, time, location, and account render verbatim — dates are formatted for display but never bucketed into upcoming/overdue or used to infer urgency.",
    receivingAdapter: "operations.schedule",
    readQuery: "projection.operations.schedule",
    governedCommands: ["operations.schedule.propose-update"],
    capabilityIds: ["operations.schedule.read", "operations.schedule.update.propose"],
    canvasBlockIds: ["operations.schedule.table", "operations.schedule.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "operations.schedule.authorized-table",
  },
] as const;

export type OperationsDispositionRecord = AccountSuccessDispositionRecord ;

export const OPERATIONS_VIEW_DISPOSITIONS: readonly OperationsDispositionRecord[] = [
  {
    viewId: "utilization",
    disposition: "defer",
    rationale:
      "No donor source carries utilization-record vocabulary in components/l1 at a21b905 — utilization appears only as a field on resource_allocation records and as a derived average in OperationsCenterView, not as a standalone utilization entity surface. Deferred until a canonical utilization contract or donor evidence exists; the view fails closed rather than promoting a resource field into a fabricated record type.",
  },
  {
    viewId: "exceptions",
    disposition: "defer",
    rationale:
      "No donor source carries exception-record vocabulary in components/l1 at a21b905 — no exception entity surface exists in the service or bizops donor pools. Deferred until a canonical exception contract or donor evidence exists; the view fails closed rather than fabricating an exception register.",
  },
  {
    viewId: "velocity",
    disposition: "defer",
    rationale:
      "No donor source carries velocity-record vocabulary in components/l1 at a21b905 — no velocity entity surface exists in the service or bizops donor pools. Deferred until a canonical velocity contract or donor evidence exists; the view fails closed rather than deriving throughput from project dates.",
  },
  {
    viewId: "initiatives",
    disposition: "defer",
    rationale:
      "Donor-catalog-appended id, not a canonical manifest view — appended by the businessops donor catalog but the canonical Operations manifest declares no such surface (initiative vocabulary lives in the donor but the view identity is not canonical here). Deferred until the canonical manifest declares the view.",
  },
  {
    viewId: "work",
    disposition: "preserve",
    rationale:
      "Canonical governed Work surface — renders Spine work entities verbatim (status, finding, evidence refs, last execution) plus the Twin proposal seam through the canonical operational view and selected-entity detail. No donor carries governed Work vocabulary; a donor adapter would reduce canonical fidelity, so the canonical renderer remains the surface.",
  },
  {
    viewId: "capacity-planning",
    disposition: "defer",
    rationale:
      "Proposed candidate view in workbook catalog (PV-OPERATIONS-006); deferred until a canonical capacity planning projection and verified donor source are declared.",
  },
];

/**
 * Operations manifest capability surfaces resolve through the governed
 * capability layer by construction — recorded so the audit accounts for
 * every manifest surface without pretending they are view bindings.
 */
export const OPERATIONS_CAPABILITY_DISPOSITIONS: readonly OperationsDispositionRecord[] = [
  "capacity-analysis",
  "ops-twin",
  "exception-alert",
  "domain-context",
  "domain-assistant",
].map((id) => ({
  viewId: id,
  disposition: "platform-link" as const,
  rationale:
    "Manifest capability surface (skills/agents/workflows/contextAssembly/aiModels) — resolves through the governed Twin/capability layer, not a projection-rendered donor view.",
}));

/**
 * `businessops` is the legacy alias projection — its host resolves to the
 * canonical `operations` projection (HOST_TO_PROJECTION maps businessops →
 * operations). Binding it would create a parallel registry for the same
 * domain; every manifest view defers and its capability surfaces resolve
 * through the governed capability layer exactly as operations' do.
 */
export const BUSINESSOPS_VIEW_DISPOSITIONS: readonly OperationsDispositionRecord[] = [
  "dashboard",
  "projects",
  "utilization",
  "sla",
  "exceptions",
  "velocity",
  "resources",
  "schedule",
  "initiatives",
].map((viewId) => ({
  viewId,
  disposition: "defer" as const,
  rationale:
    "Legacy alias projection — businessops resolves to the canonical operations projection through HOST_TO_PROJECTION. Binding it would create a parallel registry for the same domain; authorized traffic flows through operations bindings. Deferred rather than duplicated.",
}));

export const BUSINESSOPS_CAPABILITY_DISPOSITIONS: readonly OperationsDispositionRecord[] = [
  "capacity-analysis",
  "ops-twin",
  "exception-alert",
  "domain-context",
  "domain-assistant",
].map((id) => ({
  viewId: id,
  disposition: "platform-link" as const,
  rationale:
    "Manifest capability surface (skills/agents/workflows/contextAssembly/aiModels) — resolves through the governed Twin/capability layer, not a projection-rendered donor view.",
}));

export const CAMPAIGNS_DONOR_RUNTIME_BINDINGS: readonly DonorRuntimeBinding[] = [
  {
    projectionId: "campaigns",
    host: "campaigns.spineworkspace.com",
    viewId: "dashboard",
    viewKind: "dashboard",
    viewEntity: "campaign_metric",
    entityKinds: ["campaign_metric"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/marketing/marketing-views.tsx",
      sourceExport: "MarketingAnalyticsView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor metric-row vocabulary into an authorized campaigns dashboard over Spine campaign_metric records; value, unit, and trend render verbatim — trend is never recomputed and no campaign health verdict is inferred.",
    receivingAdapter: "campaigns.dashboard",
    readQuery: "projection.campaigns.dashboard",
    governedCommands: ["campaigns.metric.propose-update"],
    capabilityIds: ["campaigns.dashboard.read", "campaigns.metric.update.propose"],
    canvasBlockIds: ["campaigns.dashboard.records", "campaigns.dashboard.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "campaigns.dashboard.authorized-dashboard",
  },
  {
    projectionId: "campaigns",
    host: "campaigns.spineworkspace.com",
    viewId: "active-campaigns",
    viewKind: "board",
    viewEntity: "campaign",
    entityKinds: ["campaign"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/marketing/marketing-views.tsx",
      sourceExport: "MarketingCampaignsView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor campaign vocabulary into an authorized campaign-status board over Spine campaign records; channel, budget, leads, and pipeline render verbatim and statuses group records without inventing stages or scoring performance.",
    receivingAdapter: "campaigns.active-campaigns",
    readQuery: "projection.campaigns.active-campaigns",
    governedCommands: ["campaigns.campaign.propose-update"],
    capabilityIds: ["campaigns.campaigns.read", "campaigns.campaign.update.propose"],
    canvasBlockIds: ["campaigns.active-campaigns.board", "campaigns.active-campaigns.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "campaigns.active-campaigns.authorized-board",
  },
  {
    projectionId: "campaigns",
    host: "campaigns.spineworkspace.com",
    viewId: "campaign-builder",
    viewKind: "canvas",
    viewEntity: "campaign",
    entityKinds: ["campaign"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/marketing/marketing-views.tsx",
      sourceExport: "MarketingCampaignsView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor campaign vocabulary into an authorized campaign canvas over Spine campaign records; status, channel, budget, dates, and progress render verbatim — no campaign assembly, scheduling, or launch action is performed by this surface.",
    receivingAdapter: "campaigns.campaign-builder",
    readQuery: "projection.campaigns.campaign-builder",
    governedCommands: ["campaigns.campaign.propose-update"],
    capabilityIds: ["campaigns.builder.read", "campaigns.campaign.update.propose"],
    canvasBlockIds: ["campaigns.campaign-builder.canvas", "campaigns.campaign-builder.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "campaigns.campaign-builder.authorized-canvas",
  },
  {
    projectionId: "campaigns",
    host: "campaigns.spineworkspace.com",
    viewId: "content-library",
    viewKind: "table",
    viewEntity: "content_asset",
    entityKinds: ["content_asset"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/marketing/views/content-view.tsx",
      sourceExport: "ContentLibraryView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor content-library vocabulary into an authorized content-asset table over Spine content_asset records; type, platform, status, views, shares, and publish date render verbatim — engagement is never recomputed from shares over views.",
    receivingAdapter: "campaigns.content-library",
    readQuery: "projection.campaigns.content-library",
    governedCommands: ["campaigns.content.propose-update"],
    capabilityIds: ["campaigns.content.read", "campaigns.content.update.propose"],
    canvasBlockIds: ["campaigns.content-library.table", "campaigns.content-library.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "campaigns.content-library.authorized-table",
  },
  {
    projectionId: "campaigns",
    host: "campaigns.spineworkspace.com",
    viewId: "email",
    viewKind: "table",
    viewEntity: "email_campaign",
    entityKinds: ["email_campaign"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/marketing/marketing-views.tsx",
      sourceExport: "MarketingEmailView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor email-channel vocabulary into an authorized email-campaign table over Spine email_campaign records; impressions, clicks, CTR, conversions, and cost render verbatim — rates are never recomputed from counts and no performance verdict is inferred.",
    receivingAdapter: "campaigns.email",
    readQuery: "projection.campaigns.email",
    governedCommands: ["campaigns.email.propose-update"],
    capabilityIds: ["campaigns.email.read", "campaigns.email.update.propose"],
    canvasBlockIds: ["campaigns.email.table", "campaigns.email.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "campaigns.email.authorized-table",
  },
  {
    projectionId: "campaigns",
    host: "campaigns.spineworkspace.com",
    viewId: "social",
    viewKind: "dashboard",
    viewEntity: "social_metric",
    entityKinds: ["social_metric"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/marketing/marketing-views.tsx",
      sourceExport: "MarketingSocialView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor social-channel vocabulary into an authorized social-metric dashboard over Spine social_metric records; value and engagement render verbatim — CTR is never recomputed from clicks over impressions and no channel verdict is inferred.",
    receivingAdapter: "campaigns.social",
    readQuery: "projection.campaigns.social",
    governedCommands: ["campaigns.metric.propose-update"],
    capabilityIds: ["campaigns.social.read", "campaigns.metric.update.propose"],
    canvasBlockIds: ["campaigns.social.records", "campaigns.social.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "campaigns.social.authorized-dashboard",
  },
  {
    projectionId: "campaigns",
    host: "campaigns.spineworkspace.com",
    viewId: "forms",
    viewKind: "table",
    viewEntity: "form",
    entityKinds: ["form"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/marketing/marketing-views.tsx",
      sourceExport: "MarketingFormsView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor form vocabulary into an authorized form table over Spine form records; type, status, submissions, and conversion rate render verbatim — conversion is never recomputed from submissions and no form-effectiveness verdict is inferred.",
    receivingAdapter: "campaigns.forms",
    readQuery: "projection.campaigns.forms",
    governedCommands: ["campaigns.form.propose-update"],
    capabilityIds: ["campaigns.forms.read", "campaigns.form.update.propose"],
    canvasBlockIds: ["campaigns.forms.table", "campaigns.forms.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "campaigns.forms.authorized-table",
  },
  {
    projectionId: "campaigns",
    host: "campaigns.spineworkspace.com",
    viewId: "attribution",
    viewKind: "dashboard",
    viewEntity: "attribution_metric",
    entityKinds: ["attribution_metric"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/marketing/attribution-view.tsx",
      sourceExport: "AttributionView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor attribution vocabulary into an authorized attribution dashboard over Spine attribution_metric records; channel, revenue, first-touch, last-touch, and ROI render verbatim — no model output is privileged, ROI is never recomputed, and missing columns are disclosed rather than zeroed.",
    receivingAdapter: "campaigns.attribution",
    readQuery: "projection.campaigns.attribution",
    governedCommands: ["campaigns.metric.propose-update"],
    capabilityIds: ["campaigns.attribution.read", "campaigns.metric.update.propose"],
    canvasBlockIds: ["campaigns.attribution.records", "campaigns.attribution.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "campaigns.attribution.authorized-dashboard",
  },
  {
    projectionId: "campaigns",
    host: "campaigns.spineworkspace.com",
    viewId: "performance",
    viewKind: "dashboard",
    viewEntity: "campaign_metric",
    entityKinds: ["campaign_metric"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/marketing/marketing-views.tsx",
      sourceExport: "MarketingAnalyticsView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor metric-row vocabulary into an authorized campaign-performance dashboard over Spine campaign_metric records; value, unit, trend, and channel render verbatim — performance is never scored or ranked and trend is disclosed only when authorized.",
    receivingAdapter: "campaigns.performance",
    readQuery: "projection.campaigns.performance",
    governedCommands: ["campaigns.metric.propose-update"],
    capabilityIds: ["campaigns.performance.read", "campaigns.metric.update.propose"],
    canvasBlockIds: ["campaigns.performance.records", "campaigns.performance.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "campaigns.performance.authorized-dashboard",
  },
] as const;

export type CampaignsDispositionRecord = AccountSuccessDispositionRecord ;

export const CAMPAIGNS_VIEW_DISPOSITIONS: readonly CampaignsDispositionRecord[] = [
  {
    viewId: "audience",
    disposition: "defer",
    rationale:
      "No donor source carries audience-record vocabulary in components/l1 at a21b905 — the same gap that deferred marketing.audiences applies here; no audience entity surface exists in the marketing donor pool. Deferred until a canonical audience contract or donor evidence exists; the view fails closed rather than fabricating segments from campaign or form records.",
  },
  ...[
    "campaigns",
    "content",
    "audiences",
    "experiments",
    "analytics",
    "calendar",
    "assets",
    "approvals",
  ].map((viewId) => ({
    viewId,
    disposition: "defer" as const,
    rationale:
      "Donor-catalog-appended id, not a canonical manifest view — appended by the marketing donor catalog but the canonical Campaigns manifest declares no such surface. Deferred until the canonical manifest declares the view; catalog vocabulary alone does not create product surface identity.",
  })),
];

/**
 * Campaigns manifest capability surfaces resolve through the governed
 * capability layer by construction — recorded so the audit accounts for
 * every manifest surface without pretending they are view bindings.
 */
export const CAMPAIGNS_CAPABILITY_DISPOSITIONS: readonly CampaignsDispositionRecord[] = [
  "campaign-optimize",
  "content-brief",
  "campaign-twin",
  "campaign-approval",
  "ab-test",
  "domain-context",
  "domain-assistant",
].map((id) => ({
  viewId: id,
  disposition: "platform-link" as const,
  rationale:
    "Manifest capability surface (skills/agents/workflows/contextAssembly/aiModels) — resolves through the governed Twin/capability layer, not a projection-rendered donor view.",
}));

export const KNOWLEDGE_MANAGEMENT_DONOR_RUNTIME_BINDINGS: readonly DonorRuntimeBinding[] = [
  {
    projectionId: "knowledge-management",
    host: "knowledge-management.spineworkspace.com",
    viewId: "dashboard",
    viewKind: "dashboard",
    viewEntity: "knowledge_metric",
    entityKinds: ["knowledge_metric"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/bizops/views/knowledge-management-view.tsx",
      sourceExport: "KnowledgeManagementView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor knowledge-overview surface into an authorized knowledge dashboard over Spine knowledge_metric records; value, unit, trend, and period render verbatim — no metric is recomputed and no coverage or freshness verdict is inferred.",
    receivingAdapter: "knowledge-management.dashboard",
    readQuery: "projection.knowledge-management.dashboard",
    governedCommands: ["knowledge-management.metric.propose-update"],
    capabilityIds: [
      "knowledge-management.dashboard.read",
      "knowledge-management.metric.update.propose",
    ],
    canvasBlockIds: [
      "knowledge-management.dashboard.records",
      "knowledge-management.dashboard.continuity",
    ],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "knowledge-management.dashboard.authorized-dashboard",
  },
  {
    projectionId: "knowledge-management",
    host: "knowledge-management.spineworkspace.com",
    viewId: "knowledge-hub",
    viewKind: "canvas",
    viewEntity: "article",
    entityKinds: ["article"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/bizops/views/knowledge-management-view.tsx",
      sourceExport: "KnowledgeManagementView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor knowledge-hub vocabulary into an authorized article canvas over Spine article records; category, status, author, and tags render verbatim — no completeness, coverage, or quality verdict is inferred and no publish action is performed.",
    receivingAdapter: "knowledge-management.knowledge-hub",
    readQuery: "projection.knowledge-management.knowledge-hub",
    governedCommands: ["knowledge-management.article.propose-update"],
    capabilityIds: ["knowledge-management.hub.read", "knowledge-management.article.update.propose"],
    canvasBlockIds: [
      "knowledge-management.knowledge-hub.canvas",
      "knowledge-management.knowledge-hub.continuity",
    ],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "knowledge-management.knowledge-hub.authorized-canvas",
  },
  {
    projectionId: "knowledge-management",
    host: "knowledge-management.spineworkspace.com",
    viewId: "articles",
    viewKind: "table",
    viewEntity: "article",
    entityKinds: ["article"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/bizops/views/knowledge-management-view.tsx",
      sourceExport: "KnowledgeManagementView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor article vocabulary into an authorized article table over Spine article records; category, status, author, published date, and views render verbatim — no article is scored or ranked and no freshness verdict is inferred from dates.",
    receivingAdapter: "knowledge-management.articles",
    readQuery: "projection.knowledge-management.articles",
    governedCommands: ["knowledge-management.article.propose-update"],
    capabilityIds: [
      "knowledge-management.articles.read",
      "knowledge-management.article.update.propose",
    ],
    canvasBlockIds: [
      "knowledge-management.articles.table",
      "knowledge-management.articles.continuity",
    ],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "knowledge-management.articles.authorized-table",
  },
  {
    projectionId: "knowledge-management",
    host: "knowledge-management.spineworkspace.com",
    viewId: "documents",
    viewKind: "table",
    viewEntity: "document",
    entityKinds: ["document"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/bizops/documents-view.tsx",
      sourceExport: "DocumentsView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor document vocabulary into an authorized document table over Spine document records; type, category, status, owner, and updated date render verbatim — no staleness verdict is inferred from dates and no document content is fetched by this surface.",
    receivingAdapter: "knowledge-management.documents",
    readQuery: "projection.knowledge-management.documents",
    governedCommands: ["knowledge-management.document.propose-update"],
    capabilityIds: [
      "knowledge-management.documents.read",
      "knowledge-management.document.update.propose",
    ],
    canvasBlockIds: [
      "knowledge-management.documents.table",
      "knowledge-management.documents.continuity",
    ],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "knowledge-management.documents.authorized-table",
  },
  {
    projectionId: "knowledge-management",
    host: "knowledge-management.spineworkspace.com",
    viewId: "policies",
    viewKind: "table",
    viewEntity: "policy",
    entityKinds: ["policy"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/bizops/views/legal-compliance-view.tsx",
      sourceExport: "LegalComplianceView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor policy-record vocabulary into an authorized policy table over Spine policy records; status, owner, effective date, and review date render verbatim — no compliance or enforcement verdict is inferred from dates and no policy action is performed.",
    receivingAdapter: "knowledge-management.policies",
    readQuery: "projection.knowledge-management.policies",
    governedCommands: ["knowledge-management.policy.propose-update"],
    capabilityIds: [
      "knowledge-management.policies.read",
      "knowledge-management.policy.update.propose",
    ],
    canvasBlockIds: [
      "knowledge-management.policies.table",
      "knowledge-management.policies.continuity",
    ],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "knowledge-management.policies.authorized-table",
  },
  {
    projectionId: "knowledge-management",
    host: "knowledge-management.spineworkspace.com",
    viewId: "procedures",
    viewKind: "table",
    viewEntity: "procedure",
    entityKinds: ["procedure"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/bizops/views/knowledge-management-view.tsx",
      sourceExport: "KnowledgeManagementView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor SOP vocabulary into an authorized procedure table over Spine procedure records; category, status, owner, and step counts render verbatim — step completion renders only when authorized and no readiness verdict is inferred from it.",
    receivingAdapter: "knowledge-management.procedures",
    readQuery: "projection.knowledge-management.procedures",
    governedCommands: ["knowledge-management.procedure.propose-update"],
    capabilityIds: [
      "knowledge-management.procedures.read",
      "knowledge-management.procedure.update.propose",
    ],
    canvasBlockIds: [
      "knowledge-management.procedures.table",
      "knowledge-management.procedures.continuity",
    ],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "knowledge-management.procedures.authorized-table",
  },
] as const;

export type KnowledgeManagementDispositionRecord = AccountSuccessDispositionRecord ;

export const KNOWLEDGE_MANAGEMENT_VIEW_DISPOSITIONS: readonly KnowledgeManagementDispositionRecord[] =
  [
    {
      viewId: "taxonomy",
      disposition: "defer",
      rationale:
        "No donor source carries taxonomy or ontology vocabulary anywhere in components/l1 at a21b905 — no taxonomy-record surface exists in the local donor pool and the registered catalog pool (BOOK_APP) is not vendored locally. Deferred until a canonical taxonomy contract or donor evidence exists; the view fails closed rather than fabricating a hierarchy from article categories or tags.",
    },
    ...[
      "knowledge-home",
      "knowledge-base",
      "book-of-projects",
      "episodes",
      "decisions",
      "commitments",
      "learnings",
      "facts",
      "doctrine",
      "search",
      "triage",
      "activity",
    ].map((viewId) => ({
      viewId,
      disposition: "defer" as const,
      rationale:
        "Donor-catalog-appended id, not a canonical manifest view — appended by the knowledge-management donor catalog but the canonical manifest declares no such surface. Deferred until the canonical manifest declares the view; catalog vocabulary alone does not create product surface identity.",
    })),
  ];

/**
 * Knowledge Management manifest capability surfaces resolve through the
 * governed capability layer by construction — recorded so the audit accounts
 * for every manifest surface without pretending they are view bindings.
 */
export const KNOWLEDGE_MANAGEMENT_CAPABILITY_DISPOSITIONS: readonly KnowledgeManagementDispositionRecord[] =
  [
    "article-draft",
    "policy-review",
    "km-twin",
    "article-review",
    "policy-expiry",
    "domain-context",
    "domain-assistant",
  ].map((id) => ({
    viewId: id,
    disposition: "platform-link" as const,
    rationale:
      "Manifest capability surface (skills/agents/workflows/contextAssembly/aiModels) — resolves through the governed Twin/capability layer, not a projection-rendered donor view.",
  }));

export const BUSINESS_INTELLIGENCE_DONOR_RUNTIME_BINDINGS: readonly DonorRuntimeBinding[] = [
  {
    projectionId: "business-intelligence",
    host: "business-intelligence.spineworkspace.com",
    viewId: "dashboard",
    viewKind: "dashboard",
    viewEntity: "bi_metric",
    entityKinds: ["bi_metric"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/bizops/views/business-intelligence-view.tsx",
      sourceExport: "BusinessIntelligenceView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor cross-department metric vocabulary into an authorized BI dashboard over Spine bi_metric records; value, unit, target, and trend render verbatim — no metric is recomputed, no health verdict is inferred, and no cross-metric aggregation is performed.",
    receivingAdapter: "business-intelligence.dashboard",
    readQuery: "projection.business-intelligence.dashboard",
    governedCommands: ["business-intelligence.metric.propose-update"],
    capabilityIds: [
      "business-intelligence.dashboard.read",
      "business-intelligence.metric.update.propose",
    ],
    canvasBlockIds: [
      "business-intelligence.dashboard.records",
      "business-intelligence.dashboard.continuity",
    ],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "business-intelligence.dashboard.authorized-dashboard",
  },
  {
    projectionId: "business-intelligence",
    host: "business-intelligence.spineworkspace.com",
    viewId: "data-sources",
    viewKind: "table",
    viewEntity: "data_source",
    entityKinds: ["data_source"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/bizops/views/business-intelligence-view.tsx",
      sourceExport: "BusinessIntelligenceView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor data-source vocabulary into an authorized data-source table over Spine data_source records; type, department, status, and last sync render verbatim — no health verdict is inferred from sync recency and no sync is triggered by this surface.",
    receivingAdapter: "business-intelligence.data-sources",
    readQuery: "projection.business-intelligence.data-sources",
    governedCommands: ["business-intelligence.data-source.propose-update"],
    capabilityIds: [
      "business-intelligence.data-sources.read",
      "business-intelligence.data-source.update.propose",
    ],
    canvasBlockIds: [
      "business-intelligence.data-sources.table",
      "business-intelligence.data-sources.continuity",
    ],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "business-intelligence.data-sources.authorized-table",
  },
  {
    projectionId: "business-intelligence",
    host: "business-intelligence.spineworkspace.com",
    viewId: "metrics",
    viewKind: "dashboard",
    viewEntity: "kpi",
    entityKinds: ["kpi"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/bizops/metrics-view.tsx",
      sourceExport: "MetricsView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor metric vocabulary into an authorized KPI dashboard over Spine kpi records; value, unit, target, and change direction render verbatim — no KPI is recomputed, aggregated, or scored against its target.",
    receivingAdapter: "business-intelligence.metrics",
    readQuery: "projection.business-intelligence.metrics",
    governedCommands: ["business-intelligence.metric.propose-update"],
    capabilityIds: [
      "business-intelligence.metrics.read",
      "business-intelligence.metric.update.propose",
    ],
    canvasBlockIds: [
      "business-intelligence.metrics.records",
      "business-intelligence.metrics.continuity",
    ],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "business-intelligence.metrics.authorized-dashboard",
  },
  {
    projectionId: "business-intelligence",
    host: "business-intelligence.spineworkspace.com",
    viewId: "analytics",
    viewKind: "dashboard",
    viewEntity: "analytics_metric",
    entityKinds: ["analytics_metric"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/bizops/views/business-intelligence-view.tsx",
      sourceExport: "BusinessIntelligenceView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor analytics vocabulary into an authorized analytics dashboard over Spine analytics_metric records; category, value, and trend render verbatim — no anomaly is detected, no benchmark is computed, and no insight is synthesized by this surface.",
    receivingAdapter: "business-intelligence.analytics",
    readQuery: "projection.business-intelligence.analytics",
    governedCommands: ["business-intelligence.metric.propose-update"],
    capabilityIds: [
      "business-intelligence.analytics.read",
      "business-intelligence.metric.update.propose",
    ],
    canvasBlockIds: [
      "business-intelligence.analytics.records",
      "business-intelligence.analytics.continuity",
    ],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "business-intelligence.analytics.authorized-dashboard",
  },
] as const;

export type BusinessIntelligenceDispositionRecord = AccountSuccessDispositionRecord ;

export const BUSINESS_INTELLIGENCE_VIEW_DISPOSITIONS: readonly BusinessIntelligenceDispositionRecord[] =
  [
    {
      viewId: "dashboards",
      disposition: "defer",
      rationale:
        "The donor hydrates dashboard_config records but renders no dashboard-record vocabulary — no field of a dashboard record is ever displayed in components/l1 at a21b905. Deferred until a canonical dashboard-record contract or donor evidence exists; the view fails closed rather than fabricating saved-dashboard surfaces.",
    },
    {
      viewId: "reports",
      disposition: "defer",
      rationale:
        "The donor hydrates report records but renders no report-record vocabulary — no report field, format, or schedule is ever displayed in components/l1 at a21b905. Deferred until a canonical report contract or donor evidence exists; the view fails closed rather than fabricating report rows.",
    },
    {
      viewId: "data-explorer",
      disposition: "defer",
      rationale:
        "No donor source carries query-record vocabulary anywhere in components/l1 at a21b905 — the governance and cockpit donors contain query-builder internals, not authorized query entities. Deferred until a canonical query contract or donor evidence exists; the view fails closed rather than fabricating a query surface.",
    },
    ...[
      "command-center",
      "iq-hub",
      "forecast",
      "benchmarks",
      "insights",
      "cohorts",
      "executive-summary",
      "signal-explorer",
    ].map((viewId) => ({
      viewId,
      disposition: "defer" as const,
      rationale:
        "Donor-catalog-appended id, not a canonical manifest view — appended by the business-intelligence donor catalog but the canonical manifest declares no such surface. Deferred until the canonical manifest declares the view; catalog vocabulary alone does not create product surface identity.",
    })),
  ];

/**
 * Business Intelligence manifest capability surfaces resolve through the
 * governed capability layer by construction — recorded so the audit accounts
 * for every manifest surface without pretending they are view bindings.
 */
export const BUSINESS_INTELLIGENCE_CAPABILITY_DISPOSITIONS: readonly BusinessIntelligenceDispositionRecord[] =
  [
    "data-query",
    "report-gen",
    "bi-twin",
    "scheduled-report",
    "anomaly-alert",
    "domain-context",
    "domain-assistant",
  ].map((id) => ({
    viewId: id,
    disposition: "platform-link" as const,
    rationale:
      "Manifest capability surface (skills/agents/workflows/contextAssembly/aiModels) — resolves through the governed Twin/capability layer, not a projection-rendered donor view.",
  }));

const OPS_DONOR = {
  repository: "spineworkspace/iw-spine-network-mcp",
  commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
} as const;

function opsBinding(
  viewId: string,
  viewKind: ViewKind,
  viewEntity: string,
  sourcePath: string,
  sourceExport: string,
  rationale: string,
  noun: string
): DonorRuntimeBinding {
  return {
    projectionId: "ops",
    host: "ops.spineworkspace.com",
    viewId,
    viewKind,
    viewEntity,
    entityKinds: [viewEntity],
    donor: { ...OPS_DONOR, sourcePath, sourceExport },
    decision: "Adapt",
    rationale,
    receivingAdapter: `ops.${viewId}` as DonorRuntimeAdapterId,
    readQuery: `projection.ops.${viewId}`,
    governedCommands: [`ops.${noun}.propose-update`],
    capabilityIds: [`ops.${viewId}.read`, `ops.${noun}.update.propose`],
    canvasBlockIds: [`ops.${viewId}.records`, `ops.${viewId}.continuity`],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: `ops.${viewId}.authorized`,
  };
}

export const OPS_DONOR_RUNTIME_BINDINGS: readonly DonorRuntimeBinding[] = [
  opsBinding(
    "dashboard",
    "dashboard",
    "ops_metric",
    "components/l1/it-admin/dashboard.tsx",
    "ITAdminDashboard",
    "Normalize the donor IT-ops overview vocabulary into an authorized ops dashboard over Spine ops_metric records; value, unit, and trend render verbatim — no metric is recomputed and no platform-health verdict is inferred.",
    "metric"
  ),
  opsBinding(
    "systems",
    "table",
    "system",
    "components/l1/it-admin/it-admin-views.tsx",
    "SystemsView",
    "Normalize the donor fleet vocabulary into an authorized system table over Spine system records; type, environment, status, and owner render verbatim — no compliance or health verdict is inferred and no provisioning action is performed. The donor embeds presentation fixtures; the adapter renders only authorized records.",
    "system"
  ),
  opsBinding(
    "incidents",
    "table",
    "incident",
    "components/l1/it-admin/it-admin-views.tsx",
    "SystemsView",
    "Normalize the donor alert vocabulary into an authorized incident table over Spine incident records; severity, status, assignee, and opened date render verbatim — no triage verdict or MTTR is inferred and no response action is performed.",
    "incident"
  ),
  opsBinding(
    "security",
    "dashboard",
    "vulnerability",
    "components/l1/it-admin/it-admin-views.tsx",
    "SystemsView",
    "Normalize the donor vulnerability vocabulary into an authorized security dashboard over Spine vulnerability records; severity, CVE reference, affected count, and status render verbatim — no exposure verdict or patch priority is computed.",
    "vulnerability"
  ),
  opsBinding(
    "devices",
    "table",
    "device",
    "components/l1/it-admin/it-admin-views.tsx",
    "SystemsView",
    "Normalize the donor device vocabulary into an authorized device table over Spine device records; user, model, OS, and status render verbatim — no patch or compliance verdict is inferred and no fleet action is performed. The donor embeds presentation fixtures; the adapter renders only authorized records.",
    "device"
  ),
  opsBinding(
    "network",
    "dashboard",
    "network",
    "components/l1/it-admin/views/network-view.tsx",
    "ItAdminNetworkView",
    "The donor file is an auto-generated view template — it supplies network-surface vocabulary but no domain records. Normalize into an authorized network dashboard over Spine network records; type, scope, and status render verbatim — no topology is inferred and no network health verdict is computed.",
    "network"
  ),
  opsBinding(
    "certificates",
    "table",
    "certificate",
    "components/l1/bizops/views/legal-compliance-view.tsx",
    "LegalComplianceView",
    "Normalize the donor certificate vocabulary into an authorized certificate table over Spine certificate records; issuer, status, and expiry render verbatim — expiry is disclosed, never turned into a countdown verdict, and no renewal action is performed.",
    "certificate"
  ),
  opsBinding(
    "licenses",
    "table",
    "license",
    "components/l1/it-admin/views/licensing-view.tsx",
    "ItAdminLicensingView",
    "The donor file is an auto-generated view template — it supplies license-surface vocabulary but no domain records. Normalize into an authorized license table over Spine license records; vendor, seats, status, and expiry render verbatim — utilization is never recomputed from seats and no renewal verdict is inferred.",
    "license"
  ),
  opsBinding(
    "software",
    "table",
    "software",
    "components/l1/it-admin/views/software-view.tsx",
    "ItAdminSoftwareView",
    "The donor file is an auto-generated view template — it supplies software-surface vocabulary but no domain records. Normalize into an authorized software table over Spine software records; category, version, and status render verbatim — no patch level or end-of-life verdict is inferred.",
    "software"
  ),
  opsBinding(
    "access",
    "table",
    "access_grant",
    "components/l1/it-admin/views/admin-view.tsx",
    "AdminView",
    "Normalize the donor role-and-permission vocabulary into an authorized access-grant table over Spine access_grant records; grantee, role, scope, and granted date render verbatim — no grant is approved, revoked, or flagged as excessive by this surface.",
    "grant"
  ),
  opsBinding(
    "vendors",
    "table",
    "vendor",
    "components/l1/it-admin/views/vendors-view.tsx",
    "ItAdminVendorsView",
    "The donor file is an auto-generated view template — it supplies vendor-surface vocabulary but no domain records. Normalize into an authorized vendor table over Spine vendor records; category, contract value, renewal date, and status render verbatim — spend is never aggregated and no vendor-risk verdict is inferred.",
    "vendor"
  ),
  opsBinding(
    "requests",
    "table",
    "request",
    "components/l1/it-admin/views/requests-view.tsx",
    "ItAdminRequestsView",
    "The donor file is an auto-generated view template — it supplies request-surface vocabulary but no domain records. Normalize into an authorized request table over Spine request records; type, requester, status, and submitted date render verbatim — no request is approved, fulfilled, or triaged by this surface.",
    "request"
  ),
  opsBinding(
    "audits",
    "table",
    "audit",
    "components/l1/it-admin/views/audits-view.tsx",
    "ItAdminAuditsView",
    "The donor file is an auto-generated view template — it supplies audit-surface vocabulary but no domain records. Normalize into an authorized audit table over Spine audit records; type, auditor, status, and date render verbatim — no audit-readiness or findings verdict is inferred.",
    "audit"
  ),
  opsBinding(
    "data-flow",
    "canvas",
    "data_flow",
    "components/l1/it-admin/views/data-flow-view.tsx",
    "DataFlowView",
    "Normalize the donor data-flow vocabulary into an authorized data-flow canvas over Spine data_flow records; source, target, and status render verbatim — no topology is inferred, no flow is simulated, and no throughput verdict is computed.",
    "data-flow"
  ),
  opsBinding(
    "analytics",
    "dashboard",
    "ops_metric",
    "components/l1/it-admin/dashboard.tsx",
    "ITAdminDashboard",
    "Normalize the donor IT-ops analytics vocabulary into an authorized ops-analytics dashboard over Spine ops_metric records; category, value, and trend render verbatim — no anomaly is detected, no capacity forecast is computed, and no operational verdict is inferred.",
    "metric"
  ),
] as const;

export type OpsDispositionRecord = AccountSuccessDispositionRecord ;

export const OPS_VIEW_DISPOSITIONS: readonly OpsDispositionRecord[] = [
  {
    viewId: "runbooks",
    disposition: "defer",
    rationale:
      "No donor source carries runbook-record vocabulary anywhere in components/l1 at a21b905 — the catalog tags the runbooks view REAL_NEXT, which is not vendored locally, and no runbook entity surface exists in the local donor pool. Deferred until a canonical runbook contract or donor evidence exists; the view fails closed rather than fabricating runbook rows.",
  },
  {
    viewId: "on-call",
    disposition: "defer",
    rationale:
      "No donor source carries on-call schedule or rotation vocabulary anywhere in components/l1 at a21b905 — no on_call_schedule entity surface exists in the local donor pool. Deferred until a canonical on-call contract or donor evidence exists; the view fails closed rather than fabricating rotations.",
  },
  ...[
    "command-center",
    "platform-health",
    "vulnerabilities",
    "admin",
    "settings",
    "deployments",
    "observability",
    "changes",
    "release-control",
  ].map((viewId) => ({
    viewId,
    disposition: "defer" as const,
    rationale:
      "Donor-catalog-appended id, not a canonical manifest view — appended by the ops donor catalog but the canonical manifest declares no such surface. Deferred until the canonical manifest declares the view; catalog vocabulary alone does not create product surface identity.",
  })),
];

/**
 * Ops manifest capability surfaces resolve through the governed capability
 * layer by construction — recorded so the audit accounts for every manifest
 * surface without pretending they are view bindings.
 */
export const OPS_CAPABILITY_DISPOSITIONS: readonly OpsDispositionRecord[] = [
  "runbook-execute",
  "incident-brief",
  "vulnerability-scan",
  "ops-twin",
  "incident-response",
  "on-call-rotation",
  "cert-expiry",
  "domain-context",
  "domain-assistant",
].map((id) => ({
  viewId: id,
  disposition: "platform-link" as const,
  rationale:
    "Manifest capability surface (skills/agents/workflows/contextAssembly/aiModels) — resolves through the governed Twin/capability layer, not a projection-rendered donor view.",
}));

export const BRANDSTORE_DONOR_RUNTIME_BINDINGS: readonly DonorRuntimeBinding[] = [
  {
    projectionId: "brandstore",
    host: "brandstore.spineworkspace.com",
    viewId: "content-library",
    viewKind: "table",
    viewEntity: "content_asset",
    entityKinds: ["content_asset"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/marketing/views/content-view.tsx",
      sourceExport: "ContentLibraryView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor content-library vocabulary into an authorized brand content table over Spine content_asset records; type, platform, status, and publish date render verbatim — engagement is never recomputed and no brand-consistency verdict is inferred.",
    receivingAdapter: "brandstore.content-library",
    readQuery: "projection.brandstore.content-library",
    governedCommands: ["brandstore.content.propose-update"],
    capabilityIds: ["brandstore.content-library.read", "brandstore.content.update.propose"],
    canvasBlockIds: ["brandstore.content-library.table", "brandstore.content-library.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "brandstore.content-library.authorized-table",
  },
  {
    projectionId: "brandstore",
    host: "brandstore.spineworkspace.com",
    viewId: "assets",
    viewKind: "table",
    viewEntity: "asset",
    entityKinds: ["asset"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/marketing/views/content-view.tsx",
      sourceExport: "ContentLibraryView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor asset-library vocabulary into an authorized asset table over Spine asset records; type, format, status, and updated date render verbatim — no usage verdict or brand-compliance check is inferred by this surface.",
    receivingAdapter: "brandstore.assets",
    readQuery: "projection.brandstore.assets",
    governedCommands: ["brandstore.asset.propose-update"],
    capabilityIds: ["brandstore.assets.read", "brandstore.asset.update.propose"],
    canvasBlockIds: ["brandstore.assets.table", "brandstore.assets.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "brandstore.assets.authorized-table",
  },
  {
    projectionId: "brandstore",
    host: "brandstore.spineworkspace.com",
    viewId: "campaigns",
    viewKind: "board",
    viewEntity: "campaign",
    entityKinds: ["campaign"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/marketing/marketing-views.tsx",
      sourceExport: "MarketingCampaignsView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor campaign vocabulary into an authorized brand-campaign board over Spine campaign records; channel, budget, leads, and status render verbatim — campaigns group by authorized status and no campaign is ranked or scored.",
    receivingAdapter: "brandstore.campaigns",
    readQuery: "projection.brandstore.campaigns",
    governedCommands: ["brandstore.campaign.propose-update"],
    capabilityIds: ["brandstore.campaigns.read", "brandstore.campaign.update.propose"],
    canvasBlockIds: ["brandstore.campaigns.board", "brandstore.campaigns.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "brandstore.campaigns.authorized-board",
  },
] as const;

export type BrandstoreDispositionRecord = AccountSuccessDispositionRecord ;

export const BRANDSTORE_VIEW_DISPOSITIONS: readonly BrandstoreDispositionRecord[] = [
  {
    viewId: "dashboard",
    disposition: "defer",
    rationale:
      "No donor source carries brand-metric vocabulary anywhere in components/l1 at a21b905 — the registered catalog pool (BRAND_APP) is not vendored locally and no brand_metric entity surface exists in the local donor pool. Deferred until a canonical brand-metric contract or donor evidence exists; the view fails closed rather than fabricating brand metrics.",
  },
  {
    viewId: "guidelines",
    disposition: "defer",
    rationale:
      "No donor source carries brand-guideline vocabulary anywhere in components/l1 at a21b905 — no guideline entity surface exists in the local donor pool. Deferred until a canonical guideline contract or donor evidence exists; the view fails closed rather than fabricating guideline records.",
  },
  {
    viewId: "templates",
    disposition: "defer",
    rationale:
      "No donor source carries brand-template vocabulary anywhere in components/l1 at a21b905 — no template entity surface exists in the local donor pool. Deferred until a canonical template contract or donor evidence exists; the view fails closed rather than fabricating template rows.",
  },
  {
    viewId: "design-system",
    disposition: "defer",
    rationale:
      "No donor source carries design-token vocabulary anywhere in components/l1 at a21b905 — no design_token entity surface exists in the local donor pool. Deferred until a canonical design-token contract or donor evidence exists; the view fails closed rather than fabricating a token canvas.",
  },
  {
    viewId: "media",
    disposition: "defer",
    rationale:
      "No donor source carries media-file vocabulary anywhere in components/l1 at a21b905 — donor asset vocabulary covers content assets, not media-file records (no format, size, or duration fields). Deferred until a canonical media contract or donor evidence exists; the view fails closed rather than re-labelling content assets as media.",
  },
  {
    viewId: "reviews",
    disposition: "defer",
    rationale:
      "No donor source carries brand-review vocabulary anywhere in components/l1 at a21b905 — no review entity surface exists in the local donor pool. Deferred until a canonical review contract or donor evidence exists; the view fails closed rather than fabricating approval queues.",
  },
  ...[
    "brand-home",
    "brand-system",
    "logo-system",
    "colors",
    "typography",
    "asset-library",
    "requests",
    "approvals",
    "usage",
  ].map((viewId) => ({
    viewId,
    disposition: "defer" as const,
    rationale:
      "Donor-catalog-appended id, not a canonical manifest view — appended by the brandstore donor catalog but the canonical manifest declares no such surface. Deferred until the canonical manifest declares the view; catalog vocabulary alone does not create product surface identity.",
  })),
];

/**
 * Brandstore manifest capability surfaces resolve through the governed
 * capability layer by construction — recorded so the audit accounts for
 * every manifest surface without pretending they are view bindings.
 */
export const BRANDSTORE_CAPABILITY_DISPOSITIONS: readonly BrandstoreDispositionRecord[] = [
  "brand-check",
  "asset-search",
  "brand-twin",
  "asset-approval",
  "guideline-update",
  "domain-context",
  "domain-assistant",
].map((id) => ({
  viewId: id,
  disposition: "platform-link" as const,
  rationale:
    "Manifest capability surface (skills/agents/workflows/contextAssembly/aiModels) — resolves through the governed Twin/capability layer, not a projection-rendered donor view.",
}));

export const FOUNDER_DONOR_RUNTIME_BINDINGS: readonly DonorRuntimeBinding[] = [
  {
    projectionId: "founder",
    host: "founder.spineworkspace.com",
    viewId: "strategic-hub",
    viewKind: "canvas",
    viewEntity: "strategic_objective",
    entityKinds: ["strategic_objective"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/bizops/strategic-hub-view.tsx",
      sourceExport: "StrategicHubView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor strategic-hub vocabulary into an authorized objective canvas over Spine strategic_objective records; statement, category, and status render verbatim — no objective is scored, ranked, or rolled into a strategic-health verdict.",
    receivingAdapter: "founder.strategic-hub",
    readQuery: "projection.founder.strategic-hub",
    governedCommands: ["founder.objective.propose-update"],
    capabilityIds: ["founder.objectives.read", "founder.objective.update.propose"],
    canvasBlockIds: ["founder.strategic-hub.canvas", "founder.strategic-hub.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "founder.strategic-hub.authorized-canvas",
  },
  {
    projectionId: "founder",
    host: "founder.spineworkspace.com",
    viewId: "strategy-leadership",
    viewKind: "dashboard",
    viewEntity: "strategic_objective",
    entityKinds: ["strategic_objective"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/bizops/views/strategy-leadership-view.tsx",
      sourceExport: "StrategyLeadershipView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor strategy-leadership vocabulary into an authorized objective table over Spine strategic_objective records; title, progress, owner, status, and target date render verbatim — the donor's progress-threshold at-risk coloring is deliberately not reproduced; progress is never converted into a derived risk state.",
    receivingAdapter: "founder.strategy-leadership",
    readQuery: "projection.founder.strategy-leadership",
    governedCommands: ["founder.objective.propose-update"],
    capabilityIds: ["founder.objectives.read", "founder.objective.update.propose"],
    canvasBlockIds: ["founder.strategy-leadership.table", "founder.strategy-leadership.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "founder.strategy-leadership.authorized-table",
  },
  {
    projectionId: "founder",
    host: "founder.spineworkspace.com",
    viewId: "strategic-priorities",
    viewKind: "canvas",
    viewEntity: "strategic_objective",
    entityKinds: ["strategic_objective"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/bizops/strategic-hub-view.tsx",
      sourceExport: "StrategicHubView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor strategic-hub category vocabulary into an authorized priorities canvas over Spine strategic_objective records grouped by their authorized category field — grouping discloses an authorized field verbatim and never sequences or scores objectives into a derived priority order.",
    receivingAdapter: "founder.strategic-priorities",
    readQuery: "projection.founder.strategic-priorities",
    governedCommands: ["founder.objective.propose-update"],
    capabilityIds: ["founder.objectives.read", "founder.objective.update.propose"],
    canvasBlockIds: [
      "founder.strategic-priorities.canvas",
      "founder.strategic-priorities.continuity",
    ],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "founder.strategic-priorities.authorized-canvas",
  },
  {
    projectionId: "founder",
    host: "founder.spineworkspace.com",
    viewId: "command-center",
    viewKind: "dashboard",
    viewEntity: "ops_metric",
    entityKinds: ["ops_metric"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/bizops/metrics-view.tsx",
      sourceExport: "MetricsView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor ops-metric vocabulary into an authorized command-center table over Spine ops_metric records; value, unit, change, direction, and source render verbatim — no metric is recomputed, aggregated, or scored.",
    receivingAdapter: "founder.command-center",
    readQuery: "projection.founder.command-center",
    governedCommands: ["founder.metric.propose-annotate"],
    capabilityIds: ["founder.ops-metrics.read", "founder.metric.annotate.propose"],
    canvasBlockIds: ["founder.command-center.table", "founder.command-center.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "founder.command-center.authorized-table",
  },
  {
    projectionId: "founder",
    host: "founder.spineworkspace.com",
    viewId: "metrics",
    viewKind: "dashboard",
    viewEntity: "kpi",
    entityKinds: ["kpi"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/bizops/strategic-hub-view.tsx",
      sourceExport: "StrategicHubView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor ROI-mapping vocabulary into an authorized KPI table over Spine kpi records; initiative, status, investment, revenue, ROI, and effort render verbatim — ROI is an authorized field on the record, never recomputed from investment and revenue, and no initiative is scored.",
    receivingAdapter: "founder.metrics",
    readQuery: "projection.founder.metrics",
    governedCommands: ["founder.kpi.propose-annotate"],
    capabilityIds: ["founder.kpis.read", "founder.kpi.annotate.propose"],
    canvasBlockIds: ["founder.metrics.table", "founder.metrics.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "founder.metrics.authorized-table",
  },
] as const;

export type FounderDispositionRecord = AccountSuccessDispositionRecord ;

export const FOUNDER_VIEW_DISPOSITIONS: readonly FounderDispositionRecord[] = [
  {
    viewId: "company-overview",
    disposition: "defer",
    rationale:
      "No donor source carries workspace-summary vocabulary anywhere in components/l1 at a21b905 — local donors hydrate typed operational records, not a workspace entity. Deferred until a canonical workspace contract or donor evidence exists; the view fails closed rather than fabricating a company overview.",
  },
  {
    viewId: "founder-ops",
    disposition: "defer",
    rationale:
      "The donor FounderOpsView batches fourteen bizops entity types — none of them workspace records; the canonical view entity is workspace. Binding it would relabel operational records as a workspace surface. Deferred until a canonical workspace contract or donor evidence exists; the view fails closed.",
  },
  {
    viewId: "revenue",
    disposition: "defer",
    rationale:
      "No donor source carries revenue-metric vocabulary anywhere in components/l1 at a21b905 — no revenue_metric entity surface exists in the local donor pool. Deferred until a canonical revenue-metric contract or donor evidence exists; the view fails closed rather than re-labelling finance or ops metrics.",
  },
  {
    viewId: "pipeline-overview",
    disposition: "defer",
    rationale:
      "No donor source carries pipeline-metric vocabulary anywhere in components/l1 at a21b905 — no pipeline_metric entity surface exists in the local donor pool. Deferred until a canonical pipeline-metric contract or donor evidence exists; the view fails closed rather than re-labelling sales pipeline records.",
  },
  {
    viewId: "analytics",
    disposition: "defer",
    rationale:
      "No donor source carries analytics-metric vocabulary anywhere in components/l1 at a21b905 — no analytics_metric entity surface exists in the local donor pool. Deferred until a canonical analytics contract or donor evidence exists; the view fails closed rather than re-labelling KPI or ops-metric rows.",
  },
  {
    viewId: "agent-activity",
    disposition: "defer",
    rationale:
      "No donor source carries agent-run vocabulary anywhere in components/l1 at a21b905 — no agent_run entity surface exists in the local donor pool. Deferred until a canonical agent-run contract or donor evidence exists; the view fails closed rather than fabricating an activity feed.",
  },
  {
    viewId: "company-goals-and-okrs",
    disposition: "defer",
    rationale:
      "Proposed candidate view in workbook catalog (PV-EXECUTIVE-003); deferred until a canonical executive goals projection and verified donor source are declared.",
  },
  ...[
    "cockpit",
    "business-intelligence",
    "operations-center",
    "company-health",
    "decisions",
    "commitments",
    "risks",
    "initiatives",
  ].map((viewId) => ({
    viewId,
    disposition: "defer" as const,
    rationale:
      "Donor-catalog-appended id, not a canonical manifest view — appended by the founder donor catalog but the canonical manifest declares no such surface. Deferred until the canonical manifest declares the view; catalog vocabulary alone does not create product surface identity.",
  })),
];

/**
 * Founder manifest capability surfaces resolve through the governed
 * capability layer by construction — recorded so the audit accounts for
 * every manifest surface without pretending they are view bindings.
 */
export const FOUNDER_CAPABILITY_DISPOSITIONS: readonly FounderDispositionRecord[] = [
  "executive-brief",
  "board-report",
  "strategy-twin",
  "weekly-review",
  "kpi-alert",
  "executive-context",
  "strategic-context",
  "executive-summary",
  "strategic-analysis",
].map((id) => ({
  viewId: id,
  disposition: "platform-link" as const,
  rationale:
    "Manifest capability surface (skills/agents/workflows/contextAssembly/aiModels) — resolves through the governed Twin/capability layer, not a projection-rendered donor view.",
}));

/**
 * `founderops` is a duplicate registered projection carrying the identical
 * manifest surface as canonical `founder` (same host, same views, same
 * capability surfaces). Binding it would create a parallel registry for the
 * same domain — every view defers and authorized traffic flows through
 * founder bindings.
 */
export const FOUNDEROPS_VIEW_DISPOSITIONS: readonly FounderDispositionRecord[] = [
  "company-overview",
  "founder-ops",
  "strategic-hub",
  "strategy-leadership",
  "strategic-priorities",
  "revenue",
  "pipeline-overview",
  "command-center",
  "metrics",
  "analytics",
  "agent-activity",
  "cockpit",
  "business-intelligence",
  "operations-center",
  "company-health",
  "decisions",
  "commitments",
  "risks",
  "initiatives",
].map((viewId) => ({
  viewId,
  disposition: "defer" as const,
  rationale:
    "Duplicate registered projection — founderops carries the identical manifest surface as canonical founder (same host, same views). Binding it would create a parallel registry for the same domain; authorized traffic flows through founder bindings. Deferred rather than duplicated.",
}));

export const FOUNDEROPS_CAPABILITY_DISPOSITIONS: readonly FounderDispositionRecord[] = [
  "executive-brief",
  "board-report",
  "strategy-twin",
  "weekly-review",
  "kpi-alert",
  "executive-context",
  "strategic-context",
  "executive-summary",
  "strategic-analysis",
].map((id) => ({
  viewId: id,
  disposition: "platform-link" as const,
  rationale:
    "Manifest capability surface (skills/agents/workflows/contextAssembly/aiModels) — resolves through the governed Twin/capability layer, not a projection-rendered donor view.",
}));

export const BOOK_OF_RECORDS_DONOR_RUNTIME_BINDINGS: readonly DonorRuntimeBinding[] = [
  {
    projectionId: "book-of-records",
    host: "book-of-records.spineworkspace.com",
    viewId: "projects",
    viewKind: "table",
    viewEntity: "project",
    entityKinds: ["project"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/bizops/views/founder-ops-view.tsx",
      sourceExport: "FounderOpsView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor project-list vocabulary into an authorized project table over Spine project records; name, status, progress, and owner render verbatim — progress is never converted into an at-risk derivation and no project is ranked or scored.",
    receivingAdapter: "book-of-records.projects",
    readQuery: "projection.book-of-records.projects",
    governedCommands: ["records.project.propose-update"],
    capabilityIds: ["records.projects.read", "records.project.update.propose"],
    canvasBlockIds: ["records.projects.table", "records.projects.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "book-of-records.projects.authorized-table",
  },
] as const;

export type BookOfRecordsDispositionRecord = AccountSuccessDispositionRecord ;

export const BOOK_OF_RECORDS_VIEW_DISPOSITIONS: readonly BookOfRecordsDispositionRecord[] = [
  ...(
    [
      ["dashboard", "record-metric"],
      ["entities", "spine-entity"],
      ["episodes", "episode"],
      ["decisions", "decision"],
      ["learnings", "learning"],
      ["audit-trail", "audit-event"],
      ["lineage", "lineage"],
      ["snapshots", "snapshot"],
      ["reconciliation", "reconciliation"],
      ["compliance", "compliance-metric"],
    ] as const
  ).map(([viewId, entityLabel]) => ({
    viewId,
    disposition: "defer" as const,
    rationale: `No donor source carries ${entityLabel} vocabulary anywhere in components/l1 at a21b905 — the registered catalog pool (BOOK_APP) is not vendored locally and no ${entityLabel} entity surface exists in the local donor pool. Deferred until a canonical ${entityLabel} contract or donor evidence exists; the view fails closed rather than fabricating records-of-record.`,
  })),
  ...[
    "overview",
    "commitments",
    "facts",
    "doctrines",
    "patterns",
    "evolution",
    "triage",
    "entity-links",
    "governance",
  ].map((viewId) => ({
    viewId,
    disposition: "defer" as const,
    rationale:
      "Donor-catalog-appended id, not a canonical manifest view — appended by the book-of-records donor catalog but the canonical manifest declares no such surface. Deferred until the canonical manifest declares the view; catalog vocabulary alone does not create product surface identity.",
  })),
];

/**
 * Book-of-records manifest capability surfaces resolve through the governed
 * capability layer by construction — recorded so the audit accounts for
 * every manifest surface without pretending they are view bindings.
 */
export const BOOK_OF_RECORDS_CAPABILITY_DISPOSITIONS: readonly BookOfRecordsDispositionRecord[] = [
  "entity-trace",
  "decision-search",
  "records-twin",
  "reconciliation-run",
  "snapshot-capture",
  "domain-context",
  "domain-assistant",
].map((id) => ({
  viewId: id,
  disposition: "platform-link" as const,
  rationale:
    "Manifest capability surface (skills/agents/workflows/contextAssembly/aiModels) — resolves through the governed Twin/capability layer, not a projection-rendered donor view.",
}));

/**
 * `orgmemory` is a duplicate registered projection carrying the identical
 * manifest surface as canonical `book-of-records` (same host, same views,
 * same capability surfaces). Binding it would create a parallel registry
 * for the same domain — every view defers and authorized traffic flows
 * through book-of-records bindings.
 */
export const ORGMEMORY_VIEW_DISPOSITIONS: readonly BookOfRecordsDispositionRecord[] = [
  "dashboard",
  "entities",
  "projects",
  "episodes",
  "decisions",
  "learnings",
  "audit-trail",
  "lineage",
  "snapshots",
  "reconciliation",
  "compliance",
  "overview",
  "commitments",
  "facts",
  "doctrines",
  "patterns",
  "evolution",
  "triage",
  "entity-links",
  "governance",
].map((viewId) => ({
  viewId,
  disposition: "defer" as const,
  rationale:
    "Duplicate registered projection — orgmemory carries the identical manifest surface as canonical book-of-records (same host, same views). Binding it would create a parallel registry for the same domain; authorized traffic flows through book-of-records bindings. Deferred rather than duplicated.",
}));

export const ORGMEMORY_CAPABILITY_DISPOSITIONS: readonly BookOfRecordsDispositionRecord[] = [
  "entity-trace",
  "decision-search",
  "records-twin",
  "reconciliation-run",
  "snapshot-capture",
  "domain-context",
  "domain-assistant",
].map((id) => ({
  viewId: id,
  disposition: "platform-link" as const,
  rationale:
    "Manifest capability surface (skills/agents/workflows/contextAssembly/aiModels) — resolves through the governed Twin/capability layer, not a projection-rendered donor view.",
}));

export const TECHNICAL_ACCOUNT_SUCCESS_DONOR_RUNTIME_BINDINGS: readonly DonorRuntimeBinding[] = [
  {
    projectionId: "technical-account-success",
    host: "technical-account-success.spineworkspace.com",
    viewId: "dashboard",
    viewKind: "dashboard",
    viewEntity: "account",
    entityKinds: ["account"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/account-success/dashboard.tsx",
      sourceExport: "AccountSuccessDashboard",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor account-overview vocabulary into an authorized technical-account table over Spine account records; tier, health score, ARR, and renewal window render verbatim — the donor's health-band derivation is deliberately not reproduced; a health score is never re-banded, averaged, or summed into a verdict.",
    receivingAdapter: "technical-account-success.dashboard",
    readQuery: "projection.technical-account-success.dashboard",
    governedCommands: ["tas.account.propose-update"],
    capabilityIds: ["tas.accounts.read", "tas.account.update.propose"],
    canvasBlockIds: ["tas.dashboard.table", "tas.dashboard.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "technical-account-success.dashboard.authorized-table",
  },
  {
    projectionId: "technical-account-success",
    host: "technical-account-success.spineworkspace.com",
    viewId: "accounts",
    viewKind: "table",
    viewEntity: "account",
    entityKinds: ["account"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/account-success/accounts-view.tsx",
      sourceExport: "AccountsView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor account-list vocabulary into an authorized account table over Spine account records; tier, status, health score, and ARR render verbatim — no account is re-banded into a derived health bucket or rolled into a portfolio verdict.",
    receivingAdapter: "technical-account-success.accounts",
    readQuery: "projection.technical-account-success.accounts",
    governedCommands: ["tas.account.propose-update"],
    capabilityIds: ["tas.accounts.read", "tas.account.update.propose"],
    canvasBlockIds: ["tas.accounts.table", "tas.accounts.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "technical-account-success.accounts.authorized-table",
  },
  {
    projectionId: "technical-account-success",
    host: "technical-account-success.spineworkspace.com",
    viewId: "tasks",
    viewKind: "table",
    viewEntity: "task",
    entityKinds: ["task"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/account-success/tasks-view.tsx",
      sourceExport: "TasksView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor task-list vocabulary into an authorized task table over Spine task records; title, status, priority, assignee, account, and due date render verbatim — overdue is never re-derived from the due date and no task is reprioritized.",
    receivingAdapter: "technical-account-success.tasks",
    readQuery: "projection.technical-account-success.tasks",
    governedCommands: ["tas.task.propose-update"],
    capabilityIds: ["tas.tasks.read", "tas.task.update.propose"],
    canvasBlockIds: ["tas.tasks.table", "tas.tasks.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "technical-account-success.tasks.authorized-table",
  },
] as const;

export type TasDispositionRecord = AccountSuccessDispositionRecord ;

export const TECHNICAL_ACCOUNT_SUCCESS_VIEW_DISPOSITIONS: readonly TasDispositionRecord[] = [
  // Accounts Intelligence model (founder instruction, 2026-10-22): the TAS
  // surface reuses the account-success L1 views through the authorized
  // projection path, applied with a Technical Account lens. These views are
  // rendered by the runtime registry (reused, not freshly donor-adapted), so
  // they are recorded as `preserve`: a higher-fidelity sibling-projection
  // surface already exists and is reused rather than re-bound from the donor
  // pool. dashboard/accounts/tasks remain the reviewed TAS donor bindings.
  ...[
    "account-master",
    "account-team",
    "business-context",
    "strategic-objectives",
    "capability-assessment",
    "value-streams",
    "api-portfolio",
    "platform-health",
    "escalations",
    "initiatives",
    "risk-register",
    "stakeholder-outcomes",
    "engagement-log",
    "success-plans",
    "insights",
  ].map((viewId) => ({
    viewId,
    disposition: "preserve" as const,
    rationale:
      "Accounts Intelligence view reused from the account-success L1 surface through the authorized projection path (useWorkspaceEntities) under a Technical Account lens — the sibling projection already renders this entity from Spine with an honest empty state, so it is preserved and reused, not re-adapted from the donor pool or fabricated.",
  })),
  // Donor-catalog-appended ids (TAS_APP) that the canonical Accounts
  // Intelligence manifest does not declare as surfaces. They are appended by
  // completeProjectionManifest from the donor catalog but carry no canonical
  // product identity, so they stay deferred rather than rendering fabricated
  // records. integration-health is the pre-rename catalog id — the canonical
  // surface is now Platform Health (routed via the legacy alias).
  ...[
    "account-detail",
    "implementation-health",
    "integration-health",
    "technical-reviews",
    "risks",
    "adoption",
    "milestones",
    "architecture",
    "success-plan",
  ].map((viewId) => ({
    viewId,
    disposition: "defer" as const,
    rationale:
      "Donor-catalog-appended id, not a canonical Accounts Intelligence manifest view — appended by the technical-account-success donor catalog but the canonical manifest declares no such surface. Deferred until the canonical manifest declares the view; catalog vocabulary alone does not create product surface identity.",
  })),
];

/**
 * Technical-account-success manifest capability surfaces resolve through the
 * governed capability layer by construction — recorded so the audit accounts
 * for every manifest surface without pretending they are view bindings.
 */
export const TECHNICAL_ACCOUNT_SUCCESS_CAPABILITY_DISPOSITIONS: readonly TasDispositionRecord[] = [
  "integration-audit",
  "api-analysis",
  "technical-twin",
  "health-check",
  "escalation-route",
  "domain-context",
  "domain-assistant",
].map((id) => ({
  viewId: id,
  disposition: "platform-link" as const,
  rationale:
    "Manifest capability surface (skills/agents/workflows/contextAssembly/aiModels) — resolves through the governed Twin/capability layer, not a projection-rendered donor view.",
}));

export const ACCOUNT_SUCCESS_DONOR_RUNTIME_BINDINGS: readonly DonorRuntimeBinding[] = [
  {
    projectionId: "account-success",
    host: "account-success.spineworkspace.com",
    viewId: "at-risk",
    viewKind: "table",
    viewEntity: "account",
    entityKinds: ["account"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/account-success/views/at-risk-view.tsx",
      sourceExport: "CSAtRiskView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor at-risk board into an evidence-aware risk table over authorized Spine accounts only; accounts without risk evidence are disclosed by count, never silently dropped or fabricated.",
    receivingAdapter: "account-success.at-risk",
    readQuery: "projection.account-success.at-risk",
    governedCommands: ["cs.account.propose-engagement"],
    capabilityIds: ["cs.at-risk.read", "cs.account.engagement.propose"],
    canvasBlockIds: ["cs.at-risk.table", "cs.at-risk.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "account-success.at-risk.authorized-table",
  },
  {
    projectionId: "account-success",
    host: "account-success.spineworkspace.com",
    viewId: "renewals",
    viewKind: "table",
    viewEntity: "renewal",
    entityKinds: ["renewal"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/account-success/renewals-view.tsx",
      sourceExport: "RenewalsView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor renewals tracker into an evidence-aware renewal table over authorized Spine renewals only; missing dates surface as 'Not available' and sort last, never fabricated.",
    receivingAdapter: "account-success.renewals",
    readQuery: "projection.account-success.renewals",
    governedCommands: ["cs.renewal.propose-outreach"],
    capabilityIds: ["cs.renewals.read", "cs.renewal.outreach.propose"],
    canvasBlockIds: ["cs.renewals.table", "cs.renewals.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "account-success.renewals.authorized-table",
  },
  {
    projectionId: "account-success",
    host: "account-success.spineworkspace.com",
    viewId: "account-health",
    viewKind: "dashboard",
    viewEntity: "health_score",
    entityKinds: ["health_score"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/account-success/views/account-health-view.tsx",
      sourceExport: "AccountHealthView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor health dashboard into an evidence-aware health-score table over authorized Spine health_score records only; band distribution and average are computed only from scored records, and unscored records are disclosed by count, never assigned a fabricated score.",
    receivingAdapter: "account-success.account-health",
    readQuery: "projection.account-success.account-health",
    governedCommands: ["cs.account.propose-health-review"],
    capabilityIds: ["cs.account-health.read", "cs.account.health-review.propose"],
    canvasBlockIds: [
      "cs.account-health.summary",
      "cs.account-health.table",
      "cs.account-health.continuity",
    ],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "account-success.account-health.authorized-dashboard",
  },
  {
    projectionId: "account-success",
    host: "account-success.spineworkspace.com",
    viewId: "success-plans",
    viewKind: "canvas",
    viewEntity: "success_plan",
    entityKinds: ["success_plan"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/account-success/views/success-plans-view.tsx",
      sourceExport: "SuccessPlansView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor success-plan tracker into a status-grouped canvas over authorized Spine success_plan records only; plans without a status are grouped under a disclosed Unspecified column, and initiative/risk/objective counts render only when the authorized metadata carries them.",
    receivingAdapter: "account-success.success-plans",
    readQuery: "projection.account-success.success-plans",
    governedCommands: ["cs.success-plan.propose-update"],
    capabilityIds: ["cs.success-plans.read", "cs.success-plan.update.propose"],
    canvasBlockIds: ["cs.success-plans.board", "cs.success-plans.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "account-success.success-plans.authorized-canvas",
  },
  {
    projectionId: "account-success",
    host: "account-success.spineworkspace.com",
    viewId: "risk-register",
    viewKind: "table",
    viewEntity: "risk",
    entityKinds: ["risk"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/account-success/views/risk-register-view.tsx",
      sourceExport: "RiskRegisterView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor risk register into an evidence-only risk table over authorized Spine risk records; level and score render only from authorized metadata and are never derived from each other, and unscored records are disclosed by count and sorted last.",
    receivingAdapter: "account-success.risk-register",
    readQuery: "projection.account-success.risk-register",
    governedCommands: ["cs.risk.propose-mitigation"],
    capabilityIds: ["cs.risk-register.read", "cs.risk.mitigation.propose"],
    canvasBlockIds: ["cs.risk-register.table", "cs.risk-register.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "account-success.risk-register.authorized-table",
  },
  {
    projectionId: "account-success",
    host: "account-success.spineworkspace.com",
    viewId: "engagement-log",
    viewKind: "feed",
    viewEntity: "engagement",
    entityKinds: ["engagement"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/account-success/views/engagement-log-view.tsx",
      sourceExport: "EngagementLogView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor engagement timeline into a chronological feed over authorized Spine engagement records; engagements without timestamps sort last under a disclosed count, and missing channel or source renders as unavailable rather than inferred.",
    receivingAdapter: "account-success.engagement-log",
    readQuery: "projection.account-success.engagement-log",
    governedCommands: ["cs.engagement.propose-log"],
    capabilityIds: ["cs.engagement-log.read", "cs.engagement.log.propose"],
    canvasBlockIds: ["cs.engagement-log.feed", "cs.engagement-log.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "account-success.engagement-log.authorized-feed",
  },
  {
    projectionId: "account-success",
    host: "account-success.spineworkspace.com",
    viewId: "meetings",
    viewKind: "table",
    viewEntity: "meeting",
    entityKinds: ["meeting"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/account-success/meetings-view.tsx",
      sourceExport: "MeetingsView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor meetings surface into a chronological table over authorized Spine meeting records; meetings without a start time sort last under a disclosed count, and participant counts and artifact flags render only when authorized metadata carries them.",
    receivingAdapter: "account-success.meetings",
    readQuery: "projection.account-success.meetings",
    governedCommands: ["cs.meeting.propose-schedule"],
    capabilityIds: ["cs.meetings.read", "cs.meeting.schedule.propose"],
    canvasBlockIds: ["cs.meetings.table", "cs.meetings.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "account-success.meetings.authorized-table",
  },
  {
    projectionId: "account-success",
    host: "account-success.spineworkspace.com",
    viewId: "calendar",
    viewKind: "calendar",
    viewEntity: "event",
    entityKinds: ["event"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/account-success/csm-calendar.tsx",
      sourceExport: "CSMCalendarView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor CSM calendar into a day-grouped agenda over authorized Spine event records; events without a scheduled date group under a disclosed Unscheduled section, and clock time renders only when the authorized value carries time precision.",
    receivingAdapter: "account-success.calendar",
    readQuery: "projection.account-success.calendar",
    governedCommands: ["cs.event.propose-schedule"],
    capabilityIds: ["cs.calendar.read", "cs.event.schedule.propose"],
    canvasBlockIds: ["cs.calendar.agenda", "cs.calendar.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "account-success.calendar.authorized-agenda",
  },
  {
    projectionId: "account-success",
    host: "account-success.spineworkspace.com",
    viewId: "cs-today",
    viewKind: "dashboard",
    viewEntity: "account",
    entityKinds: [
      "account",
      "renewal",
      "risk",
      "task",
      "meeting",
      "engagement",
      "outcome",
      "insight",
    ],
    payloadContract: {
      primaryKind: "account",
      allowedKinds: [
        "account",
        "renewal",
        "risk",
        "task",
        "meeting",
        "engagement",
        "outcome",
        "insight",
      ],
    },
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/account-success/views/cs-today-view.tsx",
      sourceExport: "CSTodayView",
    },
    decision: "Adapt",
    rationale:
      "Evolve the CS Today surface into the first multi-kind synthesis view: account remains the primary entity while renewals, risks, tasks, meetings, engagements, outcomes, and insights arrive as grouped authorized evidence. The adapter may only filter, count, and rank authorized records — critical risks require verbatim severity, renewals require authorized future dates, open tasks require authorized non-terminal status — never a derived account health, churn, or engagement state.",
    receivingAdapter: "account-success.cs-today",
    readQuery: "projection.account-success.cs-today",
    governedCommands: ["cs.account.propose-engagement"],
    capabilityIds: [
      "cs.cs-today.read",
      "cs.cs-today.synthesis.read",
      "cs.account.engagement.propose",
    ],
    canvasBlockIds: ["cs.cs-today.synthesis", "cs.cs-today.attention", "cs.cs-today.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "account-success.cs-today.authorized-dashboard",
  },
  {
    projectionId: "account-success",
    host: "account-success.spineworkspace.com",
    viewId: "contacts",
    viewKind: "table",
    viewEntity: "contact",
    entityKinds: ["contact"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/account-success/contacts-view.tsx",
      sourceExport: "ContactsView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor stakeholder grid into an authorized contact table over Spine contact records; account association, role, sentiment, and engagement counts render only from authorized metadata — stakeholder importance is never inferred or synthesized.",
    receivingAdapter: "account-success.contacts",
    readQuery: "projection.account-success.contacts",
    governedCommands: ["cs.contact.propose-outreach"],
    capabilityIds: ["cs.contacts.read", "cs.contact.outreach.propose"],
    canvasBlockIds: ["cs.contacts.relationships", "cs.contacts.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "account-success.contacts.authorized-table",
  },
  {
    projectionId: "account-success",
    host: "account-success.spineworkspace.com",
    viewId: "tasks",
    viewKind: "table",
    viewEntity: "task",
    entityKinds: ["task"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/account-success/tasks-view.tsx",
      sourceExport: "TasksView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor task board into an authorized execution table over Spine task records; overdue is asserted only when an authoritative due date has passed and the authorized status confirms the work remains open — completion state is never fabricated.",
    receivingAdapter: "account-success.tasks",
    readQuery: "projection.account-success.tasks",
    governedCommands: ["cs.task.propose-update"],
    capabilityIds: ["cs.tasks.read", "cs.task.update.propose"],
    canvasBlockIds: ["cs.tasks.execution", "cs.tasks.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "account-success.tasks.authorized-table",
  },
  {
    projectionId: "account-success",
    host: "account-success.spineworkspace.com",
    viewId: "initiatives",
    viewKind: "board",
    viewEntity: "initiative",
    entityKinds: ["initiative"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/account-success/views/initiatives-view.tsx",
      sourceExport: "InitiativesView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor initiatives board into an authorized status-grouped board over Spine initiative records; phase, priority, owner, and target dates render only from authorized metadata and unstatused initiatives group under a disclosed Unspecified column.",
    receivingAdapter: "account-success.initiatives",
    readQuery: "projection.account-success.initiatives",
    governedCommands: ["cs.initiative.propose-update"],
    capabilityIds: ["cs.initiatives.read", "cs.initiative.update.propose"],
    canvasBlockIds: ["cs.initiatives.board", "cs.initiatives.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "account-success.initiatives.authorized-board",
  },
  {
    projectionId: "account-success",
    host: "account-success.spineworkspace.com",
    viewId: "strategic-objectives",
    viewKind: "canvas",
    viewEntity: "objective",
    entityKinds: ["objective"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/account-success/views/strategic-objectives-view.tsx",
      sourceExport: "StrategicObjectivesView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor strategic-objectives surface into an authorized pillar-grouped canvas over Spine objective records; health indicators and progress render verbatim from authorized metadata — health is never derived from progress and progress is never fabricated.",
    receivingAdapter: "account-success.strategic-objectives",
    readQuery: "projection.account-success.strategic-objectives",
    governedCommands: ["cs.objective.propose-update"],
    capabilityIds: ["cs.objectives.read", "cs.objective.update.propose"],
    canvasBlockIds: ["cs.objectives.canvas", "cs.objectives.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "account-success.strategic-objectives.authorized-canvas",
  },
  {
    projectionId: "account-success",
    host: "account-success.spineworkspace.com",
    viewId: "stakeholder-outcomes",
    viewKind: "table",
    viewEntity: "outcome",
    entityKinds: ["outcome"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/account-success/views/stakeholder-outcomes-view.tsx",
      sourceExport: "StakeholderOutcomesView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor stakeholder-outcomes cards into an authorized outcome truth table over Spine outcome records; stakeholder, owner, metric, baseline, target, and actual stay independent verbatim evidence — status is never derived from variance and missing outcome evidence is disclosed, not normalized to zero.",
    receivingAdapter: "account-success.stakeholder-outcomes",
    readQuery: "projection.account-success.stakeholder-outcomes",
    governedCommands: ["cs.outcome.propose-update"],
    capabilityIds: ["cs.stakeholder-outcomes.read", "cs.outcome.update.propose"],
    canvasBlockIds: ["cs.stakeholder-outcomes.table", "cs.stakeholder-outcomes.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "account-success.stakeholder-outcomes.authorized-table",
  },
  {
    projectionId: "account-success",
    host: "account-success.spineworkspace.com",
    viewId: "risk-matrix",
    viewKind: "dashboard",
    viewEntity: "risk",
    entityKinds: ["risk"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/account-success/risk-matrix-view.tsx",
      sourceExport: "RiskMatrixView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor likelihood × impact matrix into an authorized risk distribution over Spine risk records; likelihood and impact remain independent verbatim evidence, severity renders only from an explicitly authorized severity field and is never derived from coordinates, and risks lacking authorized coordinates stay visible outside the matrix.",
    receivingAdapter: "account-success.risk-matrix",
    readQuery: "projection.account-success.risk-matrix",
    governedCommands: ["cs.risk.propose-update"],
    capabilityIds: ["cs.risk-matrix.read", "cs.risk.update.propose"],
    canvasBlockIds: ["cs.risk-matrix.matrix", "cs.risk-matrix.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "account-success.risk-matrix.authorized-dashboard",
  },
  {
    projectionId: "account-success",
    host: "account-success.spineworkspace.com",
    viewId: "insights",
    viewKind: "feed",
    viewEntity: "insight",
    entityKinds: ["insight"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/account-success/views/insights-view.tsx",
      sourceExport: "InsightsView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor AI-insights feed into an authorized insight stream over Spine insight records; insight type, status, generated timestamp, source, confidence, and linked evidence references render verbatim from authorized metadata — an insight is never converted into an action or canonical status, and missing provenance is disclosed rather than synthesized.",
    receivingAdapter: "account-success.insights",
    readQuery: "projection.account-success.insights",
    governedCommands: ["cs.insight.propose-acknowledge"],
    capabilityIds: ["cs.insights.read", "cs.insight.acknowledge.propose"],
    canvasBlockIds: ["cs.insights.feed", "cs.insights.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "account-success.insights.authorized-feed",
  },
  {
    projectionId: "account-success",
    host: "account-success.spineworkspace.com",
    viewId: "dashboard",
    viewKind: "dashboard",
    viewEntity: "account",
    entityKinds: ["account"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/account-success/dashboard.tsx",
      sourceExport: "AccountSuccessDashboard",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor CSM home dashboard into an authorized account overview over Spine account records; aggregation only summarizes values already present in the authorized payload — health bands apply to authorized scores, ARR sums present values, renewal windows use authorized dates — and health, risk, or renewal state is never recomputed from unrelated records.",
    receivingAdapter: "account-success.dashboard",
    readQuery: "projection.account-success.dashboard",
    governedCommands: ["cs.account.propose-update"],
    capabilityIds: ["cs.dashboard.read", "cs.account.update.propose"],
    canvasBlockIds: ["cs.dashboard.summary", "cs.dashboard.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "account-success.dashboard.authorized-dashboard",
  },
  {
    projectionId: "account-success",
    host: "account-success.spineworkspace.com",
    viewId: "accounts",
    viewKind: "table",
    viewEntity: "account",
    entityKinds: ["account"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/account-success/accounts-view.tsx",
      sourceExport: "AccountsView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor accounts portfolio into an authorized account directory over Spine account records; tier, industry, health score, ARR, CSM, and renewal date render verbatim from authorized metadata — portfolio ordering is navigation context, never a derived health or risk state, and missing account evidence is disclosed rather than defaulted.",
    receivingAdapter: "account-success.accounts",
    readQuery: "projection.account-success.accounts",
    governedCommands: ["cs.account.propose-update"],
    capabilityIds: ["cs.accounts.read", "cs.account.update.propose"],
    canvasBlockIds: ["cs.accounts.table", "cs.accounts.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "account-success.accounts.authorized-table",
  },
  {
    projectionId: "account-success",
    host: "account-success.spineworkspace.com",
    viewId: "account-master",
    viewKind: "table",
    viewEntity: "account",
    entityKinds: ["account"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/account-success/views/account-master-view.tsx",
      sourceExport: "AccountMasterView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor account-master table into an authorized operating-record list over Spine account records; contract window, renewal risk level, health trend, change, commercial values, geography, and team roster render verbatim from authorized metadata — the record is never synthesized into a 360 composite and missing business data is disclosed rather than zeroed.",
    receivingAdapter: "account-success.account-master",
    readQuery: "projection.account-success.account-master",
    governedCommands: ["cs.account.propose-update"],
    capabilityIds: ["cs.account-master.read", "cs.account.update.propose"],
    canvasBlockIds: ["cs.account-master.records", "cs.account-master.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "account-success.account-master.authorized-table",
  },
  {
    projectionId: "account-success",
    host: "account-success.spineworkspace.com",
    viewId: "projects",
    viewKind: "board",
    viewEntity: "project",
    entityKinds: ["project"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/account-success/projects-view.tsx",
      sourceExport: "ProjectsView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor projects kanban into an authorized status board over Spine project records; status, owner, dates, progress, priority, and task counts remain independent verbatim evidence — a past-due date is date evidence only and project health is never inferred from lateness, task count, or budget variance.",
    receivingAdapter: "account-success.projects",
    readQuery: "projection.account-success.projects",
    governedCommands: ["cs.project.propose-update"],
    capabilityIds: ["cs.projects.read", "cs.project.update.propose"],
    canvasBlockIds: ["cs.projects.board", "cs.projects.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "account-success.projects.authorized-board",
  },
  {
    projectionId: "account-success",
    host: "account-success.spineworkspace.com",
    viewId: "documents",
    viewKind: "table",
    viewEntity: "document",
    entityKinds: ["document"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/account-success/documents-view.tsx",
      sourceExport: "DocumentsView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor documents table into an authorized artifact table over Spine document records; type, version, source/provider, owner, timestamps, and linked account/project render verbatim from authorized metadata — a document's presence in the view is operational evidence, never proof of knowledge promotion, synchronization, or lifecycle state.",
    receivingAdapter: "account-success.documents",
    readQuery: "projection.account-success.documents",
    governedCommands: ["cs.document.propose-link"],
    capabilityIds: ["cs.documents.read", "cs.document.link.propose"],
    canvasBlockIds: ["cs.documents.table", "cs.documents.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "account-success.documents.authorized-table",
  },
  {
    projectionId: "account-success",
    host: "account-success.spineworkspace.com",
    viewId: "account-team",
    viewKind: "table",
    viewEntity: "team_member",
    entityKinds: ["team_member"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/account-success/views/account-team-view.tsx",
      sourceExport: "AccountTeamView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor account-team surface into an authorized assignment table over Spine team_member records; role, side, title, account linkage, contact channels, and status render verbatim from authorized metadata — the donor's derived champion/engagement classifications are not inherited, and assignment is never inferred into accountability.",
    receivingAdapter: "account-success.account-team",
    readQuery: "projection.account-success.account-team",
    governedCommands: ["cs.team-member.propose-assign"],
    capabilityIds: ["cs.account-team.read", "cs.team-member.assign.propose"],
    canvasBlockIds: ["cs.account-team.table", "cs.account-team.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "account-success.account-team.authorized-table",
  },
  {
    projectionId: "account-success",
    host: "account-success.spineworkspace.com",
    viewId: "people-team",
    viewKind: "table",
    viewEntity: "team_member",
    entityKinds: ["team_member"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/account-success/views/people-team-view.tsx",
      sourceExport: "PeopleTeamView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor people-team workload surface into an authorized roster table over Spine team_member records; role, department, region, verbatim status, assigned accounts, ARR managed, and average health render only when the authorized record carries them — relationship activity is never converted into stakeholder importance and workload counts are per-record evidence, not recomputed aggregates.",
    receivingAdapter: "account-success.people-team",
    readQuery: "projection.account-success.people-team",
    governedCommands: ["cs.team-member.propose-assign"],
    capabilityIds: ["cs.people-team.read", "cs.team-member.assign.propose"],
    canvasBlockIds: ["cs.people-team.table", "cs.people-team.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "account-success.people-team.authorized-table",
  },
  {
    projectionId: "account-success",
    host: "account-success.spineworkspace.com",
    viewId: "intelligence-center",
    viewKind: "dashboard",
    viewEntity: "account",
    entityKinds: ["account", "risk", "insight", "team_member"],
    payloadContract: {
      primaryKind: "account",
      allowedKinds: ["account", "risk", "insight", "team_member"],
    },
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/account-success/views/intelligence-center.tsx",
      sourceExport: "IntelligenceCenter",
    },
    decision: "Adapt",
    rationale:
      "Rebuild the donor intelligence center as the second multi-kind synthesis view: account stays primary while risks, insights, and team_member records arrive as grouped authorized evidence. Rollups disclose coverage (avg over scored, ARR across present values); score distribution is a neutral numeric bucket over explicit authorized scores; open risks require authorized non-terminal status; critical requires verbatim severity — nothing is promoted from correlation.",
    receivingAdapter: "account-success.intelligence-center",
    readQuery: "projection.account-success.intelligence-center",
    governedCommands: ["cs.account.propose-review"],
    capabilityIds: ["cs.intelligence-center.read", "cs.account.review.propose"],
    canvasBlockIds: ["cs.intelligence-center.overview", "cs.intelligence-center.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "account-success.intelligence-center.authorized-dashboard",
  },
  {
    projectionId: "account-success",
    host: "account-success.spineworkspace.com",
    viewId: "business-context",
    viewKind: "canvas",
    viewEntity: "account",
    entityKinds: ["account"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/account-success/views/business-context-view.tsx",
      sourceExport: "BusinessContextView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor business-context cards into an authorized canvas over Spine account records; business model, market position, operating environment, challenges, priorities, digital maturity, IT complexity, cloud strategy, and data classification render verbatim from authorized metadata — maturity is never derived from complexity or challenge counts, and missing context evidence is disclosed, not normalized.",
    receivingAdapter: "account-success.business-context",
    readQuery: "projection.account-success.business-context",
    governedCommands: ["cs.context.propose-update"],
    capabilityIds: ["cs.business-context.read", "cs.context.update.propose"],
    canvasBlockIds: ["cs.business-context.canvas", "cs.business-context.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "account-success.business-context.authorized-canvas",
  },
  {
    projectionId: "account-success",
    host: "account-success.spineworkspace.com",
    viewId: "strategic-account-success",
    viewKind: "canvas",
    viewEntity: "account",
    entityKinds: ["account", "objective", "initiative", "outcome"],
    payloadContract: {
      primaryKind: "account",
      allowedKinds: ["account", "objective", "initiative", "outcome"],
    },
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/account-success/views/strategic-account-success.tsx",
      sourceExport: "StrategicAccountSuccess",
    },
    decision: "Adapt",
    rationale:
      "Rebuild the donor executive view as a multi-kind synthesis surface: account stays primary while objectives, initiatives, and outcomes arrive as grouped authorized evidence. Rollups disclose coverage; the active-status bucket requires verbatim status (never a recomputed retention rate); industry mix is verbatim grouping; initiative posture counts authorized statuses only — no executive KPI is recomputed from raw fields.",
    receivingAdapter: "account-success.strategic-account-success",
    readQuery: "projection.account-success.strategic-account-success",
    governedCommands: ["cs.account.propose-review"],
    capabilityIds: ["cs.strategic-account-success.read", "cs.account.review.propose"],
    canvasBlockIds: ["cs.strategic.overview", "cs.strategic.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "account-success.strategic-account-success.authorized-canvas",
  },
  {
    projectionId: "account-success",
    host: "account-success.spineworkspace.com",
    viewId: "company-growth",
    viewKind: "dashboard",
    viewEntity: "growth_metric",
    entityKinds: ["growth_metric"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/account-success/views/company-growth-view.tsx",
      sourceExport: "CompanyGrowthView",
    },
    decision: "Adapt",
    rationale:
      "Bind the canonical growth_metric surface to authorized metric records only: the donor aggregates ten entity kinds, but the canonical entity is growth_metric, so the adapter renders verbatim metric value, unit, category, period, trend, delta, and source per record — trends are never inferred from values and categories are verbatim groups, never a normalized taxonomy.",
    receivingAdapter: "account-success.company-growth",
    readQuery: "projection.account-success.company-growth",
    governedCommands: ["cs.metric.propose-review"],
    capabilityIds: ["cs.company-growth.read", "cs.metric.review.propose"],
    canvasBlockIds: ["cs.company-growth.board", "cs.company-growth.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "account-success.company-growth.authorized-dashboard",
  },
  {
    projectionId: "account-success",
    host: "account-success.spineworkspace.com",
    viewId: "value-streams",
    viewKind: "dashboard",
    viewEntity: "value_stream",
    entityKinds: ["value_stream"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/account-success/views/value-streams-view.tsx",
      sourceExport: "ValueStreamsView",
    },
    decision: "Adapt",
    rationale:
      "Normalize the donor value-streams surface into an authorized evidence table over Spine value_stream records; cycle-time baseline, current, and target stay independent verbatim columns and the reduction percentage renders only when authorized — never recomputed from hour fields; risk level and satisfaction impact render verbatim; linkage counts disclose presence only.",
    receivingAdapter: "account-success.value-streams",
    readQuery: "projection.account-success.value-streams",
    governedCommands: ["cs.value-stream.propose-update"],
    capabilityIds: ["cs.value-streams.read", "cs.value-stream.update.propose"],
    canvasBlockIds: ["cs.value-streams.table", "cs.value-streams.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "account-success.value-streams.authorized-table",
  },
  {
    projectionId: "account-success",
    host: "account-success.spineworkspace.com",
    viewId: "cs-accounts-hub",
    viewKind: "table",
    viewEntity: "account",
    entityKinds: ["account"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/account-success/views/cs-accounts-view.tsx",
      sourceExport: "CSAccountsView",
    },
    decision: "Adapt",
    rationale:
      "Adapt the donor CS accounts hub into an authorized portfolio table over Spine account records; segment, CSM, ARR, health score, verbatim status, renewal date, and last-touch render only from authorized metadata, the at-risk KPI counts explicit authorized statuses only, and renewals inside 90 days require authorized future dates — health banding and engagement recency are never inferred.",
    receivingAdapter: "account-success.cs-accounts-hub",
    readQuery: "projection.account-success.cs-accounts-hub",
    governedCommands: ["cs.account.propose-update"],
    capabilityIds: ["cs.accounts-hub.read", "cs.account.update.propose"],
    canvasBlockIds: ["cs.accounts-hub.records", "cs.accounts-hub.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "account-success.cs-accounts-hub.authorized-table",
  },
  {
    projectionId: "account-success",
    host: "account-success.spineworkspace.com",
    viewId: "cs-account-detail",
    viewKind: "dashboard",
    viewEntity: "account",
    entityKinds: ["account"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/account-success/views/cs-account-detail-view.tsx",
      sourceExport: "CSAccountDetailView",
    },
    decision: "Adapt",
    rationale:
      "The pinned donor is a placeholder stub with no vocabulary to preserve; the adapter therefore renders canonical account evidence only — identity, commercial, health-score, renewal, and last-touch fields verbatim per record — and never synthesizes a 360 composite (that role stays with the preserved account-360 reference surface).",
    receivingAdapter: "account-success.cs-account-detail",
    readQuery: "projection.account-success.cs-account-detail",
    governedCommands: ["cs.account.propose-update"],
    capabilityIds: ["cs.account-detail.read", "cs.account.update.propose"],
    canvasBlockIds: ["cs.account-detail.records", "cs.account-detail.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "account-success.cs-account-detail.authorized-dashboard",
  },
  {
    projectionId: "account-success",
    host: "account-success.spineworkspace.com",
    viewId: "cs-contacts",
    viewKind: "table",
    viewEntity: "contact",
    entityKinds: ["contact"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/account-success/views/cs-contacts-view.tsx",
      sourceExport: "CSContactsView",
    },
    decision: "Adapt",
    rationale:
      "The pinned donor is a placeholder stub with no vocabulary to preserve; the canonical table/contact contract matches the reviewed contacts adapter exactly, so this view binds to that adapter rather than duplicating it — authorized contact evidence renders verbatim and missing fields disclose as unavailable.",
    receivingAdapter: "account-success.contacts",
    readQuery: "projection.account-success.cs-contacts",
    governedCommands: ["cs.contact.propose-update"],
    capabilityIds: ["cs.contacts.read", "cs.contact.update.propose"],
    canvasBlockIds: ["cs.contacts.records", "cs.contacts.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "account-success.cs-contacts.authorized-table",
  },
  {
    projectionId: "account-success",
    host: "account-success.spineworkspace.com",
    viewId: "cs-meetings",
    viewKind: "table",
    viewEntity: "meeting",
    entityKinds: ["meeting"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/account-success/views/cs-meetings-view.tsx",
      sourceExport: "CSMeetingsView",
    },
    decision: "Adapt",
    rationale:
      "The pinned donor is a placeholder stub with no vocabulary to preserve; the canonical table/meeting contract matches the reviewed meetings adapter exactly, so this view binds to that adapter rather than duplicating it — authorized meeting evidence renders verbatim and missing fields disclose as unavailable.",
    receivingAdapter: "account-success.meetings",
    readQuery: "projection.account-success.cs-meetings",
    governedCommands: ["cs.meeting.propose-update"],
    capabilityIds: ["cs.meetings.read", "cs.meeting.update.propose"],
    canvasBlockIds: ["cs.meetings.records", "cs.meetings.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "account-success.cs-meetings.authorized-table",
  },
  {
    projectionId: "account-success",
    host: "account-success.spineworkspace.com",
    viewId: "task-manager",
    viewKind: "table",
    viewEntity: "task",
    entityKinds: ["task"],
    donor: {
      repository: "spineworkspace/iw-spine-network-mcp",
      commit: "a21b905df2aadddca2d3f88b4d8b5a48ba985dbb",
      sourcePath: "components/l1/account-success/views/task-manager-view.tsx",
      sourceExport: "TaskManagerView",
    },
    decision: "Adapt",
    rationale:
      "Adapt the donor task manager into an authorized linkage table over Spine task records; status and priority render verbatim (priority ranks the authorized ladder only — never inferred from dates or status), linked risk/initiative/objective/metric and source/external-task references render as authorized metadata, and missing linkage or status is disclosed rather than treated as unlinked or open.",
    receivingAdapter: "account-success.task-manager",
    readQuery: "projection.account-success.task-manager",
    governedCommands: ["cs.task.propose-update"],
    capabilityIds: ["cs.task-manager.read", "cs.task.update.propose"],
    canvasBlockIds: ["cs.task-manager.records", "cs.task-manager.continuity"],
    contextualActionPlacements: ["section", "record", "selection", "signal", "proposal"],
    acceptanceTest: "account-success.task-manager.authorized-table",
  },
] as const;

export function donorRuntimeBindingKey(binding: ExpectedDonorRuntimeBinding): string {
  return `${binding.projectionId}/${binding.viewId}`;
}

function requireNonEmptyStrings(values: readonly string[], field: string, key: string): void {
  if (values.length === 0 || values.some((value) => value.trim().length === 0)) {
    throw new Error(`${key} requires non-empty ${field}`);
  }
}

function validateDonorRuntimeBinding(binding: DonorRuntimeBinding): void {
  const key = donorRuntimeBindingKey(binding);
  if (!/^[0-9a-f]{40}$/.test(binding.donor.commit)) {
    throw new Error(`${key} donor commit must be an exact lowercase 40-character commit SHA`);
  }
  for (const [field, value] of [
    ["host", binding.host],
    ["view entity", binding.viewEntity],
    ["donor repository", binding.donor.repository],
    ["donor source path", binding.donor.sourcePath],
    ["donor source export", binding.donor.sourceExport],
    ["rationale", binding.rationale],
    ["read query", binding.readQuery],
    ["acceptance test", binding.acceptanceTest],
  ] as const) {
    if (value.trim().length === 0) throw new Error(`${key} requires ${field}`);
  }
  requireNonEmptyStrings(binding.entityKinds, "entity kinds", key);
  requireNonEmptyStrings(binding.governedCommands, "governed commands", key);
  requireNonEmptyStrings(binding.capabilityIds, "capability ids", key);
  requireNonEmptyStrings(binding.canvasBlockIds, "canvas block ids", key);
  requireNonEmptyStrings(binding.contextualActionPlacements, "contextual action placements", key);
  if (!binding.entityKinds.includes(binding.viewEntity)) {
    throw new Error(`${key} entity kinds must include its canonical view entity`);
  }
  if (binding.payloadContract !== undefined) {
    const { primaryKind, allowedKinds } = binding.payloadContract;
    if (primaryKind !== binding.viewEntity) {
      throw new Error(`${key} synthesis primary kind must equal its canonical view entity`);
    }
    if (allowedKinds.length === 0 || !allowedKinds.includes(primaryKind)) {
      throw new Error(`${key} synthesis allowed kinds must include the primary kind`);
    }
    const declared = new Set(binding.entityKinds);
    if (allowedKinds.length !== declared.size || allowedKinds.some((kind) => !declared.has(kind))) {
      throw new Error(`${key} synthesis allowed kinds must equal the declared entity kinds`);
    }
  }
  if (!isDonorRuntimeAdapterId(binding.receivingAdapter)) {
    throw new Error(`${key} references an unknown receiving adapter`);
  }
  if (!binding.readQuery.startsWith(`projection.${binding.projectionId}.`)) {
    throw new Error(`${key} read query must remain inside its canonical projection`);
  }
}

export function compileDonorRuntimeBindings(
  bindings: readonly DonorRuntimeBinding[],
  expected: readonly ExpectedDonorRuntimeBinding[]
): ReadonlyMap<string, DonorRuntimeBinding> {
  const compiled = new Map<string, DonorRuntimeBinding>();
  for (const binding of bindings) {
    const canonical = withCanonicalDonorSourcePath(binding);
    validateDonorRuntimeBinding(canonical);
    const key = donorRuntimeBindingKey(canonical);
    if (compiled.has(key)) throw new Error(`Duplicate donor runtime binding: ${key}`);
    compiled.set(key, canonical);
  }

  const expectedKeys = new Set(expected.map(donorRuntimeBindingKey));
  for (const key of compiled.keys()) {
    if (!expectedKeys.has(key)) throw new Error(`Extra donor runtime binding: ${key}`);
  }
  for (const key of expectedKeys) {
    if (!compiled.has(key)) throw new Error(`Missing donor runtime binding: ${key}`);
  }
  for (const expectation of expected) {
    const key = donorRuntimeBindingKey(expectation);
    const binding = compiled.get(key);
    if (!binding) continue;
    if (expectation.host && binding.host !== expectation.host) {
      throw new Error(`${key} binding host does not match the canonical projection`);
    }
    if (expectation.viewKind && binding.viewKind !== expectation.viewKind) {
      throw new Error(`${key} binding kind does not match the canonical view`);
    }
    if (expectation.viewEntity && binding.viewEntity !== expectation.viewEntity) {
      throw new Error(`${key} binding entity does not match the canonical view`);
    }
  }
  return compiled;
}

const salesManifest = getProjection("sales");
const reviewedSalesViews = REVIEWED_SALES_VIEW_IDS.map((viewId) => {
  const view = salesManifest.views.find((candidate) => candidate.id === viewId);
  if (!view) throw new Error(`Reviewed Sales view is not in the canonical manifest: ${viewId}`);
  return {
    projectionId: "sales" as const,
    viewId,
    host: `${salesManifest.host}.spineworkspace.com`,
    viewKind: view.kind,
    viewEntity: view.entity,
  };
});

const supportManifest = getProjection("support");
const reviewedSupportViews = REVIEWED_SUPPORT_VIEW_IDS.map((viewId) => {
  const view = supportManifest.views.find((candidate) => candidate.id === viewId);
  if (!view) throw new Error(`Reviewed Support view is not in the canonical manifest: ${viewId}`);
  return {
    projectionId: "support" as const,
    viewId,
    host: `${supportManifest.host}.spineworkspace.com`,
    viewKind: view.kind,
    viewEntity: view.entity,
  };
});

const marketingManifest = getProjection("marketing");
const reviewedMarketingViews = REVIEWED_MARKETING_VIEW_IDS.map((viewId) => {
  const view = marketingManifest.views.find((candidate) => candidate.id === viewId);
  if (!view) throw new Error(`Reviewed Marketing view is not in the canonical manifest: ${viewId}`);
  return {
    projectionId: "marketing" as const,
    viewId,
    host: `${marketingManifest.host}.spineworkspace.com`,
    viewKind: view.kind,
    viewEntity: view.entity,
  };
});

const financeManifest = getProjection("finance");
const reviewedFinanceViews = REVIEWED_FINANCE_VIEW_IDS.map((viewId) => {
  const view = financeManifest.views.find((candidate) => candidate.id === viewId);
  if (!view) throw new Error(`Reviewed Finance view is not in the canonical manifest: ${viewId}`);
  return {
    projectionId: "finance" as const,
    viewId,
    host: `${financeManifest.host}.spineworkspace.com`,
    viewKind: view.kind,
    viewEntity: view.entity,
  };
});

const accountSuccessManifest = getProjection("account-success");
const reviewedAccountSuccessViews = REVIEWED_ACCOUNT_SUCCESS_VIEW_IDS.map((viewId) => {
  const view = accountSuccessManifest.views.find((candidate) => candidate.id === viewId);
  if (!view)
    throw new Error(`Reviewed Account Success view is not in the canonical manifest: ${viewId}`);
  return {
    projectionId: "account-success" as const,
    viewId,
    host: `${accountSuccessManifest.host}.spineworkspace.com`,
    viewKind: view.kind,
    viewEntity: view.entity,
  };
});

const productEngineeringManifest = getProjection("productengineering");
const reviewedProductEngineeringViews = REVIEWED_PRODUCT_ENGINEERING_VIEW_IDS.map((viewId) => {
  const view = productEngineeringManifest.views.find((candidate) => candidate.id === viewId);
  if (!view)
    throw new Error(
      `Reviewed Product Engineering view is not in the canonical manifest: ${viewId}`
    );
  return {
    projectionId: "productengineering" as const,
    viewId,
    host: `${productEngineeringManifest.host}.spineworkspace.com`,
    viewKind: view.kind,
    viewEntity: view.entity,
  };
});

const revopsManifest = getProjection("revops");
const reviewedRevopsViews = REVIEWED_REVOPS_VIEW_IDS.map((viewId) => {
  const view = revopsManifest.views.find((candidate) => candidate.id === viewId);
  if (!view) throw new Error(`Reviewed RevOps view is not in the canonical manifest: ${viewId}`);
  return {
    projectionId: "revops" as const,
    viewId,
    host: `${revopsManifest.host}.spineworkspace.com`,
    viewKind: view.kind,
    viewEntity: view.entity,
  };
});

const contentManifest = getProjection("content");
const reviewedContentViews = REVIEWED_CONTENT_VIEW_IDS.map((viewId) => {
  const view = contentManifest.views.find((candidate) => candidate.id === viewId);
  if (!view) throw new Error(`Reviewed Content view is not in the canonical manifest: ${viewId}`);
  return {
    projectionId: "content" as const,
    viewId,
    host: `${contentManifest.host}.spineworkspace.com`,
    viewKind: view.kind,
    viewEntity: view.entity,
  };
});

const personalManifest = getProjection("personal");
const reviewedPersonalViews = REVIEWED_PERSONAL_VIEW_IDS.map((viewId) => {
  const view = personalManifest.views.find((candidate) => candidate.id === viewId);
  if (!view) throw new Error(`Reviewed Personal view is not in the canonical manifest: ${viewId}`);
  return {
    projectionId: "personal" as const,
    viewId,
    host: `${personalManifest.host}.spineworkspace.com`,
    viewKind: view.kind,
    viewEntity: view.entity,
  };
});

const humanresourcesManifest = getProjection("humanresources");
const reviewedHumanresourcesViews = REVIEWED_HUMANRESOURCES_VIEW_IDS.map((viewId) => {
  const view = humanresourcesManifest.views.find((candidate) => candidate.id === viewId);
  if (!view)
    throw new Error(`Reviewed Human Resources view is not in the canonical manifest: ${viewId}`);
  return {
    projectionId: "humanresources" as const,
    viewId,
    host: `${humanresourcesManifest.host}.spineworkspace.com`,
    viewKind: view.kind,
    viewEntity: view.entity,
  };
});

const legalManifest = getProjection("legal");
const reviewedLegalViews = REVIEWED_LEGAL_VIEW_IDS.map((viewId) => {
  const view = legalManifest.views.find((candidate) => candidate.id === viewId);
  if (!view) throw new Error(`Reviewed Legal view is not in the canonical manifest: ${viewId}`);
  return {
    projectionId: "legal" as const,
    viewId,
    host: `${legalManifest.host}.spineworkspace.com`,
    viewKind: view.kind,
    viewEntity: view.entity,
  };
});

const productManifest = getProjection("product");
const reviewedProductViews = REVIEWED_PRODUCT_VIEW_IDS.map((viewId) => {
  const view = productManifest.views.find((candidate) => candidate.id === viewId);
  if (!view) throw new Error(`Reviewed Product view is not in the canonical manifest: ${viewId}`);
  return {
    projectionId: "product" as const,
    viewId,
    host: `${productManifest.host}.spineworkspace.com`,
    viewKind: view.kind,
    viewEntity: view.entity,
  };
});

const operationsManifest = getProjection("operations");
const reviewedOperationsViews = REVIEWED_OPERATIONS_VIEW_IDS.map((viewId) => {
  const view = operationsManifest.views.find((candidate) => candidate.id === viewId);
  if (!view)
    throw new Error(`Reviewed Operations view is not in the canonical manifest: ${viewId}`);
  return {
    projectionId: "operations" as const,
    viewId,
    host: `${operationsManifest.host}.spineworkspace.com`,
    viewKind: view.kind,
    viewEntity: view.entity,
  };
});

const campaignsManifest = getProjection("campaigns");
const reviewedCampaignsViews = REVIEWED_CAMPAIGNS_VIEW_IDS.map((viewId) => {
  const view = campaignsManifest.views.find((candidate) => candidate.id === viewId);
  if (!view) throw new Error(`Reviewed Campaigns view is not in the canonical manifest: ${viewId}`);
  return {
    projectionId: "campaigns" as const,
    viewId,
    host: `${campaignsManifest.host}.spineworkspace.com`,
    viewKind: view.kind,
    viewEntity: view.entity,
  };
});

const knowledgeManagementManifest = getProjection("knowledge-management");
const reviewedKnowledgeManagementViews = REVIEWED_KNOWLEDGE_MANAGEMENT_VIEW_IDS.map((viewId) => {
  const view = knowledgeManagementManifest.views.find((candidate) => candidate.id === viewId);
  if (!view)
    throw new Error(
      `Reviewed Knowledge Management view is not in the canonical manifest: ${viewId}`
    );
  return {
    projectionId: "knowledge-management" as const,
    viewId,
    host: `${knowledgeManagementManifest.host}.spineworkspace.com`,
    viewKind: view.kind,
    viewEntity: view.entity,
  };
});

const businessIntelligenceManifest = getProjection("business-intelligence");
const reviewedBusinessIntelligenceViews = REVIEWED_BUSINESS_INTELLIGENCE_VIEW_IDS.map((viewId) => {
  const view = businessIntelligenceManifest.views.find((candidate) => candidate.id === viewId);
  if (!view)
    throw new Error(
      `Reviewed Business Intelligence view is not in the canonical manifest: ${viewId}`
    );
  return {
    projectionId: "business-intelligence" as const,
    viewId,
    host: `${businessIntelligenceManifest.host}.spineworkspace.com`,
    viewKind: view.kind,
    viewEntity: view.entity,
  };
});

const opsManifest = getProjection("ops");
const reviewedOpsViews = REVIEWED_OPS_VIEW_IDS.map((viewId) => {
  const view = opsManifest.views.find((candidate) => candidate.id === viewId);
  if (!view) throw new Error(`Reviewed Ops view is not in the canonical manifest: ${viewId}`);
  return {
    projectionId: "ops" as const,
    viewId,
    host: `${opsManifest.host}.spineworkspace.com`,
    viewKind: view.kind,
    viewEntity: view.entity,
  };
});

const brandstoreManifest = getProjection("brandstore");
const reviewedBrandstoreViews = REVIEWED_BRANDSTORE_VIEW_IDS.map((viewId) => {
  const view = brandstoreManifest.views.find((candidate) => candidate.id === viewId);
  if (!view)
    throw new Error(`Reviewed Brandstore view is not in the canonical manifest: ${viewId}`);
  return {
    projectionId: "brandstore" as const,
    viewId,
    host: `${brandstoreManifest.host}.spineworkspace.com`,
    viewKind: view.kind,
    viewEntity: view.entity,
  };
});

const founderManifest = getProjection("founder");
const reviewedFounderViews = REVIEWED_FOUNDER_VIEW_IDS.map((viewId) => {
  const view = founderManifest.views.find((candidate) => candidate.id === viewId);
  if (!view) throw new Error(`Reviewed Founder view is not in the canonical manifest: ${viewId}`);
  return {
    projectionId: "founder" as const,
    viewId,
    host: `${founderManifest.host}.spineworkspace.com`,
    viewKind: view.kind,
    viewEntity: view.entity,
  };
});

const bookOfRecordsManifest = getProjection("book-of-records");
const reviewedBookOfRecordsViews = REVIEWED_BOOK_OF_RECORDS_VIEW_IDS.map((viewId) => {
  const view = bookOfRecordsManifest.views.find((candidate) => candidate.id === viewId);
  if (!view)
    throw new Error(`Reviewed Book-of-Records view is not in the canonical manifest: ${viewId}`);
  return {
    projectionId: "book-of-records" as const,
    viewId,
    host: `${bookOfRecordsManifest.host}.spineworkspace.com`,
    viewKind: view.kind,
    viewEntity: view.entity,
  };
});

const technicalAccountSuccessManifest = getProjection("technical-account-success");
const reviewedTechnicalAccountSuccessViews = REVIEWED_TECHNICAL_ACCOUNT_SUCCESS_VIEW_IDS.map(
  (viewId) => {
    const view = technicalAccountSuccessManifest.views.find((candidate) => candidate.id === viewId);
    if (!view)
      throw new Error(
        `Reviewed Technical-Account-Success view is not in the canonical manifest: ${viewId}`
      );
    return {
      projectionId: "technical-account-success" as const,
      viewId,
      host: `${technicalAccountSuccessManifest.host}.spineworkspace.com`,
      viewKind: view.kind,
      viewEntity: view.entity,
    };
  }
);

const BINDING_MAP = compileDonorRuntimeBindings(
  [
    ...SALES_DONOR_RUNTIME_BINDINGS,
    ...SUPPORT_DONOR_RUNTIME_BINDINGS,
    ...MARKETING_DONOR_RUNTIME_BINDINGS,
    ...FINANCE_DONOR_RUNTIME_BINDINGS,
    ...PRODUCT_ENGINEERING_DONOR_RUNTIME_BINDINGS,
    ...REVOPS_DONOR_RUNTIME_BINDINGS,
    ...CONTENT_DONOR_RUNTIME_BINDINGS,
    ...PERSONAL_DONOR_RUNTIME_BINDINGS,
    ...HUMANRESOURCES_DONOR_RUNTIME_BINDINGS,
    ...LEGAL_DONOR_RUNTIME_BINDINGS,
    ...PRODUCT_DONOR_RUNTIME_BINDINGS,
    ...OPERATIONS_DONOR_RUNTIME_BINDINGS,
    ...CAMPAIGNS_DONOR_RUNTIME_BINDINGS,
    ...KNOWLEDGE_MANAGEMENT_DONOR_RUNTIME_BINDINGS,
    ...BUSINESS_INTELLIGENCE_DONOR_RUNTIME_BINDINGS,
    ...OPS_DONOR_RUNTIME_BINDINGS,
    ...BRANDSTORE_DONOR_RUNTIME_BINDINGS,
    ...FOUNDER_DONOR_RUNTIME_BINDINGS,
    ...BOOK_OF_RECORDS_DONOR_RUNTIME_BINDINGS,
    ...TECHNICAL_ACCOUNT_SUCCESS_DONOR_RUNTIME_BINDINGS,
    ...ACCOUNT_SUCCESS_DONOR_RUNTIME_BINDINGS,
  ],
  [
    ...reviewedSalesViews,
    ...reviewedSupportViews,
    ...reviewedMarketingViews,
    ...reviewedFinanceViews,
    ...reviewedProductEngineeringViews,
    ...reviewedRevopsViews,
    ...reviewedContentViews,
    ...reviewedPersonalViews,
    ...reviewedHumanresourcesViews,
    ...reviewedLegalViews,
    ...reviewedProductViews,
    ...reviewedOperationsViews,
    ...reviewedCampaignsViews,
    ...reviewedKnowledgeManagementViews,
    ...reviewedBusinessIntelligenceViews,
    ...reviewedOpsViews,
    ...reviewedBrandstoreViews,
    ...reviewedFounderViews,
    ...reviewedBookOfRecordsViews,
    ...reviewedTechnicalAccountSuccessViews,
    ...reviewedAccountSuccessViews,
  ]
);

export function getDonorRuntimeBinding(
  projectionId: string,
  viewId: string
): DonorRuntimeBinding | null {
  return BINDING_MAP.get(`${projectionId}/${viewId}`) ?? null;
}
