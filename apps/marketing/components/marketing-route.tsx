import Link from "next/link";
import { ArrowUpRight, Check, ChevronDown, ShieldCheck, Sparkles } from "lucide-react";

const routes: Record<
  string,
  {
    eyebrow: string;
    title: string;
    description: string;
    points: string[];
    cta: string;
    integrations?: string;
    metrics?: string;
  }
> = {
  platform: {
    eyebrow: "IntegrateWise / Operational Continuity Platform",
    title: "The platform behind a workspace that knows what matters.",
    description:
      "IntegrateWise is the governed continuity layer beneath Spine Workspace: Context → Capability → Governance → Execution → Reconciliation → Continuity.",
    points: [
      "Canonical operational context",
      "Governed capability fabric",
      "Provider-authoritative reconciliation",
    ],
    integrations: "CRM · ERP · Support · Product · Data warehouse · Communications",
    metrics: "One governed spine · Full evidence · No rip-and-replace",
    cta: "Explore the platform",
  },
  security: {
    eyebrow: "IntegrateWise trust center",
    title: "Trust is architectural.",
    description:
      "Governance, audit, and reconciliation aren't features we added. They're the foundation IntegrateWise is built on.",
    points: [
      "No governance bypass paths",
      "Zero credential exposure",
      "Full audit trail with lineage",
    ],
    cta: "Request a security review",
  },
  pricing: {
    eyebrow: "Plans that scale with you",
    title: "Start with continuity. Grow with confidence.",
    description:
      "Choose a governed workspace for the way your team operates today, with room for every workbench tomorrow.",
    points: [
      "Starter: one workbench and three connectors",
      "Growth: all workbenches and full governance",
      "Enterprise: custom connectors, MCP, and SLA",
    ],
    cta: "Start free",
  },
  customers: {
    eyebrow: "Customer stories",
    title: "Less switching. More forward motion.",
    description: "See how teams turn fragmented operations into one living context layer.",
    points: ["40% less context switching", "3x faster onboarding", "100% action auditability"],
    cta: "Talk to our team",
  },
  partners: {
    eyebrow: "Partner program",
    title: "Build the next operating layer with us.",
    description:
      "Bring your expertise, integrations, and customer relationships into a governed ecosystem.",
    points: [
      "Co-market with IntegrateWise",
      "Build governed capabilities",
      "Expand your operational footprint",
    ],
    cta: "Become a partner",
  },
  about: {
    eyebrow: "About IntegrateWise",
    title: "Make the invisible visible.",
    description:
      "We are building the continuity layer modern operations have been missing: a place where context, intent, and action stay connected.",
    points: [
      "Operational clarity over tool sprawl",
      "Governance as a design principle",
      "Progress that compounds",
    ],
    cta: "Meet the team",
  },
  contact: {
    eyebrow: "Let’s talk",
    title: "Bring your hardest operational problem.",
    description:
      "Tell us where context breaks down. We’ll show you what a governed spine can change.",
    points: [
      "A tailored workspace walkthrough",
      "Architecture and security review",
      "A practical path to first value",
    ],
    cta: "Book a conversation",
  },
  careers: {
    eyebrow: "Careers at IntegrateWise",
    title: "Build the layer that helps work make sense.",
    description:
      "Join a team designing calmer, more capable operations for people who have too much context and not enough continuity.",
    points: ["Mission-led product work", "Deep systems problems", "A culture of accountable craft"],
    cta: "See open roles",
  },
  press: {
    eyebrow: "Press & resources",
    title: "The operating layer is changing.",
    description:
      "Find company news, product announcements, and perspectives on governed AI and operational continuity.",
    points: ["Company announcements", "Product and category briefings", "Media contact"],
    cta: "Contact press",
  },
  "case-studies": {
    eyebrow: "Case studies",
    title: "Proof that continuity compounds.",
    description:
      "Explore how teams replace context switching with a workspace that remembers the operation.",
    points: [
      "Before-and-after operating views",
      "Measured workflow outcomes",
      "Role-specific transformation",
    ],
    cta: "Read customer stories",
  },
  "customer-stories": {
    eyebrow: "Customer stories",
    title: "Work gets clearer when context stays connected.",
    description:
      "See the practical difference a self-organizing workspace makes across revenue, finance, service, and product teams.",
    points: ["Real operating patterns", "Cross-functional continuity", "Evidence-backed results"],
    cta: "Explore stories",
  },
  "spine-workspace": {
    eyebrow: "Spine Workspace / Self-Organizing Workspace",
    title: "The workspace that organizes itself around your work.",
    description:
      "Spine Workspace assembles the exact context, data, and governed actions you need—by role, domain, and moment. It is the center product users return to every day.",
    points: [
      "Connect existing tools without rip-and-replace",
      "Assemble a living operational context",
      "Project a workspace tailored to your work",
    ],
    integrations: "Your CRM · Your docs · Your data · Your conversations",
    metrics: "Role-aware by default · Source-linked by design · Ready for the next action",
    cta: "Start free",
  },
  "how-it-works": {
    eyebrow: "Spine Workspace / Self-Organizing Workspace",
    title: "A workspace that organizes itself around your work.",
    description:
      "Connect your tools, assemble your operational context, and project the exact work surface each role needs—without changing the systems your teams already use.",
    points: [
      "Connect existing tools without migration",
      "Assemble relationships, history, and signals",
      "Project a living workbench that adapts",
    ],
    cta: "Start free",
  },
  features: {
    eyebrow: "Inside the suite",
    title: "Everything your work needs. Nothing it does not.",
    description:
      "A governed context layer for the decisions, actions, and evidence that move your operation forward.",
    points: [
      "Role-aware work surfaces",
      "Approval queues and action lineage",
      "Reconciled signals from every system",
    ],
    cta: "Explore the suite",
  },
  "use-cases": {
    eyebrow: "Use cases",
    title: "One workspace. Many ways to move.",
    description:
      "Start with the moment where work slows down: a handoff, a review, a decision, or an action that needs accountability.",
    points: [
      "Prioritize the next best action",
      "Turn signals into shared context",
      "Keep evidence attached to outcomes",
    ],
    cta: "Explore use cases",
  },
  architecture: {
    eyebrow: "Platform architecture",
    title: "A spine, not another silo.",
    description:
      "IntegrateWise connects the systems you already use through a governed architecture that keeps source authority, permissions, and evidence intact.",
    points: [
      "Provider-authoritative state",
      "Scoped capabilities and permissions",
      "Reconciliation with full lineage",
    ],
    cta: "Review architecture",
  },
  governance: {
    eyebrow: "Governance",
    title: "AI that knows when not to act.",
    description:
      "Every capability operates inside explicit scope, approval, and evidence boundaries so intelligence never outruns accountability.",
    points: [
      "Human-in-the-loop controls",
      "Action scope by role and risk",
      "Auditable decisions and changes",
    ],
    cta: "Explore governance",
  },
  "ai-architecture": {
    eyebrow: "AI architecture",
    title: "Intelligence with a chain of custody.",
    description:
      "The Twin compiles context and proposes next actions while source systems, policies, and people remain authoritative.",
    points: [
      "Source-linked reasoning",
      "Transparent recommendations",
      "Reversible governed actions",
    ],
    cta: "See AI architecture",
  },
  integrations: {
    eyebrow: "Connector catalog",
    title: "Works with what you already use.",
    description:
      "Connect Salesforce, HubSpot, Gmail, Slack, GitHub, Jira, Stripe, Zendesk, and custom APIs through governed access.",
    points: ["No rip-and-replace", "Provider-authoritative state", "Secrets stay server-side"],
    cta: "Browse integrations",
  },
  changelog: {
    eyebrow: "Product updates",
    title: "The suite keeps getting stronger.",
    description:
      "Follow the releases, capabilities, and improvements that make operational continuity more useful every day.",
    points: [
      "New governed capabilities",
      "Connector improvements",
      "Better reconciliation and evidence",
    ],
    cta: "Read the latest",
  },
  resources: {
    eyebrow: "Resources",
    title: "A clearer way to think about modern operations.",
    description:
      "Guides, briefs, and practical frameworks for building continuity across teams, systems, and decisions.",
    points: ["Operational continuity guides", "Governed AI frameworks", "Workbench playbooks"],
    cta: "Browse resources",
  },
  blog: {
    eyebrow: "The IntegrateWise journal",
    title: "Notes on work, context, and continuity.",
    description:
      "Ideas for leaders building operations that are more accountable, more adaptive, and easier to resume.",
    points: ["Category perspectives", "Product thinking", "Practical operating advice"],
    cta: "Read the journal",
  },
  "api-docs": {
    eyebrow: "Developer resources",
    title: "Build on the governed spine.",
    description:
      "Explore APIs, capabilities, and integration patterns for extending Spine Workspace without breaking control.",
    points: ["Capability APIs", "Scoped authentication", "Provider-linked events"],
    cta: "Read developer docs",
  },
  demo: {
    eyebrow: "See Spine Workspace",
    title: "Two minutes to a clearer operating picture.",
    description:
      "Watch how Spine Workspace compiles context, data, and actions around each role without replacing the tools your teams already use.",
    points: ["Role-aware workbench", "Source-linked answers", "Governed next actions"],
    cta: "Request the demo",
  },
  auth: {
    eyebrow: "Spine Workspace",
    title: "Your work, organized around you.",
    description:
      "Sign in to your self-organizing workspace and pick up where your operation left off.",
    points: [
      "One workspace for every role",
      "Context that follows the work",
      "Actions with accountable governance",
    ],
    cta: "Sign in",
  },
  activation: {
    eyebrow: "Get started",
    title: "Connect the work you already have.",
    description:
      "Start with one workbench, connect the systems that matter, and let Spine Workspace assemble the first useful picture.",
    points: [
      "Choose your first workbench",
      "Connect trusted sources",
      "Review your operating picture",
    ],
    cta: "Start activation",
  },
  marketplace: {
    eyebrow: "Capability marketplace",
    title: "Extend the workspace without losing control.",
    description:
      "Discover governed capabilities built for the way your teams work, with clear scopes, permissions, and evidence.",
    points: ["Role-ready capabilities", "Explicit permissions", "Provider-linked evidence"],
    cta: "Explore marketplace",
  },
  status: {
    eyebrow: "System status",
    title: "Operational clarity, maintained.",
    description:
      "See the health of IntegrateWise services, connectors, and governed capabilities in one place.",
    points: ["Live service health", "Connector availability", "Incident history and updates"],
    cta: "View status",
  },
  "request-access": {
    eyebrow: "Request access",
    title: "Bring continuity to the operation.",
    description:
      "Tell us where your teams lose context, and we will map the first governed path from signal to action.",
    points: [
      "Role-specific discovery",
      "Security and architecture review",
      "A practical first workbench",
    ],
    cta: "Request access",
  },
  "privacy-policy": {
    eyebrow: "Legal / Privacy",
    title: "Privacy is part of the architecture.",
    description:
      "Read how IntegrateWise handles information, access, retention, and responsible use across the platform.",
    points: ["Clear data handling", "Scoped access controls", "Transparent retention practices"],
    cta: "Contact privacy",
  },
  terms: {
    eyebrow: "Legal / Terms",
    title: "A clear operating agreement.",
    description:
      "Review the terms that govern use of IntegrateWise and the services provided through the platform.",
    points: ["Defined responsibilities", "Security expectations", "Service boundaries"],
    cta: "Contact legal",
  },
  "trust-center": {
    eyebrow: "Trust center",
    title: "Evidence for every layer.",
    description:
      "Explore the controls, practices, and operating commitments behind the IntegrateWise platform.",
    points: ["Governance by design", "Auditable actions", "Provider-linked evidence"],
    cta: "Request trust access",
  },
};

const solutions: Record<
  string,
  {
    name: string;
    title: string;
    description: string;
    points: string[];
    integrations: string;
    metrics: string;
  }
> = {
  sales: {
    name: "Sales Workbench",
    title: "A sales workspace that never loses context between stages.",
    description:
      "Every account, interaction, and signal assembled into one governed pipeline. The Twin prepares your next move; governance ensures nothing fires without approval.",
    points: [
      "Live pipeline risk signals",
      "Account 360 with one timeline",
      "Approval-gated outreach",
    ],
    integrations: "Salesforce · HubSpot · Gmail · Outlook · Slack · Calendly · Zoom",
    metrics: "60% faster deal prep · 3x pipeline visibility · 0 ungoverned outreach",
  },
  marketing: {
    name: "Marketing Workbench",
    title: "Campaign orchestration without the tool sprawl.",
    description:
      "Every channel, asset, and attribution signal compiled into one marketing workspace. The Twin connects campaign performance to revenue context.",
    points: [
      "Cross-channel campaign timeline",
      "Revenue-connected attribution",
      "Governed content publishing",
    ],
    integrations: "HubSpot · Salesforce · Google Ads · Meta · Mailchimp · Notion · Figma · Slack",
    metrics: "5x faster reporting · 100% content governance · 2x attribution accuracy",
  },
  cs: {
    name: "Customer Success Workbench",
    title: "Proactive retention. Not reactive firefighting.",
    description:
      "Every account's health, usage, risk, and renewal timeline assembled in one success workspace.",
    points: ["Account health signals", "Twin-assembled QBRs", "Governed escalation queues"],
    integrations: "Salesforce · HubSpot · Zendesk · Gainsight · Gmail · Slack · Notion",
    metrics: "Earlier risk signals · Twin-assembled QBRs · Governed escalation paths",
  },
  "technical-account-success": {
    name: "Technical Account Success",
    title: "Every system. Every incident. One governed view.",
    description:
      "API health, data flows, incident timelines, and blocker queues compiled for teams who need answers, not dashboards.",
    points: [
      "Cross-system incident timeline",
      "Governed escalation paths",
      "Reconciled deployment status",
    ],
    integrations: "GitHub · Jira · Linear · PagerDuty · Datadog · Slack · Statuspage",
    metrics: "70% faster resolution · 100% escalation auditability · 3x TAM capacity",
  },
  finance: {
    name: "Finance Workbench",
    title: "Compliance embedded in every transaction flow.",
    description:
      "Burn rate, runway, invoicing, and revenue recognition governed, reconciled, and audit-ready by design.",
    points: [
      "Real-time burn and runway",
      "Risk-classified approvals",
      "Audit trail for every action",
    ],
    integrations: "Stripe · QuickBooks · NetSuite · Gusto · Ramp · Brex · Slack",
    metrics: "90% faster close · 100% approval auditability · 0 reconciliation surprises",
  },
  revops: {
    name: "RevOps Workbench",
    title: "One source of truth for the entire revenue engine.",
    description:
      "Quota attainment, pipeline health, forecast accuracy, and cross-functional alignment in real time.",
    points: [
      "Unified revenue context",
      "Forecast reconciliation",
      "Cross-functional operating rhythm",
    ],
    integrations: "Salesforce · HubSpot · Snowflake · Tableau · Slack",
    metrics: "One revenue picture · Faster forecast review · Governed handoffs",
  },
  businessops: {
    name: "Business Ops Workbench",
    title: "Make the operating rhythm visible.",
    description:
      "Process health, KPI movement, and cross-functional dependencies assembled into one context-aware workspace.",
    points: ["KPI and process context", "Dependency-aware queues", "Governed operating reviews"],
    integrations: "Notion · Airtable · Asana · Slack · Sheets",
    metrics: "Fewer blind spots · Faster reviews · Clear ownership",
  },
  content: {
    name: "Content Workbench",
    title: "Every asset, brief, and approval in context.",
    description:
      "Give editorial teams a living view of briefs, assets, feedback, and publishing governance.",
    points: [
      "Brief-to-publish continuity",
      "Asset and feedback context",
      "Approval-gated publishing",
    ],
    integrations: "Figma · Notion · Google Drive · Slack · CMS",
    metrics: "Faster production · Fewer review loops · Clear provenance",
  },
  service: {
    name: "Service Workbench",
    title: "Resolve the case with the whole story.",
    description:
      "Bring customer history, product context, and next-best actions into every service moment.",
    points: ["Unified case context", "Suggested next actions", "Escalation governance"],
    integrations: "Zendesk · Intercom · Salesforce · Slack · Jira",
    metrics: "Faster resolution · Better handoffs · Auditable actions",
  },
  productengineering: {
    name: "Product & Engineering Workbench",
    title: "Ship with context, not ceremony.",
    description:
      "Connect customer signal, product decisions, delivery plans, and release health in one workspace.",
    points: ["Signal-to-roadmap context", "Release and dependency view", "Governed change history"],
    integrations: "GitHub · Jira · Linear · Sentry · Slack · Figma",
    metrics: "Shorter planning cycles · Fewer surprises · Stronger release memory",
  },
  humanresources: {
    name: "People Workbench",
    title: "Make people operations more human and more clear.",
    description:
      "Organize policy, onboarding, requests, and team context without losing care or accountability.",
    points: ["Role-aware people context", "Policy-linked workflows", "Private, governed actions"],
    integrations: "BambooHR · Workday · Slack · Notion · Google Workspace",
    metrics: "Faster onboarding · Clearer policy access · Stronger continuity",
  },
  legal: {
    name: "Legal Workbench",
    title: "Keep obligations attached to the work.",
    description:
      "Contracts, approvals, obligations, and risk signals assembled for confident legal operations.",
    points: ["Obligation tracking", "Risk-classified review", "Evidence-linked approvals"],
    integrations: "DocuSign · Ironclad · Salesforce · Drive · Slack",
    metrics: "Faster review · Fewer missed obligations · Complete evidence",
  },
  support: {
    name: "Support Workbench",
    title: "Ticket triage with the customer context intact.",
    description:
      "Compile tickets, history, product signals, and escalation paths into one governed support surface.",
    points: ["Context-rich triage", "Proactive escalation signals", "Response governance"],
    integrations: "Zendesk · Intercom · Jira · Slack · Salesforce",
    metrics: "Faster triage · Better deflection · Consistent escalation",
  },
  founderops: {
    name: "Founder Ops Workbench",
    title: "Keep strategy close to reality.",
    description:
      "Run the company from a living view of runway, priorities, commitments, and operating signals.",
    points: ["Strategy-to-execution context", "Runway and priority view", "Decision memory"],
    integrations: "Stripe · Notion · Linear · Slack · HubSpot",
    metrics: "Clearer decisions · Less context hunting · Compounding memory",
  },
  ops: {
    name: "Operations Workbench",
    title: "The operating details, finally in view.",
    description:
      "Coordinate facilities, vendors, requests, and recurring operations through one accountable workspace.",
    points: ["Vendor and request context", "Recurring work queues", "Evidence-linked completion"],
    integrations: "Ramp · Slack · Drive · Asana · Google Calendar",
    metrics: "Fewer dropped requests · Clear ownership · Reliable follow-through",
  },
  personal: {
    name: "Personal Workbench",
    title: "A workspace that keeps up with you.",
    description:
      "Your notes, commitments, conversations, and next actions organized around the way you actually work.",
    points: ["Private context layer", "Action-oriented notes", "Resumable work history"],
    integrations: "Calendar · Gmail · Notes · Drive · Slack",
    metrics: "Less re-orientation · Better follow-through · Your context, yours",
  },
};

function SuiteNav() {
  return (
    <nav className="suite-nav">
      <div className="suite-nav-inner">
        <Link href="/" className="suite-logo" aria-label="IntegrateWise home">
          <span className="suite-logo-mark">
            <span />
          </span>
          <span>INTEGRATEWISE</span>
        </Link>
        <div className="suite-links">
          <Link href="/platform">Platform</Link>
          <Link className="suite-nav-product" href="/spine-workspace">
            <span className="suite-product-dot" />
            Spine Workspace
          </Link>
          <span className="suite-dropdown">
            Workbenches <ChevronDown size={13} />
            <span className="suite-menu">
              <Link href="/solutions/sales">Sales</Link>
              <Link href="/solutions/marketing">Marketing</Link>
              <Link href="/solutions/cs">Customer success</Link>
              <Link href="/solutions/technical-account-success">Technical account success</Link>
              <Link href="/solutions/finance">Finance</Link>
              <Link href="/solutions/revops">RevOps</Link>
              <Link href="/solutions/businessops">Business ops</Link>
              <Link href="/solutions/content">Content</Link>
              <Link href="/solutions/service">Service</Link>
              <Link href="/solutions/productengineering">Product & engineering</Link>
              <Link href="/solutions/support">Support</Link>
              <Link href="/solutions/personal">Personal</Link>
            </span>
          </span>
          <span className="suite-dropdown">
            Explore <ChevronDown size={13} />
            <span className="suite-menu">
              <Link href="/use-cases">Use cases</Link>
              <Link href="/architecture">Architecture</Link>
              <Link href="/governance">Governance</Link>
              <Link href="/resources">Resources</Link>
              <Link href="/blog">Journal</Link>
            </span>
          </span>
          <Link href="/integrations">Integrations</Link>
          <Link href="/security">Security</Link>
          <Link href="/pricing">Pricing</Link>
          <Link href="/auth">Sign in</Link>
        </div>
        <Link className="button button-primary suite-nav-cta" href="/contact">
          Talk to us <ArrowUpRight size={15} />
        </Link>
      </div>
    </nav>
  );
}

function SuiteFooter() {
  return (
    <footer className="suite-footer">
      <div>
        <Link href="/" className="suite-logo">
          <span className="suite-logo-mark">
            <span />
          </span>
          <span>INTEGRATEWISE</span>
        </Link>
        <p>The Operational Continuity Platform.</p>
      </div>
      <div className="suite-footer-links">
        <div>
          <span className="mono">PLATFORM</span>
          <Link href="/platform">IntegrateWise</Link>
          <Link href="/security">Trust center</Link>
          <Link href="/integrations">Integrations</Link>
          <Link href="/architecture">Architecture</Link>
          <Link href="/governance">Governance</Link>
        </div>
        <div>
          <span className="mono">PRODUCT</span>
          <Link href="/spine-workspace">Spine Workspace</Link>
          <Link href="/activation">Activation</Link>
          <Link href="/demo">Guided demo</Link>
        </div>
        <div>
          <span className="mono">WORKBENCHES</span>
          <Link href="/solutions/sales">Sales</Link>
          <Link href="/solutions/cs">Customer success</Link>
          <Link href="/solutions/finance">Finance</Link>
          <Link href="/solutions/revops">RevOps</Link>
        </div>
        <div>
          <span className="mono">COMPANY</span>
          <Link href="/about">About</Link>
          <Link href="/customers">Customers</Link>
          <Link href="/case-studies">Case studies</Link>
          <Link href="/careers">Careers</Link>
          <Link href="/contact">Contact</Link>
        </div>
      </div>
      <div className="suite-footer-bottom">
        <span>© 2026 IntegrateWise</span>
        <span>Context. Capability. Continuity.</span>
      </div>
    </footer>
  );
}

export function MarketingRoute({ slug }: { slug: string[] }) {
  const key = slug.join("/");
  const solutionKey = slug[0] === "solutions" ? slug[1] : slug[0];
  const solution = solutions[solutionKey];
  const content = solution
    ? {
        eyebrow: solution.name,
        title: solution.title,
        description: solution.description,
        points: solution.points,
        integrations: solution.integrations,
        metrics: solution.metrics,
        cta: "Start free",
      }
    : (routes[key] ?? {
        eyebrow: "IntegrateWise",
        title: "One spine. Every operation. Governed.",
        description:
          "Turn fragmented tools into a living context layer for clearer decisions, governed execution, and continuous memory.",
        points: [
          "Context that follows the work",
          "Actions governed by policy",
          "Reality reconciled at the source",
        ],
        cta: "Start free",
      });
  return (
    <main className="route-page">
      <SuiteNav />
      <section className="route-hero">
        <div className="route-copy">
          <span className="eyebrow">
            <Sparkles size={14} /> {content.eyebrow}
          </span>
          <h1>{content.title}</h1>
          <p>{content.description}</p>
          <div className="route-actions">
            <Link
              className="button button-primary"
              href={
                solution
                  ? "/activation"
                  : key === "spine-workspace" || key === "demo"
                    ? "/demo"
                    : "/contact"
              }
            >
              {content.cta} <ArrowUpRight size={16} />
            </Link>
            <Link className="button button-ghost" href="/spine-workspace">
              Explore Spine Workspace
            </Link>
          </div>
        </div>
        <div className="route-orbit" aria-label="Governed operational context visualization">
          <div className="orbit-core">
            <ShieldCheck size={30} />
            <span>
              GOVERNED
              <br />
              SUITE
            </span>
          </div>
          <div className="orbit-node node-one">Context</div>
          <div className="orbit-node node-two">Intent</div>
          <div className="orbit-node node-three">Evidence</div>
        </div>
      </section>
      <section className="route-details">
        <div>
          <span className="eyebrow">Built into the flow</span>
          <h2>
            {solution
              ? "The workbench for the work that matters."
              : "Make the next decision with the whole picture."}
          </h2>
        </div>
        <div className="route-points">
          {content.points.map((point) => (
            <div className="route-point" key={point}>
              <Check size={18} />
              <span>{point}</span>
            </div>
          ))}
        </div>
      </section>
      {(solution || content.integrations) && (
        <section className="route-proof">
          <div>
            <span className="section-label mono">CONNECTED SYSTEMS</span>
            <p>{content.integrations}</p>
          </div>
          <div>
            <span className="section-label mono">OUTCOMES</span>
            <p>{content.metrics}</p>
          </div>
        </section>
      )}
      <SuiteFooter />
    </main>
  );
}
