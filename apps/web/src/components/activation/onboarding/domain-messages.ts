/**
 * Domain-Specific Onboarding Messages
 *
 * Maps each domain to extraction progress messages (AILoader)
 * and normalizer step labels (WorkplaceLoading).
 *
 * These are user-facing strings only — no entity type names or schema details.
 * The domain key is derived from DEPARTMENT_TO_CONFIG_KEY (lowercase).
 */

// ─── AILoader: Extraction Progress Messages ─────────────────────────────────
// Used by AILoader to show domain-specific messages during Creamy Layer extraction.
// Each domain must have at least 4 messages.

export const DOMAIN_EXTRACTION_MESSAGES: Record<string, string[]> = {
  customer_success: [
    "Extracting account health data...",
    "Mapping customer relationships...",
    "Analyzing renewal timelines...",
    "Building engagement history...",
    "Calculating health score baselines...",
  ],
  revops: [
    "Extracting pipeline data...",
    "Calculating revenue metrics...",
    "Mapping forecast models...",
    "Analyzing attribution touchpoints...",
    "Building quota attainment view...",
  ],
  sales: [
    "Extracting deal pipeline...",
    "Mapping contact relationships...",
    "Analyzing sales sequences...",
    "Building territory coverage...",
    "Scoring competitive intelligence...",
  ],
  marketing: [
    "Extracting campaign data...",
    "Mapping attribution touchpoints...",
    "Analyzing lead funnel...",
    "Building audience segments...",
    "Calculating content performance...",
  ],
  product_engineering: [
    "Extracting sprint data...",
    "Mapping feature roadmap...",
    "Analyzing incident history...",
    "Building release timeline...",
    "Calculating engineering velocity...",
  ],
  finance: [
    "Extracting invoice data...",
    "Mapping budget allocations...",
    "Analyzing revenue recognition...",
    "Building cost center view...",
    "Generating compliance status...",
  ],
  service: [
    "Extracting ticket history...",
    "Analyzing SLA compliance...",
    "Mapping escalation patterns...",
    "Building agent performance view...",
    "Calculating CSAT trends...",
  ],
  procurement: [
    "Extracting vendor contracts...",
    "Mapping spend categories...",
    "Analyzing renewal timelines...",
    "Building savings tracker...",
    "Calculating compliance scores...",
  ],
  it_admin: [
    "Extracting system inventory...",
    "Mapping vulnerability status...",
    "Analyzing certificate expiry...",
    "Building license utilization view...",
    "Generating incident trends...",
  ],
  student_teacher: [
    "Extracting course data...",
    "Mapping student progress...",
    "Analyzing attendance patterns...",
    "Building grade distributions...",
    "Identifying at-risk students...",
  ],
  bizops: [
    "Extracting project data...",
    "Mapping cross-department initiatives...",
    "Analyzing KPI trends...",
    "Building OKR alignment...",
    "Generating operational insights...",
  ],
  personal: [
    "Extracting tasks and notes...",
    "Mapping calendar events...",
    "Analyzing goal progress...",
    "Building daily reflection view...",
  ],
};

// ─── WorkplaceLoading: Normalizer Step Labels ────────────────────────────────
// Used by WorkplaceLoading to show domain-specific progress steps.
// Each domain must have between 3 and 6 steps with non-empty id and label.

export const DOMAIN_NORMALIZER_STEPS: Record<string, Array<{ id: string; label: string }>> = {
  customer_success: [
    { id: "accounts", label: "Building account health model..." },
    { id: "engagements", label: "Mapping engagement history..." },
    { id: "risks", label: "Calculating risk scores..." },
    { id: "insights", label: "Generating customer intelligence..." },
  ],
  revops: [
    { id: "pipeline", label: "Building revenue model..." },
    { id: "forecast", label: "Calculating pipeline coverage..." },
    { id: "attribution", label: "Mapping attribution channels..." },
    { id: "insights", label: "Generating revenue intelligence..." },
  ],
  sales: [
    { id: "pipeline", label: "Building deal pipeline..." },
    { id: "contacts", label: "Mapping contact relationships..." },
    { id: "sequences", label: "Analyzing outreach patterns..." },
    { id: "insights", label: "Generating sales intelligence..." },
  ],
  marketing: [
    { id: "campaigns", label: "Building campaign graph..." },
    { id: "leads", label: "Mapping lead funnel..." },
    { id: "attribution", label: "Calculating attribution models..." },
    { id: "insights", label: "Generating marketing intelligence..." },
  ],
  product_engineering: [
    { id: "sprints", label: "Building sprint velocity..." },
    { id: "roadmap", label: "Mapping feature roadmap..." },
    { id: "incidents", label: "Analyzing incident patterns..." },
    { id: "insights", label: "Generating engineering insights..." },
  ],
  finance: [
    { id: "invoices", label: "Building invoice ledger..." },
    { id: "budgets", label: "Mapping budget allocations..." },
    { id: "compliance", label: "Checking compliance items..." },
    { id: "insights", label: "Generating financial insights..." },
  ],
  service: [
    { id: "tickets", label: "Building ticket queue..." },
    { id: "sla", label: "Calculating SLA compliance..." },
    { id: "agents", label: "Mapping agent performance..." },
    { id: "insights", label: "Generating service intelligence..." },
  ],
  procurement: [
    { id: "vendors", label: "Building vendor registry..." },
    { id: "contracts", label: "Mapping contract renewals..." },
    { id: "spend", label: "Analyzing spend categories..." },
    { id: "insights", label: "Generating procurement insights..." },
  ],
  it_admin: [
    { id: "systems", label: "Building system inventory..." },
    { id: "vulnerabilities", label: "Mapping vulnerability status..." },
    { id: "licenses", label: "Calculating license utilization..." },
    { id: "insights", label: "Generating IT insights..." },
  ],
  student_teacher: [
    { id: "courses", label: "Building course structure..." },
    { id: "students", label: "Mapping student progress..." },
    { id: "interventions", label: "Identifying at-risk students..." },
    { id: "insights", label: "Generating education insights..." },
  ],
  bizops: [
    { id: "projects", label: "Building project graph..." },
    { id: "kpis", label: "Calculating KPI baselines..." },
    { id: "okrs", label: "Mapping OKR alignment..." },
    { id: "insights", label: "Generating operational insights..." },
  ],
  personal: [
    { id: "tasks", label: "Organizing tasks..." },
    { id: "goals", label: "Mapping goal progress..." },
    { id: "insights", label: "Generating personal insights..." },
  ],
};
