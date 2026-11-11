import {
  Badge,
  Banner,
  CoreTable,
  CoreTableBody,
  CoreTableCell,
  CoreTableHead,
  CoreTableHeader,
  CoreTableRow,
  EmptyState,
  EntityCard,
  EntityHeader,
  EvidenceList,
  EvidenceRef,
  Field,
  FieldGroup,
  GrantBadge,
  HealthBadge,
  KPI,
  KPIGrid,
  LifecycleBadge,
  MatrixStateBadge,
  Panel,
  StatusBadge,
  TwinApprovalCard,
  TwinContextAssembly,
  TwinMark,
  TwinProposalCard,
  TwinVerificationReceipt,
  WorkItem,
  WorkList,
} from "@spineworkspace/design-system";
import {
  Activity,
  ArrowRight,
  Braces,
  CheckCircle2,
  ChevronsUpDown,
  ClipboardCheck,
  Code2,
  Database,
  FileCheck2,
  GitBranch,
  KeyRound,
  LayoutDashboard,
  LockKeyhole,
  Network,
  PanelRightClose,
  Route,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  UserCheck,
  Workflow,
} from "lucide-react";
import {
  oneIngressStages,
  platformGreenfieldRouteManifest,
  platformPageArchetypes,
  type PlatformRouteManifestItem,
} from "@/lib/platform-greenfield-route-manifest";

const sampleMetrics = [
  {
    label: "Ready domains",
    value: "sample 9 / 13",
    delta: "field platform.readiness.domainCoverage",
    tone: "success" as const,
  },
  {
    label: "Pending approvals",
    value: "sample 2",
    delta: "field governance.approvalQueue.pendingCount",
    tone: "warning" as const,
  },
  {
    label: "Verified outcomes",
    value: "sample 18",
    delta: "field outcomes.verifiedToday.count",
    tone: "success" as const,
  },
  {
    label: "Stale sources",
    value: "sample 1",
    delta: "field ingress.sources.staleCount",
    tone: "warning" as const,
  },
];

const configurationRows = [
  {
    lane: "Desired",
    primary: "YAML assembly",
    detail: "org overlay + user overlay + environment binding",
    badge: "in-review",
  },
  {
    lane: "Active",
    primary: "Compiled EffectiveConfig",
    detail: "hash cfg_sha_sample_8f31 · deployment binding dev-east",
    badge: "approved",
  },
  {
    lane: "Observed",
    primary: "Runtime readiness probes",
    detail: "gateway loaded · worker stale · quarantine armed",
    badge: "degraded",
  },
];

const memoryRows = [
  {
    scope: "User memory",
    classification: "Private",
    audience: "Only the signed-in user",
    state: "Draft",
    path: "Private note → user review → optional promotion proposal",
  },
  {
    scope: "Agentic memory",
    classification: "Working hypothesis",
    audience: "Bounded Twin and delegated agent",
    state: "In review",
    path: "Agent trace → evidence check → human review → org staging",
  },
  {
    scope: "Organizational memory",
    classification: "Governed knowledge",
    audience: "Approved workspace members",
    state: "Published",
    path: "Org staging → approver sign-off → published Spine truth",
  },
];

const developerContractRoutes = [
  "/api/v1/platform",
  "/packages",
  "/services",
  "/endpoints",
  "/openapi.json",
];

const e2eDomains = ["Customer Success", "Technical Account Management", "Business Operations"];

function RoleBadge({ role }: { role: PlatformRouteManifestItem["role"] }) {
  if (role === "operator") return <Badge tone="warning">Operator only</Badge>;
  if (role === "customer") return <Badge tone="primary">Customer view</Badge>;
  return <Badge tone="info">Shared surface</Badge>;
}

function TopBar() {
  return (
    <header className="flex h-12 shrink-0 items-center gap-3 border-b bg-card px-4">
      <div className="flex w-60 shrink-0 items-center gap-2">
        <span className="flex h-7 w-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
          <LayoutDashboard className="h-4 w-4" aria-hidden />
        </span>
        <div className="leading-none">
          <p className="text-sm font-semibold">SpineWorkspace</p>
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Platform designs</p>
        </div>
      </div>
      <div className="hidden items-center gap-2 rounded-md border bg-background px-2 py-1 text-xs text-muted-foreground md:flex">
        <span>Org</span>
        <span className="font-medium text-foreground">Acme sample</span>
        <ChevronsUpDown className="h-3 w-3" aria-hidden />
      </div>
      <div className="hidden items-center gap-2 rounded-md border bg-background px-2 py-1 text-xs text-muted-foreground lg:flex">
        <span>Env</span>
        <span className="font-medium text-foreground">dev-east sample</span>
        <ChevronsUpDown className="h-3 w-3" aria-hidden />
      </div>
      <div className="ml-auto flex min-w-0 flex-1 items-center justify-end gap-3">
        <div className="hidden w-full max-w-md items-center gap-2 rounded-md border bg-background px-3 py-1.5 text-xs text-muted-foreground md:flex">
          <Search className="h-3.5 w-3.5" aria-hidden />
          <span>Search routes, Work, contracts, traces, config hashes</span>
        </div>
        <Badge tone="neutral">Inspector collapses below 1600px</Badge>
        <div className="flex h-7 w-7 items-center justify-center rounded-full border bg-background text-xs font-semibold">
          NP
        </div>
      </div>
    </header>
  );
}

function Sidebar() {
  return (
    <aside className="hidden w-60 shrink-0 border-r bg-card md:block" aria-label="Greenfield route manifest">
      <div className="p-3">
        <p className="px-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          Route manifest
        </p>
        <nav className="mt-2 space-y-1">
          {platformGreenfieldRouteManifest.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className="flex items-center justify-between gap-2 rounded-md px-2 py-2 text-sm text-muted-foreground hover:bg-accent hover:text-foreground"
            >
              <span className="truncate">{item.label}</span>
              {item.role === "operator" ? <LockKeyhole className="h-3.5 w-3.5" aria-hidden /> : null}
            </a>
          ))}
        </nav>
      </div>
      <div className="mt-3 border-t p-3">
        <p className="px-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          Six archetypes
        </p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {platformPageArchetypes.map((archetype) => (
            <Badge key={archetype} tone="neutral">
              {archetype}
            </Badge>
          ))}
        </div>
      </div>
    </aside>
  );
}

function Inspector() {
  return (
    <aside className="hidden w-[360px] shrink-0 border-l bg-card 2xl:flex 2xl:flex-col" aria-label="Context inspector">
      <div className="flex h-12 items-center justify-between border-b px-4">
        <div>
          <p className="text-sm font-semibold">Inspector</p>
          <p className="text-xs text-muted-foreground">Selected design contract</p>
        </div>
        <PanelRightClose className="h-4 w-4 text-muted-foreground" aria-hidden />
      </div>
      <div className="space-y-4 overflow-auto p-4">
        <EntityCard>
          <div className="space-y-3 p-4">
            <EntityHeader name="cfg_sha_sample_8f31" type="active config hash" />
            <FieldGroup>
              <Field label="Authority" value="User → Twin → Agent → Capability" />
              <Field label="Source" value="sample Platform visual contract" />
              <Field label="Freshness" value="sample field sourceStamp.verifiedAt" />
            </FieldGroup>
          </div>
        </EntityCard>
        <Panel title="Non-fabricated states" description="Every value resolves to one of these states.">
          <div className="grid grid-cols-2 gap-2">
            {[
              "zero",
              "unbound",
              "denied",
              "error",
              "stale",
            ].map((state) => (
              <StatusBadge key={state} status={state} />
            ))}
          </div>
        </Panel>
        <Panel title="One Ingress" description="Canonical stage list reused by every screen.">
          <div className="space-y-2">
            {oneIngressStages.map((stage, index) => (
              <div key={stage} className="flex items-center gap-2 text-xs">
                <span className="flex h-5 w-5 items-center justify-center rounded-full border bg-background font-mono text-[10px]">
                  {index + 1}
                </span>
                <span className="capitalize text-foreground">{stage}</span>
              </div>
            ))}
          </div>
        </Panel>
        <EvidenceList>
          <EvidenceRef source="docs/canonical" timestamp="2026-11-05" confidence="high" />
          <EvidenceRef source="attached design brief" timestamp="2026-11-05" confidence="high" />
        </EvidenceList>
      </div>
    </aside>
  );
}

function SectionFrame({
  id,
  title,
  description,
  role,
  children,
}: {
  id: string;
  title: string;
  description: string;
  role: PlatformRouteManifestItem["role"];
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-6 space-y-4 rounded-xl border bg-background p-4 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-balance font-display text-xl font-semibold tracking-tight">{title}</h2>
            <RoleBadge role={role} />
          </div>
          <p className="mt-1 max-w-3xl text-pretty text-sm leading-6 text-muted-foreground">{description}</p>
        </div>
      </div>
      {children}
    </section>
  );
}

function IngressRail() {
  return (
    <div className="overflow-x-auto rounded-lg border bg-card p-3">
      <div className="flex min-w-max items-center gap-2">
        {oneIngressStages.map((stage, index) => (
          <div key={stage} className="flex items-center gap-2">
            <Badge tone={index === 5 ? "warning" : "success"}>{stage}</Badge>
            {index < oneIngressStages.length - 1 ? <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" aria-hidden /> : null}
          </div>
        ))}
      </div>
    </div>
  );
}

function PlatformBoardScreen() {
  return (
    <SectionFrame
      id="platform-board"
      title="Platform Board"
      role="customer"
      description="Customer view: readiness, active context, attention queue, connected ecosystem, and verified outcomes without operator machinery."
    >
      <Banner variant="warning" title="Sample warning: one source is stale, not missing">
        The stale value is bound to contract field <span className="font-mono">ingress.sources[].freshnessState</span> and must never render as a fabricated zero.
      </Banner>
      <KPIGrid>
        {sampleMetrics.map((metric) => (
          <KPI key={metric.label} label={metric.label} value={metric.value} delta={metric.delta} tone={metric.tone} />
        ))}
      </KPIGrid>
      <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <Panel title="Needs attention" description="All sample rows name their contract field.">
          <WorkList>
            <WorkItem title="Approve Salesforce renewal proposal" state="in-review" allocation="human" due="sample field work.dueAt">
              Contract <span className="font-mono">governance.approvalQueue.items[0]</span>
            </WorkItem>
            <WorkItem title="Review stale Jira escalation source" state="blocked" allocation="shared" due="sample field ingress.staleSince">
              Contract <span className="font-mono">ingress.sources.staleCount</span>
            </WorkItem>
            <WorkItem title="Verify Business Ops outcome receipt" state="in-progress" allocation="system" due="sample field outcomes.pendingVerification">
              Covers CS, TAM, and Business Ops verification paths
            </WorkItem>
          </WorkList>
        </Panel>
        <Panel title="Connected ecosystem" description="Discovery proposals live in Activation Hub, not Configuration Fabric.">
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-md border p-3">
              <p className="font-medium">Salesforce route</p>
              <MatrixStateBadge state="connected" />
            </div>
            <div className="rounded-md border p-3">
              <p className="font-medium">Jira route</p>
              <MatrixStateBadge state="degraded" />
            </div>
            <div className="rounded-md border p-3">
              <p className="font-medium">Finance capability</p>
              <MatrixStateBadge state="approval-required" />
            </div>
            <div className="rounded-md border p-3">
              <p className="font-medium">Denied dataset</p>
              <MatrixStateBadge state="denied" />
            </div>
          </div>
        </Panel>
      </div>
    </SectionFrame>
  );
}

function ConfigurationFabricScreen() {
  return (
    <SectionFrame
      id="configuration-fabric"
      title="Configuration Fabric"
      role="shared"
      description="Core lifecycle: YAML assembly, validate, overlays, compile, version/hash, desired vs active vs observed, environment and deployment bindings."
    >
      <div className="grid gap-4 xl:grid-cols-3">
        {configurationRows.map((row) => (
          <Panel key={row.lane} title={row.lane} description={row.primary}>
            <p className="text-sm leading-6 text-muted-foreground">{row.detail}</p>
            <div className="mt-3 flex items-center gap-2">
              <StatusBadge status={row.badge} />
              <Badge tone="neutral">sample contract field config.{row.lane.toLowerCase()}</Badge>
            </div>
          </Panel>
        ))}
      </div>
      <Panel title="Fabric build chain" description="Discovery proposals are intentionally excluded from this chain.">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-6">
          {[
            { label: "YAML", detail: "assemble org and user overlays", Icon: Braces },
            { label: "Validate", detail: "schema, refs, invariants", Icon: ClipboardCheck },
            { label: "Overlay", detail: "organization and user layers", Icon: SlidersHorizontal },
            { label: "Compile", detail: "EffectiveConfig output", Icon: Workflow },
            { label: "Version", detail: "hash and compare", Icon: GitBranch },
            { label: "Bind", detail: "environment and deployment", Icon: Route },
          ].map(({ label, detail, Icon }) => (
            <div key={label} className="rounded-lg border bg-muted/40 p-3">
              <Icon className="h-4 w-4 text-primary" aria-hidden />
              <p className="mt-2 text-sm font-medium">{label}</p>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">{detail}</p>
            </div>
          ))}
        </div>
      </Panel>
    </SectionFrame>
  );
}

function AiHomeScreen() {
  return (
    <SectionFrame
      id="ai-home"
      title="AI Home / Twin Workbench"
      role="shared"
      description="Shared AI Home centered on Work, bounded context, evidence, unknowns, proposals, approvals, execution, and continuity."
    >
      <div className="grid gap-4 xl:grid-cols-[0.9fr_1.1fr]">
        <Panel title="Current Work context" description="Twin entry stays inline with Work.">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-primary/50 px-3 text-xs font-medium text-primary"
            >
              <TwinMark />
              Ask your Twin about current Work
            </button>
            <button
              type="button"
              className="inline-flex h-8 items-center rounded-md px-3 text-xs font-medium text-muted-foreground"
            >
              Assign Twin
            </button>
          </div>
          <div className="mt-3">
            <TwinContextAssembly
              defaultOpen
              summary="Context assembly: 4 sources, 2 unknowns, no denied sources hidden"
              sources={[
                { id: "work", label: "Work item", detail: "work.current.id" },
                { id: "evidence", label: "Evidence bundle", detail: "evidence.bundle.sha" },
                { id: "memory", label: "User memory", detail: "private · not org truth" },
                { id: "model", label: "Model route", detail: "model_catalog.selected" },
              ]}
            />
          </div>
        </Panel>
        <Panel title="Proposal and approval" description="Approve and dispatch are separate steps.">
          <div className="space-y-3">
            <TwinProposalCard
              title="Prepare renewal-term update as proposal only"
              rationale="The Twin can draft the change from bounded evidence, but cannot execute the consequential update."
              proposedWork={<span className="font-mono">proposal.diff.contract_term: 12_months → 36_months</span>}
              state="proposed"
            />
            <TwinApprovalCard
              action="Approve proposal for dispatch queue"
              requestedBy="Twin on behalf of One Access user"
              authority="User → Twin → Renewal Agent → hermes.sfdc.update_term"
              risk="Consequential customer contract action"
              state="awaiting"
              constraints={[
                { label: "Approve only", detail: "dispatch remains a separate Govern step" },
                { label: "Modify Inputs", detail: "restarts approval instead of mutating approved payload" },
              ]}
              evidence={<EvidenceRef source="proposal.diff.contract_term" timestamp="sample field evidence.createdAt" confidence="high" />}
            />
          </div>
        </Panel>
      </div>
    </SectionFrame>
  );
}

function OneAuthScreen() {
  return (
    <SectionFrame
      id="one-auth"
      title="One Auth / One Access"
      role="shared"
      description="One Auth is the only sign-in for the Platform: sign-in, context selection, invitations, consent, grants, and revocation."
    >
      <div className="grid gap-4 lg:grid-cols-5">
        {[
          ["Sign-in", "issuer + subject become durable identity", KeyRound],
          ["Context", "tenant, workspace, profile, environment", UserCheck],
          ["Invitations", "membership request and acceptance", ClipboardCheck],
          ["Consent", "provider scope and expiry ledger", ShieldCheck],
          ["Revocation", "grants revoke without deleting identity", LockKeyhole],
        ].map(([title, detail, Icon]) => {
          const TypedIcon = Icon as typeof KeyRound;
          return (
            <Panel key={title as string} title={title as string}>
              <TypedIcon className="h-4 w-4 text-primary" aria-hidden />
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{detail as string}</p>
            </Panel>
          );
        })}
      </div>
      <Panel title="Grant matrix" description="Identity, membership, consent, grants, auth binding, route, and capability stay separate.">
        <CoreTable>
          <CoreTableHeader>
            <CoreTableRow>
              <CoreTableHead>Capability</CoreTableHead>
              <CoreTableHead>Membership</CoreTableHead>
              <CoreTableHead>Consent</CoreTableHead>
              <CoreTableHead>Grant</CoreTableHead>
              <CoreTableHead>Route</CoreTableHead>
            </CoreTableRow>
          </CoreTableHeader>
          <CoreTableBody>
            <CoreTableRow>
              <CoreTableCell>read account context</CoreTableCell>
              <CoreTableCell>CS Lead</CoreTableCell>
              <CoreTableCell>Salesforce read</CoreTableCell>
              <CoreTableCell><GrantBadge status="active" /></CoreTableCell>
              <CoreTableCell><span className="font-mono text-xs">connectionRoute.sample.sfdc</span></CoreTableCell>
            </CoreTableRow>
            <CoreTableRow>
              <CoreTableCell>execute renewal update</CoreTableCell>
              <CoreTableCell>CS Lead</CoreTableCell>
              <CoreTableCell>Salesforce write</CoreTableCell>
              <CoreTableCell><GrantBadge status="pending-approval" /></CoreTableCell>
              <CoreTableCell><span className="font-mono text-xs">capabilityRoute.sample.hermes</span></CoreTableCell>
            </CoreTableRow>
          </CoreTableBody>
        </CoreTable>
      </Panel>
    </SectionFrame>
  );
}

function WorkSurfaceScreen() {
  return (
    <SectionFrame
      id="work"
      title="Work & Verified Outcomes"
      role="shared"
      description="Work shows proposal diffs, approval, dispatch, execution, read-back, verification, reconciliation, and outcomes across CS, TAM, and Business Ops."
    >
      <div className="grid gap-4 xl:grid-cols-[0.8fr_1.2fr]">
        <Panel title="Work queue" description="Allocation is explicit for every row.">
          <WorkList>
            <WorkItem title="CS renewal risk review" state="in-review" allocation="shared" due="sample dueAt" />
            <WorkItem title="TAM deployment blocker verification" state="in-progress" allocation="agent" due="sample slaAt" />
            <WorkItem title="Business Ops policy exception" state="blocked" allocation="human" due="sample requiredBy" />
          </WorkList>
        </Panel>
        <Panel title="Outcome receipts" description="Execution success is separate from verified outcome.">
          <div className="grid gap-3 md:grid-cols-3">
            {e2eDomains.map((domain, index) => (
              <TwinVerificationReceipt
                key={domain}
                action={`${domain} path verified`}
                state={index === 2 ? "executed" : "reconciled"}
                receiptId={`sample_receipt_${index + 1}`}
                sourceState="sample field verification.sourceReadback"
                lineage={`work.e2e.${domain.toLowerCase().replace(/\s+/g, "_")}`}
              />
            ))}
          </div>
        </Panel>
      </div>
    </SectionFrame>
  );
}

function ActivationAndIntegrationScreen() {
  return (
    <SectionFrame
      id="activation-hub"
      title="Activation Hub + Integration Manager"
      role="shared"
      description="Discovery proposals live in Activation Hub. Integration Manager manages connection routes, auth bindings, capability routes, freshness, and diagnostics."
    >
      <div className="grid gap-4 xl:grid-cols-2">
        <Panel title="Activation Hub" description="Discovery does not grant execution.">
          <div className="space-y-3">
            {[
              ["Discovered", "Jira project observed, not eligible yet", "neutral"],
              ["Eligible", "Salesforce account feed can request binding", "info"],
              ["Grant pending", "Finance write capability requires governance", "warning"],
              ["Bound", "CS read route armed with source probe", "success"],
            ].map(([label, detail, tone]) => (
              <div key={label} className="flex items-center justify-between gap-3 rounded-md border p-3">
                <div>
                  <p className="text-sm font-medium">{label}</p>
                  <p className="text-xs text-muted-foreground">{detail}</p>
                </div>
                <Badge tone={tone as "neutral" | "info" | "warning" | "success"}>{label}</Badge>
              </div>
            ))}
          </div>
        </Panel>
        <div id="integrations">
          <Panel title="Integration Manager" description="Providers are infrastructure where applicable, not canonical memory truth.">
          <CoreTable>
            <CoreTableHeader>
              <CoreTableRow>
                <CoreTableHead>Route</CoreTableHead>
                <CoreTableHead>Auth binding</CoreTableHead>
                <CoreTableHead>Capability</CoreTableHead>
                <CoreTableHead>Freshness</CoreTableHead>
              </CoreTableRow>
            </CoreTableHeader>
            <CoreTableBody>
              <CoreTableRow>
                <CoreTableCell>Salesforce</CoreTableCell>
                <CoreTableCell><GrantBadge status="active" /></CoreTableCell>
                <CoreTableCell>read account</CoreTableCell>
                <CoreTableCell>sample field freshness.sla</CoreTableCell>
              </CoreTableRow>
              <CoreTableRow>
                <CoreTableCell>Jira</CoreTableCell>
                <CoreTableCell><GrantBadge status="restricted" /></CoreTableCell>
                <CoreTableCell>sync escalation</CoreTableCell>
                <CoreTableCell>stale · sourceStamp.verifiedAt</CoreTableCell>
              </CoreTableRow>
            </CoreTableBody>
          </CoreTable>
          </Panel>
        </div>
      </div>
    </SectionFrame>
  );
}

function MemoryScreen() {
  return (
    <SectionFrame
      id="memory"
      title="Unified Memory by Ownership"
      role="shared"
      description="Memory screens are organized by user, organizational, and agentic ownership. Providers move to infrastructure configuration."
    >
      <Panel title="Classification, audience, and promotion path" description="Private memory must not silently become organizational truth.">
        <CoreTable>
          <CoreTableHeader>
            <CoreTableRow>
              <CoreTableHead>Ownership</CoreTableHead>
              <CoreTableHead>Classification</CoreTableHead>
              <CoreTableHead>Audience</CoreTableHead>
              <CoreTableHead>Review state</CoreTableHead>
              <CoreTableHead>Promotion path</CoreTableHead>
            </CoreTableRow>
          </CoreTableHeader>
          <CoreTableBody>
            {memoryRows.map((row) => (
              <CoreTableRow key={row.scope}>
                <CoreTableCell>{row.scope}</CoreTableCell>
                <CoreTableCell>{row.classification}</CoreTableCell>
                <CoreTableCell>{row.audience}</CoreTableCell>
                <CoreTableCell><LifecycleBadge status={row.state === "Published" ? "published" : row.state === "In review" ? "in-review" : "draft"} /></CoreTableCell>
                <CoreTableCell>{row.path}</CoreTableCell>
              </CoreTableRow>
            ))}
          </CoreTableBody>
        </CoreTable>
      </Panel>
    </SectionFrame>
  );
}

function GovernanceAndDeveloperScreen() {
  return (
    <SectionFrame
      id="developers"
      title="Governance + Developer Portal"
      role="shared"
      description="Governance separates approve from dispatch. Developer portal uses the published discovery contract."
    >
      <div className="grid gap-4 xl:grid-cols-2">
        <Panel title="Approval gate" description="No auto-allowed consequential execution; no secret rotation in this release.">
          <div className="space-y-3">
            <div className="rounded-lg border bg-muted/40 p-3">
              <p className="text-sm font-medium">Authority chain</p>
              <p className="mt-1 font-mono text-xs text-muted-foreground">User → Twin → Agent → Capability</p>
            </div>
            <div className="grid gap-2 md:grid-cols-3">
              <Badge tone="info">1. Approve</Badge>
              <Badge tone="warning">2. Dispatch</Badge>
              <Badge tone="success">3. Verify</Badge>
            </div>
            <Banner variant="policy" title="Modify Inputs restarts approval">
              Changing proposal inputs invalidates the previous approval and creates a new proposal diff.
            </Banner>
          </div>
        </Panel>
        <Panel title="Published discovery contract" description="Developer portal route list.">
          <div className="space-y-2">
            {developerContractRoutes.map((route) => (
              <div key={route} className="flex items-center gap-2 rounded-md border bg-background p-2 font-mono text-xs">
                <Code2 className="h-3.5 w-3.5 text-primary" aria-hidden />
                {route}
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </SectionFrame>
  );
}

function ConsoleScreen() {
  return (
    <SectionFrame
      id="platform-console"
      title="Platform Console"
      role="operator"
      description="Separately authorized operator view for runtime incidents, traces, policy diagnostics, and readiness without becoming a customer data browser."
    >
      <div className="grid gap-4 xl:grid-cols-[0.8fr_1.2fr]">
        <Panel title="Operator boundary" description="Metadata and traces by default; content remains redacted without authority.">
          <div className="space-y-2">
            <HealthBadge status="degraded" />
            <p className="text-sm leading-6 text-muted-foreground">
              Operator-only routes are marked in the manifest and require a separately authorized session.
            </p>
            <EmptyState title="Customer payload redacted" description="Use a break-glass grant and audit receipt before viewing tenant content." />
          </div>
        </Panel>
        <Panel title="Runtime planes" description="Operator cockpit for config, gateway, context, governance, Hermes, and verification.">
          <div className="grid gap-3 md:grid-cols-3">
            {[
              { label: "Config", Icon: FileCheck2, detail: "compiled hash drift" },
              { label: "Gateway", Icon: Network, detail: "route degraded" },
              { label: "Govern", Icon: ShieldCheck, detail: "approval backlog" },
              { label: "Hermes", Icon: Activity, detail: "dispatch queue" },
              { label: "Context", Icon: Database, detail: "quarantine" },
              { label: "Verify", Icon: CheckCircle2, detail: "receipt gap" },
            ].map(({ label, Icon, detail }) => (
              <div key={label} className="rounded-lg border bg-muted/40 p-3">
                <Icon className="h-4 w-4 text-primary" aria-hidden />
                <p className="mt-2 text-sm font-medium">{label}</p>
                <p className="text-xs text-muted-foreground">{detail}</p>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </SectionFrame>
  );
}

export function GreenfieldPlatformVisualScreens() {
  return (
    <div className="min-h-screen bg-muted/30 text-foreground">
      <TopBar />
      <div className="flex min-h-[calc(100vh-3rem)]">
        <Sidebar />
        <main className="min-w-0 flex-1 overflow-auto">
          <div className="mx-auto max-w-screen-2xl space-y-4 p-4 lg:p-6">
            <section className="rounded-xl border bg-card p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <Badge tone="primary">Greenfield visual screen</Badge>
                  <h1 className="mt-3 text-balance font-display text-3xl font-semibold tracking-tight">
                    Platform UI redesign visual screens
                  </h1>
                  <p className="mt-2 max-w-4xl text-pretty text-sm leading-6 text-muted-foreground">
                    This prototype fixes the brief issues before implementation: Platform Board is the customer view, Platform Console is operator-only, memory is organized by ownership, Configuration Fabric shows its compile core, One Auth is the single sign-in, and all sample values name the contract fields they represent.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Badge tone="neutral">48px top bar</Badge>
                  <Badge tone="neutral">240px nav</Badge>
                  <Badge tone="neutral">360px inspector at 2xl</Badge>
                </div>
              </div>
            </section>
            <IngressRail />
            <PlatformBoardScreen />
            <AiHomeScreen />
            <WorkSurfaceScreen />
            <ConfigurationFabricScreen />
            <OneAuthScreen />
            <ActivationAndIntegrationScreen />
            <MemoryScreen />
            <GovernanceAndDeveloperScreen />
            <ConsoleScreen />
          </div>
        </main>
        <Inspector />
      </div>
    </div>
  );
}
