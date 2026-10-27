/**
 * Pixel-reviewed, existing apps/web captures. This describes images, not release
 * readiness. No sample records are generated here. Dimensions were read from
 * the original WebP files with Pillow on 2026-10-27.
 *
 * The legacy catalog's capture revision/timestamp manifest is not in this
 * checkout. Preserve that uncertainty rather than dating images from mtimes,
 * data displayed in a screen, or a filename. Re-capture against the current
 * seeded demo before treating these as current product evidence.
 */
export type DemoCaptureDomainId =
  | "account-success"
  | "technical-account-success"
  | "sales"
  | "revops"
  | "marketing"
  | "content"
  | "service"
  | "support"
  | "productengineering"
  | "finance"
  | "humanresources"
  | "legal"
  | "founderops"
  | "operations"
  | "personal"
  | "ops";

/** `ready` means usable as a labelled historical demo image, never live proof. */
export type DemoCaptureStatus = "ready" | "limited" | "empty" | "rejected";
export type DemoCaptureScope = "domain-view" | "readiness-only" | "generic-layout";

export interface DemoCaptureImage {
  readonly src: string;
  readonly width: number;
  readonly height: number;
  readonly viewport: { readonly width: number; readonly height: number };
  readonly status: DemoCaptureStatus;
  readonly note?: string;
}

export interface DemoCapture {
  readonly id: string;
  readonly domainId: DemoCaptureDomainId;
  readonly title: string;
  /** Historical route captured in apps/web; not a marketing/auth destination. */
  readonly route: string;
  readonly desktop: DemoCaptureImage;
  readonly mobile?: DemoCaptureImage;
  readonly status: DemoCaptureStatus;
  readonly scope: DemoCaptureScope;
  readonly label: string;
  readonly caption: string;
  readonly alt: string;
  readonly visibleFields: readonly string[];
  readonly limitations: readonly string[];
  readonly source: {
    readonly application: "apps/web";
    readonly kind: "local-application-capture";
    readonly data: "QA fixtures and application sample state";
    readonly capturedAt: string | null;
    readonly applicationRevision: string | null;
    readonly documentedBatchDate: string | null;
    readonly dateNote: string;
    readonly reviewedOn: string;
    readonly references: readonly string[];
  };
}

export interface DemoCaptureDomain {
  readonly id: DemoCaptureDomainId;
  readonly title: string;
  readonly status: DemoCaptureStatus | "missing";
  readonly captureIds: readonly string[];
  readonly refreshNeeded: true;
  readonly note: string;
}

export const DEMO_CAPTURE_LABEL = "Actual Workbench · Demo data";
export const DEMO_CAPTURE_DISCLOSURE =
  "Historical application captures with sample data, not live customer data or verified execution.";

const legacySource: DemoCapture["source"] = {
  application: "apps/web",
  kind: "local-application-capture",
  data: "QA fixtures and application sample state",
  capturedAt: null,
  applicationRevision: null,
  documentedBatchDate: "2026-10-13",
  dateNote:
    "Legacy visual review names the October 13 batch; exact capture time and application revision are unknown.",
  reviewedOn: "2026-10-27",
  references: [
    "apps/marketing/lib/workbench-screenshots.ts",
    "apps/marketing/lib/workbench-capture-review.ts",
    "scripts/capture-workbench-library.mjs",
  ],
};

function image(
  path: string,
  status: DemoCaptureStatus,
  mobile = false,
  note?: string
): DemoCaptureImage {
  const width = mobile ? 390 : 1440;
  const height = mobile ? 844 : 900;
  return {
    src: `/images/workbench/${path}.webp`,
    width,
    height,
    viewport: { width, height },
    status,
    ...(note ? { note } : {}),
  };
}

type CaptureInput = Omit<DemoCapture, "desktop" | "mobile" | "label" | "source" | "alt"> & {
  readonly path: string;
  readonly mobilePath?: string;
  readonly mobileStatus?: DemoCaptureStatus;
  readonly mobileNote?: string;
  readonly source?: DemoCapture["source"];
};

function capture({
  path,
  mobilePath,
  mobileStatus,
  mobileNote,
  source = legacySource,
  ...entry
}: CaptureInput): DemoCapture {
  return {
    ...entry,
    desktop: image(path, entry.status),
    ...(mobilePath
      ? { mobile: image(mobilePath, mobileStatus ?? entry.status, true, mobileNote) }
      : {}),
    label: DEMO_CAPTURE_LABEL,
    alt: `${entry.title}, captured from the Workbench with demo data. ${entry.caption}`,
    source,
  };
}

export const DEMO_CAPTURE_MANIFEST: readonly DemoCapture[] = [
  capture({
    id: "account-success-readiness",
    domainId: "account-success",
    title: "Account Overview",
    route: "/workspace/accounts/acme-corp",
    path: "account-success/account-health",
    mobilePath: "account-success/account-health-mobile",
    status: "limited",
    scope: "readiness-only",
    caption: "Account story readiness and three source-coverage rows.",
    visibleFields: [
      "Account story readiness",
      "CRM coverage",
      "Support coverage",
      "Product usage coverage",
    ],
    limitations: [
      "The screen explicitly says cross-domain context is not substantiated and the view is partial.",
      "No account portfolio, renewal risk, Twin proposal or approval state is visible.",
    ],
  }),
  capture({
    id: "technical-account-success-integration-health",
    domainId: "technical-account-success",
    title: "Integration health",
    route: "/workspace/work/technical-account-success/integration-health",
    path: "technical-account-success/integration-health",
    status: "empty",
    scope: "domain-view",
    caption: "Integration health with no records.",
    visibleFields: ["No integration health records"],
    limitations: [
      "Requires a populated demo capture; no connector health or synchronization is demonstrated.",
    ],
  }),
  capture({
    id: "sales-pipeline",
    domainId: "sales",
    title: "Sales Pipeline",
    route: "/workspace/work/salesops/pipeline",
    path: "sales/pipeline",
    mobilePath: "sales/pipeline-mobile",
    mobileStatus: "limited",
    mobileNote:
      "The narrow viewport clips the next stage card and the opportunity table; refresh the mobile layout before featuring this variant.",
    status: "ready",
    scope: "domain-view",
    caption: "Opportunity names, amounts, stages and probabilities alongside stage totals.",
    visibleFields: [
      "Stage totals and counts",
      "Opportunity name",
      "Opportunity ID",
      "Amount",
      "Stage",
      "Probability",
    ],
    limitations: [
      "Owner and close-date cells are unpopulated.",
      "Visible controls do not establish executed actions.",
    ],
  }),
  capture({
    id: "sales-deals",
    domainId: "sales",
    title: "Deal Management",
    route: "/workspace/work/salesops/deals",
    path: "sales/deals",
    status: "limited",
    scope: "domain-view",
    caption: "A sample deal ledger beside a Twin insights panel.",
    visibleFields: [
      "Deal name",
      "Value",
      "Stage and probability",
      "Close date",
      "Owner",
      "Twin Pipeline Insights",
    ],
    limitations: [
      "Dates and insights are historical sample content.",
      "The sample claim that Legal approved redlines is not an independently verified approval or execution receipt.",
    ],
  }),
  capture({
    id: "revops-forecast",
    domainId: "revops",
    title: "Revenue Forecasting",
    route: "/workspace/work/revops/forecast",
    path: "revops/forecast",
    status: "ready",
    scope: "domain-view",
    caption: "Sample quota, closed-won and forecast scenarios with a monthly trend.",
    visibleFields: [
      "Q1 quota",
      "Closed won",
      "Commit forecast",
      "Best case",
      "Forecast breakdown",
      "Gap to quota",
      "Quota coverage",
      "Monthly trend",
    ],
    limitations: ["Forecast figures are sample state, not verified commercial outcomes."],
  }),
  capture({
    id: "revops-dashboard",
    domainId: "revops",
    title: "RevOps Dashboard",
    route: "/workspace/work/revops/dashboard",
    path: "revops/dashboard",
    status: "rejected",
    scope: "domain-view",
    caption: "An incomplete dashboard with invalid top-deal amounts.",
    visibleFields: ["Zero summary indicators", "Empty charts", "Top Open Deals"],
    limitations: [
      "Both top-deal amounts visibly render as $NaNK; exclude from galleries and re-capture after fixing the data mapping.",
    ],
  }),
  capture({
    id: "marketing-dashboard",
    domainId: "marketing",
    title: "Marketing Dashboard",
    route: "/workspace/work/marketing/dashboard",
    path: "marketing/dashboard",
    status: "limited",
    scope: "domain-view",
    caption: "Three named sample campaigns and a campaign-performance chart.",
    visibleFields: [
      "Top Campaigns",
      "Campaign Performance",
      "Zero summary indicators",
      "Empty Lead Generation Trend",
    ],
    limitations: [
      "Lead-generation and summary panels are incomplete; this does not demonstrate attribution or ROI.",
    ],
  }),
  capture({
    id: "marketing-attribution",
    domainId: "marketing",
    title: "Attribution",
    route: "/workspace/work/marketing/attribution",
    path: "marketing/attribution",
    status: "limited",
    scope: "generic-layout",
    caption: "A sample record directory with names, statuses, owners and dates.",
    visibleFields: ["Record name", "Status", "Owner", "Date", "Recent Activity"],
    limitations: [
      "Generic sample records do not show channel attribution, campaign budgets or a verified attribution model.",
      "Recent-activity approval messages are sample content.",
    ],
  }),
  capture({
    id: "content-articles",
    domainId: "content",
    title: "Articles",
    route: "/workspace/work/content/articles",
    path: "content/articles",
    status: "empty",
    scope: "domain-view",
    caption: "The article library with no articles in this slice.",
    visibleFields: ["Article search", "No articles in this slice"],
    limitations: ["Requires populated demo articles; no drafts or author assignments are visible."],
  }),
  capture({
    id: "service-dashboard",
    domainId: "service",
    title: "Services Dashboard",
    route: "/workspace/work/service/dashboard",
    path: "service/dashboard",
    status: "limited",
    scope: "generic-layout",
    caption: "Generic sample activity indicators, a trend chart and recent-activity cards.",
    visibleFields: [
      "Total Active",
      "Needs Attention",
      "Completion Rate",
      "Avg Cycle Time",
      "Performance Trend",
      "Recent Activity",
    ],
    limitations: [
      "No client deliverables or milestones are visible; requires a domain-specific delivery capture.",
      "Approval and activity messages are sample content.",
    ],
  }),
  capture({
    id: "service-sla",
    domainId: "service",
    title: "SLA Dashboard",
    route: "/workspace/work/service/sla-dashboard",
    path: "service/sla",
    status: "limited",
    scope: "generic-layout",
    caption: "Generic sample activity indicators and a performance trend.",
    visibleFields: [
      "Total Active",
      "Needs Attention",
      "Completion Rate",
      "Avg Cycle Time",
      "Performance Trend",
      "Recent Activity",
    ],
    limitations: ["No contractual SLA, client milestone or verified service receipt is visible."],
  }),
  capture({
    id: "support-tickets",
    domainId: "support",
    title: "Support",
    route: "/workspace/work/support/tickets",
    path: "support/tickets",
    status: "empty",
    scope: "domain-view",
    caption: "Ticket filters and an unavailable ticket collection.",
    visibleFields: ["Zero queue counts", "Ticket status filters", "Spine tickets are unavailable"],
    limitations: [
      "Requires a populated demo capture; no incidents or resolution evidence is visible.",
    ],
  }),
  capture({
    id: "productengineering-roadmap",
    domainId: "productengineering",
    title: "Product Roadmap",
    route: "/workspace/work/product-engineering/roadmap",
    path: "product-engineering/roadmap",
    status: "ready",
    scope: "domain-view",
    caption: "Three sample initiative titles and their quarters.",
    visibleFields: ["Initiative title", "Quarter", "Status filter controls"],
    limitations: [
      "Per-item phase, owner and team values are not populated; filter controls do not establish item status.",
    ],
  }),
  capture({
    id: "finance-invoices",
    domainId: "finance",
    title: "Invoices",
    route: "/workspace/work/finance/invoices",
    path: "finance/invoices",
    status: "ready",
    scope: "domain-view",
    caption: "Three sample invoices with customers, rounded amounts, statuses and dates.",
    visibleFields: [
      "Invoice number",
      "Customer",
      "Rounded amount",
      "Status",
      "Due date",
      "Issued date",
    ],
    limitations: ["Displayed amounts are rounded; this is not a verified receivables ledger."],
  }),
  capture({
    id: "finance-dashboard",
    domainId: "finance",
    title: "Finance Operations Control",
    route: "/workspace/work/finance/dashboard",
    path: "finance/dashboard",
    status: "limited",
    scope: "domain-view",
    caption: "Sample finance indicators, an ARR chart and an accounts-payable list.",
    visibleFields: [
      "Annual Recurring Rev",
      "Operating Cash",
      "Monthly Burn Rate",
      "Pending AP Approvals",
      "ARR Growth vs Target",
      "Accounts Payable",
    ],
    limitations: [
      "The screen's real-time wording and approval controls describe sample UI, not live financial data or authorized payments.",
    ],
  }),
  capture({
    id: "humanresources-people",
    domainId: "humanresources",
    title: "Human Resources",
    route: "/workspace/work/humanresources/people",
    path: "humanresources/people",
    status: "empty",
    scope: "domain-view",
    caption: "Empty team, hiring and onboarding sections.",
    visibleFields: [
      "Zero workforce indicators",
      "Team Composition",
      "Hiring Pipeline",
      "Onboarding",
      "Performance Reviews",
      "Team Utilization",
    ],
    limitations: [
      "Requires populated demo people data; no employee profiles, reporting hierarchy or requisitions are visible.",
    ],
  }),
  capture({
    id: "legal-contracts",
    domainId: "legal",
    title: "Legal",
    route: "/workspace/work/legal/contracts",
    path: "legal/contracts",
    status: "empty",
    scope: "domain-view",
    caption: "Contract filters with no contracts in the view.",
    visibleFields: ["Zero contract counts", "Contract status filters", "No contracts in this view"],
    limitations: [
      "Requires populated demo contracts; no agreements, legal approvals or certifications are demonstrated.",
    ],
  }),
  capture({
    id: "founderops-cockpit",
    domainId: "founderops",
    title: "Founder's Cockpit",
    route: "/workspace/work/founderops/founder-ops",
    path: "founderops/cockpit-20261014",
    mobilePath: "founderops/cockpit-20261014-mobile",
    status: "limited",
    scope: "domain-view",
    caption: "Sample revenue and pipeline indicators, top deals and client contacts.",
    visibleFields: [
      "MRR",
      "Pipeline",
      "Clients",
      "Open deals",
      "Task counts",
      "Deal name",
      "Stage",
      "Value",
      "Client contacts",
    ],
    limitations: [
      "The baked-in ChatGPT HOST VERIFIED badge does not establish a verified host connection; refresh before featuring.",
      "Some indicators are zero or unavailable; client-health context is only partially visible.",
    ],
    source: {
      ...legacySource,
      documentedBatchDate: null,
      dateNote:
        "The filename contains 20261014; its exact timestamp and application revision are unverified. The legacy review aliases it to the October 13 cockpit.",
    },
  }),
  capture({
    id: "operations-workflows",
    domainId: "operations",
    title: "Workflows & Automation",
    route: "/workspace/work/bizops/workflows",
    path: "bizops/workflows",
    status: "ready",
    scope: "domain-view",
    caption: "Three named sample workflows with Active or Draft status and manual triggers.",
    visibleFields: [
      "Workflow name",
      "Active or Draft status",
      "Manual trigger",
      "Zero run, success and node counts",
    ],
    limitations: [
      "No execution progress or provider receipt is shown; runs, success and nodes are zero.",
    ],
  }),
];

function domain(
  id: DemoCaptureDomainId,
  title: string,
  status: DemoCaptureDomain["status"],
  note: string
): DemoCaptureDomain {
  return {
    id,
    title,
    status,
    captureIds: DEMO_CAPTURE_MANIFEST.filter((entry) => entry.domainId === id).map(
      (entry) => entry.id
    ),
    refreshNeeded: true,
    note,
  };
}

export const DEMO_CAPTURE_DOMAINS: Readonly<Record<DemoCaptureDomainId, DemoCaptureDomain>> = {
  "account-success": domain(
    "account-success",
    "Account Success",
    "limited",
    "Readiness only. Capture the populated portfolio, renewal context and a real demo Twin review."
  ),
  "technical-account-success": domain(
    "technical-account-success",
    "Technical Account Success",
    "empty",
    "Populate and capture technical accounts and integration health."
  ),
  sales: domain(
    "sales",
    "Sales",
    "ready",
    "Pipeline is usable; refresh against the current demo and populate missing owner/date fields."
  ),
  revops: domain(
    "revops",
    "RevOps",
    "ready",
    "Forecast is usable. Dashboard is rejected for invalid amounts."
  ),
  marketing: domain(
    "marketing",
    "Marketing",
    "limited",
    "Campaign chart/list are populated; refresh incomplete panels and attribution."
  ),
  content: domain("content", "Content", "empty", "Populate and capture the article workflow."),
  service: domain(
    "service",
    "Services",
    "limited",
    "Capture client delivery context instead of generic sample indicators."
  ),
  support: domain("support", "Support", "empty", "Populate and capture the ticket queue."),
  productengineering: domain(
    "productengineering",
    "Product Engineering",
    "ready",
    "Roadmap titles/quarters are usable; populate missing item fields."
  ),
  finance: domain(
    "finance",
    "Finance",
    "ready",
    "Invoice ledger is usable; capture a genuine mobile view."
  ),
  humanresources: domain(
    "humanresources",
    "Human Resources",
    "empty",
    "Populate and capture people and hiring workflows."
  ),
  legal: domain("legal", "Legal", "empty", "Populate and capture the contract workflow."),
  founderops: domain(
    "founderops",
    "Founder Ops",
    "limited",
    "Refresh the real cockpit to remove unsupported host-verification presentation."
  ),
  operations: domain(
    "operations",
    "Business Operations",
    "ready",
    "Workflow list is usable as sample configuration, not execution evidence."
  ),
  personal: domain(
    "personal",
    "Personal",
    "missing",
    "No dedicated usable capture. Do not substitute Founder Ops or another domain."
  ),
  ops: domain(
    "ops",
    "Ops",
    "missing",
    "No reviewed capture. Do not substitute Business Operations."
  ),
};

export function getDemoCapture(id: string): DemoCapture | undefined {
  return DEMO_CAPTURE_MANIFEST.find((entry) => entry.id === id);
}

/** Exact domain lookup: aliases and unknown values must not borrow another view. */
export function getDemoCaptureDomain(domainId?: string): DemoCaptureDomain | undefined {
  return Object.prototype.hasOwnProperty.call(DEMO_CAPTURE_DOMAINS, domainId ?? "")
    ? DEMO_CAPTURE_DOMAINS[domainId as DemoCaptureDomainId]
    : undefined;
}

/** Limited captures require their caption and limitations beside the image. */
export function getDomainDemoCaptures(domainId?: string): readonly DemoCapture[] {
  const entry = getDemoCaptureDomain(domainId);
  return entry
    ? DEMO_CAPTURE_MANIFEST.filter(
        (capture) =>
          capture.domainId === entry.id &&
          (capture.status === "ready" || capture.status === "limited")
      )
    : [];
}

/** Safe default for homepage selection: no empty, limited or rejected images. */
export function getFeaturedDemoCaptures(): readonly DemoCapture[] {
  return DEMO_CAPTURE_MANIFEST.filter((entry) => entry.status === "ready");
}
