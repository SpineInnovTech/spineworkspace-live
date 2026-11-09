import Link from "next/link";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CoreTable,
  CoreTableBody,
  CoreTableCell,
  CoreTableHead,
  CoreTableHeader,
  CoreTableRow,
  Input,
  Separator,
  TwinInvocation,
  TwinMark,
} from "@spineworkspace/design-system";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Braces,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Database,
  ExternalLink,
  FileCheck2,
  GitBranch,
  KeyRound,
  LockKeyhole,
  Network,
  PlayCircle,
  Search,
  Settings2,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  UserCircle2,
  Workflow,
  XCircle,
} from "lucide-react";
import { pipelineDefinition, platformRoutes, routesFor, stateModel, type PlatformState, type RouteItem } from "@/lib/platform-console/manifest";

type Surface = "home" | "integrate" | "configure" | "intelligence" | "twin" | "account";
type Tone = "success" | "warning" | "danger" | "info" | "neutral" | "primary";

const stateIcon: Record<PlatformState, typeof CheckCircle2> = {
  Loading: Clock3,
  "Ready with records": CheckCircle2,
  Zero: Database,
  Unbound: GitBranch,
  "Not configured": Settings2,
  Denied: LockKeyhole,
  "Session expired": KeyRound,
  Error: XCircle,
  Stale: AlertTriangle,
  Partial: Activity,
  Unsupported: XCircle,
};

const stateTone: Record<PlatformState, Tone> = Object.fromEntries(stateModel.map((item) => [item.state, item.tone])) as Record<PlatformState, Tone>;

const surfaceCopy: Record<Surface, { eyebrow: string; title: string; description: string; primary: string; source: string }> = {
  home: {
    eyebrow: "Platform Console / Platform Board",
    title: "Platform Home",
    description: "Exceptions-first customer platform readiness, connected state, relevant context, decisions and usage. Platform Home explains the state of the platform.",
    primary: "Review readiness",
    source: "readiness projection rev ready_2026_11_05_17",
  },
  integrate: {
    eyebrow: "Stage 2 · Integrate",
    title: "Integration Manager",
    description: "Hosts, accounts, bindings, grants and activation progress with exact custodianship and no token-means-ready shortcut.",
    primary: "Start activation",
    source: "integration-manager projection rev int_8842",
  },
  configure: {
    eyebrow: "Stage 2 · Configure",
    title: "Environment Configuration",
    description: "Desired, active and observed configuration side by side, with policy-owned bindings and governed adaptation proposals.",
    primary: "Validate draft",
    source: "configuration-fabric projection rev cfg_7f31",
  },
  intelligence: {
    eyebrow: "Stage 3 · Intelligence",
    title: "Intelligence Overview",
    description: "Twin readiness, domain packs, models, provider custody and routing policy without introducing another conversational product.",
    primary: "Open Twin Home",
    source: "twin-orchestration projection rev tw_3130",
  },
  twin: {
    eyebrow: "Primary intelligence destination",
    title: "Twin Home",
    description: "Start, resume, inspect context, review proposals, follow execution and understand verified outcomes through the same role-aware Twin.",
    primary: "Start with Twin",
    source: "work-continuity projection rev cont_219b",
  },
  account: {
    eyebrow: "Personal Account",
    title: "My Access",
    description: "Self-service One Access view for verified identities, memberships, grants, sessions and preferences without tenant-admin privileges.",
    primary: "Request access",
    source: "one-access projection rev access_4401",
  },
};

const operationalRows = [
  { object: "Salesforce production binding", owner: "Integration Manager", state: "Ready with records" as PlatformState, scope: "Customer Success · Account objects", evidence: "obs_sf_8842" },
  { object: "NetSuite payable route", owner: "Configuration Fabric", state: "Partial" as PlatformState, scope: "Finance · invoice export", evidence: "map_ns_2140" },
  { object: "HRIS compensation fields", owner: "One Access", state: "Denied" as PlatformState, scope: "People · restricted fields", evidence: "policy_decision_90af" },
  { object: "Support Slack host", owner: "Activation coordinator", state: "Not configured" as PlatformState, scope: "Support · notifications", evidence: "grant_pending_771" },
  { object: "Zendesk event stream", owner: "Connector runtime", state: "Stale" as PlatformState, scope: "Support · tickets", evidence: "receipt_zd_120m" },
];

const twinWork = [
  { title: "Prepare renewal risk review", state: "proposal ready", detail: "Twin assembled account history, SLA breaches and expansion notes; approval needed before writing CRM fields.", action: "Review proposal" },
  { title: "Resume onboarding run", state: "waiting on consent", detail: "2 source bindings verified; finance export waits for controller consent and fresh authority.", action: "Resolve blocker" },
  { title: "Explain stale support source", state: "investigating", detail: "Twin is correlating Zendesk receipts, activation log and route health without external writes.", action: "Follow run" },
];

const capabilities = [
  { name: "Read customer-health context", decision: "Can do", reason: "One Access permits account success context read for Acme workspace.", tone: "success" as Tone },
  { name: "Draft CRM field update", decision: "Propose only", reason: "Write requires named approver and expected revision.", tone: "info" as Tone },
  { name: "Export compensation data", decision: "Unavailable", reason: "Restricted HR policy denies this principal; approval cannot override deny.", tone: "danger" as Tone },
  { name: "Schedule sync repair", decision: "Not configured", reason: "No durable schedule window bound for this workspace.", tone: "warning" as Tone },
];

const accountRows = [
  { label: "Verified identities", value: "email, passkey, device assurance", state: "Ready with records" as PlatformState },
  { label: "Memberships", value: "SpineWorkspace Customer Zero · Platform admin", state: "Ready with records" as PlatformState },
  { label: "Delegated grants", value: "3 active · 1 pending renewal consent", state: "Partial" as PlatformState },
  { label: "Sessions", value: "Current browser expires in 42 minutes; reauthentication path is One Auth / One Access", state: "Session expired" as PlatformState },
];

function StateBadge({ state }: { state: PlatformState }) {
  return <Badge tone={stateTone[state]}>{state}</Badge>;
}

function SourceStamp({ source }: { source: string }) {
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-xs text-muted-foreground">
      <FileCheck2 className="size-3.5 text-primary" />
      <span>Source: {source}</span>
      <span>As of 6 Nov 2026, 09:42 IST</span>
      <Badge tone="info">partial-aware</Badge>
    </div>
  );
}

function RouteManifest({ area }: { area: RouteItem["area"] }) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm">Route manifest · {area}</CardTitle>
      </CardHeader>
      <CardContent className="overflow-x-auto p-0">
        <CoreTable>
          <CoreTableHeader>
            <CoreTableRow>
              <CoreTableHead>Route</CoreTableHead>
              <CoreTableHead>Archetype</CoreTableHead>
              <CoreTableHead>Screen requirement</CoreTableHead>
            </CoreTableRow>
          </CoreTableHeader>
          <CoreTableBody>
            {routesFor(area).map((route) => (
              <CoreTableRow key={route.id}>
                <CoreTableCell>
                  <div className="font-medium text-foreground">{route.title}</div>
                  <div className="font-mono text-xs text-muted-foreground">{route.path} · {route.id}</div>
                </CoreTableCell>
                <CoreTableCell><Badge tone="primary">{route.archetype}</Badge></CoreTableCell>
                <CoreTableCell className="min-w-72 text-xs leading-5 text-muted-foreground">{route.requirement}</CoreTableCell>
              </CoreTableRow>
            ))}
          </CoreTableBody>
        </CoreTable>
      </CardContent>
    </Card>
  );
}

function StateModelPanel() {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm">Every state in the shared model</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-2">
        {stateModel.map((item) => {
          const Icon = stateIcon[item.state];
          return (
            <div key={item.state} className="flex gap-3 rounded-lg border border-border bg-background p-3">
              <Icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
              <div className="min-w-0">
                <StateBadge state={item.state} />
                <p className="mt-1 text-xs leading-5 text-muted-foreground">{item.behavior}</p>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}

function OperationalTable() {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm">Operational records</CardTitle>
      </CardHeader>
      <CardContent className="overflow-x-auto p-0">
        <CoreTable>
          <CoreTableHeader>
            <CoreTableRow>
              <CoreTableHead>Object</CoreTableHead>
              <CoreTableHead>Owner</CoreTableHead>
              <CoreTableHead>State</CoreTableHead>
              <CoreTableHead>Scope and evidence</CoreTableHead>
            </CoreTableRow>
          </CoreTableHeader>
          <CoreTableBody>
            {operationalRows.map((row) => (
              <CoreTableRow key={row.object}>
                <CoreTableCell className="font-medium text-foreground">{row.object}</CoreTableCell>
                <CoreTableCell className="text-muted-foreground">{row.owner}</CoreTableCell>
                <CoreTableCell><StateBadge state={row.state} /></CoreTableCell>
                <CoreTableCell>
                  <div className="text-xs text-muted-foreground">{row.scope}</div>
                  <div className="font-mono text-xs text-muted-foreground">{row.evidence}</div>
                </CoreTableCell>
              </CoreTableRow>
            ))}
          </CoreTableBody>
        </CoreTable>
      </CardContent>
    </Card>
  );
}

function PipelineRail() {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between gap-3 text-sm">
          <span>Activation rail</span>
          <Badge tone="neutral">{pipelineDefinition.version}</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="grid gap-3">
        {pipelineDefinition.stages.map((stage, index) => (
          <div key={stage.key} className="grid gap-3 rounded-lg border border-border bg-background p-3 sm:grid-cols-[auto_1fr_auto] sm:items-center">
            <div className="flex size-8 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">{index + 1}</div>
            <div>
              <p className="text-sm font-medium text-foreground">{stage.label}</p>
              <p className="text-xs leading-5 text-muted-foreground">{stage.owner} · {stage.evidence}</p>
            </div>
            <StateBadge state={stage.state} />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

function TwinHomeContent() {
  return (
    <div className="grid gap-4 xl:grid-cols-[1.4fr_1fr]">
      <Card className="border-primary/30 bg-primary/[0.03]">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg"><TwinMark /> Start something with Twin</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="rounded-xl border border-border bg-background p-4">
            <p className="text-sm text-muted-foreground">Current identity and context</p>
            <div className="mt-3 grid gap-3 md:grid-cols-3">
              {[
                ["Acting as", "Priya Raman · Platform admin"],
                ["Scope", "Customer Success · Acme workspace"],
                ["Environment", "Production · read/write governed"],
              ].map(([label, value]) => (
                <div key={label} className="rounded-lg bg-muted/50 p-3">
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">{label}</p>
                  <p className="mt-1 text-sm font-medium text-foreground">{value}</p>
                </div>
              ))}
            </div>
            <div className="mt-3">
              <TwinInvocation contextLabel="current permitted work" onAsk={() => undefined} onAssign={() => undefined} />
            </div>
          </div>
          <label className="sr-only" htmlFor="twin-objective">State an objective for Twin</label>
          <div className="flex flex-col gap-3 rounded-xl border border-border bg-background p-3 md:flex-row">
            <Input id="twin-objective" placeholder="Describe the authorized work to start or resume" />
            <Button className="gap-2"><PlayCircle className="size-4" /> Start</Button>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle className="text-sm">Continue where we stopped</CardTitle></CardHeader>
        <CardContent className="grid gap-3">
          {twinWork.map((item) => (
            <div key={item.title} className="rounded-lg border border-border bg-background p-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-foreground">{item.title}</p>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">{item.detail}</p>
                </div>
                <Badge tone="info">{item.state}</Badge>
              </div>
              <Button variant="ghost" size="sm" className="mt-2 px-0">{item.action}<ArrowRight className="ml-1 size-3.5" /></Button>
            </div>
          ))}
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle className="text-sm">Available capabilities</CardTitle></CardHeader>
        <CardContent className="grid gap-3">
          {capabilities.map((capability) => (
            <div key={capability.name} className="rounded-lg border border-border bg-background p-3">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-medium text-foreground">{capability.name}</p>
                <Badge tone={capability.tone}>{capability.decision}</Badge>
              </div>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">{capability.reason}</p>
            </div>
          ))}
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle className="text-sm">Results and continuity</CardTitle></CardHeader>
        <CardContent className="grid gap-3">
          {[
            ["Verified outcome", "Renewal-risk summary delivered to Work W-1042 with receipt vr_772."],
            ["Relevant context and changes", "NetSuite payable route tested for 8 of 12 mapped fields; 4 await policy decision."],
            ["Next continuation", "Resume from accepted context and unresolved approval, not a fresh chat."],
          ].map(([label, detail]) => (
            <div key={label} className="rounded-lg bg-muted/50 p-3">
              <p className="text-sm font-medium text-foreground">{label}</p>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">{detail}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

function AccountContent() {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {accountRows.map((row) => (
        <Card key={row.label}>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center justify-between gap-3 text-sm">
              <span>{row.label}</span>
              <StateBadge state={row.state} />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">{row.value}</p>
          </CardContent>
        </Card>
      ))}
      <Card className="lg:col-span-2">
        <CardHeader><CardTitle className="text-sm">Personal Account routes</CardTitle></CardHeader>
        <CardContent className="grid gap-2 md:grid-cols-4">
          {routesFor("Personal Account").map((route) => (
            <Link key={route.id} href="/account" className="rounded-lg border border-border bg-background p-3 text-sm hover:bg-muted">
              <span className="font-medium text-foreground">{route.title}</span>
              <span className="mt-1 block font-mono text-xs text-muted-foreground">{route.archetype} · {route.id}</span>
            </Link>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

function MainContent({ surface }: { surface: Surface }) {
  if (surface === "twin") return <TwinHomeContent />;
  if (surface === "account") return <AccountContent />;
  if (surface === "integrate") return <div className="grid gap-4 xl:grid-cols-[1.2fr_.8fr]"><OperationalTable /><PipelineRail /><RouteManifest area="Integrate" /></div>;
  if (surface === "configure") return <div className="grid gap-4 xl:grid-cols-[1fr_1fr]"><OperationalTable /><PipelineRail /><RouteManifest area="Configure" /></div>;
  if (surface === "intelligence") return <div className="grid gap-4 xl:grid-cols-[1.2fr_.8fr]"><RouteManifest area="Intelligence" /><TwinHomeContent /></div>;
  return <div className="grid gap-4 xl:grid-cols-[1.2fr_.8fr]"><OperationalTable /><PipelineRail /><RouteManifest area="Platform Home" /></div>;
}

function Metrics({ surface }: { surface: Surface }) {
  const metrics = surface === "twin"
    ? [["Work resumed", "7", "accepted context preserved"], ["Proposals ready", "3", "human decision required"], ["Runs verifying", "2", "durable operation IDs"], ["Unavailable", "1", "deny is visible"]]
    : [["Ready records", "48", "source-backed"], ["Partial sources", "3", "precise unavailable portions"], ["Blocked actions", "2", "fresh authority needed"], ["Unsupported", "1", "adapter limitation shown"]];
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {metrics.map(([label, value, detail]) => (
        <Card key={label}>
          <CardContent className="p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
            <p className="mt-2 text-2xl font-semibold tracking-tight text-foreground">{value}</p>
            <p className="mt-1 text-xs text-muted-foreground">{detail}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function Inspector({ surface }: { surface: Surface }) {
  const selectedRoute = surface === "twin" ? platformRoutes.find((route) => route.id === "UI-022") : platformRoutes.find((route) => route.area === surfaceArea(surface));
  return (
    <aside className="hidden xl:block">
      <div className="grid gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Inspector</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 text-sm">
            <div>
              <p className="text-xs uppercase tracking-wide text-muted-foreground">Selected route</p>
              <p className="mt-1 font-medium text-foreground">{selectedRoute?.title}</p>
              <p className="font-mono text-xs text-muted-foreground">{selectedRoute?.path}</p>
            </div>
            <Separator />
            <div>
              <p className="text-xs uppercase tracking-wide text-muted-foreground">Effective authority</p>
              <p className="mt-1 text-muted-foreground">Current user-scoped decisions from One Access. Navigation visibility is not enforcement.</p>
            </div>
            <Button variant="outline" size="sm" className="justify-between">Open source stamp <ExternalLink className="size-3.5" /></Button>
          </CardContent>
        </Card>
        <StateModelPanel />
      </div>
    </aside>
  );
}

function surfaceArea(surface: Surface): RouteItem["area"] {
  if (surface === "integrate") return "Integrate";
  if (surface === "configure") return "Configure";
  if (surface === "intelligence" || surface === "twin") return "Intelligence";
  if (surface === "account") return "Personal Account";
  return "Platform Home";
}

export function PlatformConsoleScreen({ surface = "home" }: { surface?: Surface }) {
  const copy = surfaceCopy[surface];
  return (
    <div className="grid gap-5 p-4 lg:grid-cols-[minmax(0,1fr)_24rem] lg:p-6">
      <div className="min-w-0 space-y-5">
        <div className="grid gap-4 lg:grid-cols-[1fr_auto] lg:items-start">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{copy.eyebrow}</p>
              <Badge tone="primary">seven archetypes</Badge>
              <Badge tone="neutral">/api/v1/platform/*</Badge>
            </div>
            <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-foreground text-balance">{copy.title}</h1>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground text-pretty">{copy.description}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" className="gap-2"><ShieldCheck className="size-4" /> View authority</Button>
            <Button className="gap-2">{copy.primary}<ChevronRight className="size-4" /></Button>
          </div>
        </div>
        <SourceStamp source={copy.source} />
        <div className="flex items-center gap-2 rounded-lg border border-border bg-card p-2 lg:hidden">
          <Search className="size-4 shrink-0 text-muted-foreground" />
          <Input aria-label="Search permitted platform records" placeholder="Search permitted records" className="border-0 bg-transparent shadow-none" />
        </div>
        <Metrics surface={surface} />
        <MainContent surface={surface} />
      </div>
      <Inspector surface={surface} />
    </div>
  );
}
