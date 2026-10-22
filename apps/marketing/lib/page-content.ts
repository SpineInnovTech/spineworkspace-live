/**
 * Structured, verbatim page copy for the product marketing site.
 * Source: approved product-site content edition (17 Oct 2026). Brand rendered
 * as "Spine Workspace" per the approved public-copy update (18 Oct 2026). No fabricated metrics, screenshots, or
 * availability/certification claims — the spec forbids them; views are
 * described as product surfaces, not proven live data.
 */

export type ContentBlock =
  | { kind: "prose"; text: string }
  | { kind: "lead"; text: string }
  | { kind: "h2"; text: string }
  | { kind: "h3"; text: string }
  | { kind: "bullets"; items: string[] }
  | { kind: "defs"; items: { term: string; body: string }[] }
  | { kind: "steps"; items: string[] }
  | { kind: "note"; text: string }
  | { kind: "cards"; items: { title: string; body: string }[] }
  | { kind: "quote"; text: string };

export type PageCta = { label: string; href: string };

export type SitePage = {
  slug: string;
  seoTitle: string;
  metaDescription: string;
  eyebrow?: string;
  title: string;
  lead?: string;
  blocks: ContentBlock[];
  primaryCta: PageCta;
  secondaryCta?: PageCta;
};

const SIGNUP = "https://app.spineworkspace.com/signup?next=%2Fworkspace%2Fmy-work";

export const PRODUCT_PAGES: Record<string, SitePage> = {
  // ---------------------------------------------------------------- /product
  product: {
    slug: "product",
    seoTitle: "Product | Spine Workspace",
    metaDescription:
      "Discover Spine Workbench, Spine Twin, Spine Fabric, Spine Network MCP, and governed execution in a business-context workspace.",
    eyebrow: "Product overview",
    title: "A workspace built around business context.",
    lead: "Spine Workspace connects the facts, relationships, decisions, and work scattered across your authorized business tools. It brings that context to the people and AI surfaces that need it, with policy and accountability in the loop.",
    blocks: [
      { kind: "h2", text: "One product, distinct responsibilities" },
      {
        kind: "defs",
        items: [
          { term: "Spine Workbench — Work in context", body: "A role-aware workspace for priorities, accounts, tasks, communications, approvals, documents, and connected views. Move between personal, team, and organization perspectives as your authority allows." },
          { term: "Spine Twin — Think and act with context", body: "An AI counterpart that assembles relevant business context, explains recommendations, and helps turn intent into governed work. It collaborates with you; it does not assume your authority." },
          { term: "Spine Fabric — Preserve the business thread", body: "A governed context layer for linked entities, lineage, signals, commitments, decisions, and operational continuity. It respects the authority of source systems and the boundaries of each tenant and workspace." },
          { term: "Spine Network MCP — Connect compatible AI hosts", body: "A consistent, governed interface for authorized context discovery and capability invocation from hosts that support MCP." },
          { term: "Spine Runtime — Govern the work", body: "The policy, dispatch, observation, reconciliation, and approval path that separates what is proposed from what can actually be executed." },
          { term: "Spine Platform — Administer the operating environment", body: "The control plane for tenants, workspaces, access context, connected ecosystem, capability catalog, MCP network, governance, approvals, environment status, and operator tools." },
          { term: "Spine Marketplace — Extend the environment", body: "The place to discover and activate supported hosts, connectors, capabilities, and extensions as they become available." },
        ],
      },
      { kind: "h2", text: "Built for real organizational boundaries" },
      { kind: "prose", text: "Different people need different context. A founder may need a cross-functional operating picture; an account owner needs the customer's commitments and risks; an individual contributor needs the next authorized actions. Workbench projections reflect roles and access instead of giving everyone the same feed." },
      { kind: "h2", text: "From the source to the decision and back" },
      { kind: "prose", text: "Discover → Relate → Project → Propose → Approve → Execute → Observe → Reconcile." },
      { kind: "prose", text: "Each stage has a purpose. Reading data is not the same as modifying it. A suggestion is not approval. A successful API response is not, by itself, a verified business outcome." },
    ],
    primaryCta: { label: "Get started", href: SIGNUP },
    secondaryCta: { label: "How Spine works", href: "/product/how-it-works" },
  },

  // -------------------------------------------------- /product/how-it-works
  "how-it-works": {
    slug: "how-it-works",
    seoTitle: "How Spine Workspace Works | Context to Governed Action",
    metaDescription:
      "Follow the journey from One Auth and connected environments to Spine Fabric, role-based views, governed actions, and source-system reconciliation.",
    eyebrow: "Product flow",
    title: "From scattered signals to work that keeps moving.",
    lead: "Spine Workspace follows a simple principle: understand the source, preserve the context, respect authority, and verify the result.",
    blocks: [
      { kind: "h2", text: "Six governed steps from identity to verified outcome" },
      { kind: "h3", text: "Step 1: Establish who is working" },
      { kind: "prose", text: "One Auth connects identity to the right tenant and workspace. Your role, membership, permissions, and host relationship determine what context and capabilities may be used." },
      { kind: "h3", text: "Step 2: Discover an authorized environment" },
      { kind: "prose", text: "Spine identifies supported providers, resources, events, capabilities, tools, and host-connected assets that are actually exposed and permitted. Discovery is not consent to read everything or run every action." },
      { kind: "h3", text: "Step 3: Assemble business context" },
      { kind: "prose", text: "Spine Fabric relates source records to accounts, people, work items, timelines, decisions, and commitments. Provenance helps answer not only what do we know? but where did it come from, and how current is it?" },
      { kind: "h3", text: "Step 4: Project context into work" },
      { kind: "prose", text: "Workbench shows the relevant context for your role. Spine Twin can retrieve and reason over allowed context. Supported external AI hosts can access governed context through Spine Network MCP." },
      { kind: "h3", text: "Step 5: Turn intent into an authorized action" },
      { kind: "prose", text: "An intended action becomes a capability request evaluated against identity, binding, scope, and policy. Where approval is required, a human reviews the proposed change before execution." },
      { kind: "h3", text: "Step 6: Observe and reconcile the outcome" },
      { kind: "prose", text: "Spine reads back the outcome where supported, correlates it with the original request, and updates the applicable continuity record. Failed, partial, or unverified actions remain distinguishable from confirmed outcomes." },
      { kind: "h2", text: "Two ways to begin" },
      { kind: "bullets", items: [
        "From a product page: Get started → Sign up or sign in → Select organization and role → Connect authorized environment → Open Workbench.",
        "From a compatible AI host: Add Spine Network MCP → Authenticate with One Auth → Grant permitted scopes → Connect workspace → Use governed Spine capabilities in the host.",
      ] },
    ],
    primaryCta: { label: "Get started", href: SIGNUP },
    secondaryCta: { label: "Connect an AI host", href: "/connect/hosts" },
  },

  // ------------------------------------------------------ /product/workbench
  workbench: {
    slug: "workbench",
    seoTitle: "Spine Workbench | Your Work, With Context",
    metaDescription:
      "Explore a role-aware workspace for accounts, tasks, commitments, approvals, communications, and live governed business context.",
    eyebrow: "The human workspace",
    title: "See the work. See the why. Know what comes next.",
    lead: "Spine Workbench is where connected business context becomes usable daily work. Instead of switching between disconnected summaries, follow the record, relationship, decision, and next action in one coherent view.",
    blocks: [
      { kind: "h2", text: "Start with your work" },
      { kind: "defs", items: [
        { term: "My Work", body: "A focused picture of priorities, owned actions, important changes, and items requiring attention." },
        { term: "Inbox and Communications", body: "Bring authorized communication context into the work it concerns—without erasing the original message or its source." },
        { term: "Tasks and My Queue", body: "Move commitments from conversations into accountable work with ownership and status." },
        { term: "Approvals", body: "Review proposed changes, their source context, intended impact, and authorization state." },
        { term: "Knowledge and Notes", body: "Keep useful understanding linked to the people, accounts, and work it informs." },
        { term: "Activity and Recent Work", body: "Find the thread of what changed, who acted, and what remains open." },
      ] },
      { kind: "h2", text: "One workspace. Different responsibilities." },
      { kind: "prose", text: "Switch between personal, team, and organization perspectives when your role permits it. Domain-specific views can surface the details needed by Sales, Customer Success, Finance, Operations, Engineering, and other teams without giving every user unrestricted visibility." },
      { kind: "h2", text: "A canvas for the way work actually happens" },
      { kind: "prose", text: "Combine documents, structured records, connected views, relevant context, and capability-backed actions in one place. Context should remain connected to its source, even when the presentation changes." },
      { kind: "note", text: "Workbench views reflect the connected sources and permissions active in your workspace, keeping source lineage and freshness visible." },
    ],
    primaryCta: { label: "Open your workspace", href: SIGNUP },
    secondaryCta: { label: "Explore Spine Fabric", href: "/product/fabric" },
  },

  // --------------------------------------------------------- /product/fabric
  fabric: {
    slug: "fabric",
    seoTitle: "Spine Fabric | Governed Business Context and Continuity",
    metaDescription:
      "Connect business facts, relationships, signals, provenance, and decisions in a governed context layer that works across authorized surfaces.",
    eyebrow: "The context and continuity layer",
    title: "The business thread behind every tool.",
    lead: "Applications store records. Teams make decisions. AI sees only what a session or connection reveals. Spine Fabric links the authorized facts and relationships needed to understand the work across all three.",
    blocks: [
      { kind: "h2", text: "More than a collection of records" },
      { kind: "defs", items: [
        { term: "Business entities", body: "Accounts, people, organizations, work items, and other modeled resources." },
        { term: "Relationships", body: "How entities, events, commitments, and people are connected." },
        { term: "Signals", body: "Relevant changes, risks, opportunities, and operational events." },
        { term: "Provenance", body: "Source references, lineage, timestamps, and confidence boundaries." },
        { term: "Continuity", body: "Decisions, commitments, proposals, approvals, and observed outcomes that remain useful beyond a single interaction." },
      ] },
      { kind: "h2", text: "Truth with boundaries" },
      { kind: "prose", text: "Spine Fabric does not declare itself the system of record for every field. Source systems remain authoritative. Where sources disagree, the right response is to preserve lineage, expose the conflict, and resolve it through an authorized process." },
      { kind: "h2", text: "Context for people and machines" },
      { kind: "prose", text: "The same business relationships can be projected into Workbench, retrieved by Twin, or exposed through permitted Spine Network MCP capabilities. Each consumer receives only the context allowed by the applicable authority." },
      { kind: "h2", text: "Continuity, not uncontrolled memory" },
      { kind: "prose", text: "Useful context must have a lifecycle: discover, evaluate, promote when appropriate, update, and reconcile. Durable context does not mean retaining every conversation or ignoring privacy boundaries." },
    ],
    primaryCta: { label: "See how context becomes action", href: "/product/how-it-works" },
    secondaryCta: { label: "Explore Workbench", href: "/product/workbench" },
  },

  // ----------------------------------------------------------- /product/twin
  twin: {
    slug: "twin",
    seoTitle: "Spine Twin | A Context-Aware AI Counterpart",
    metaDescription:
      "Work with an AI counterpart grounded in authorized business context, explainable proposals, human approvals, and traceable execution.",
    eyebrow: "The AI counterpart",
    title: "An AI that understands the work behind the question.",
    lead: "Ask, \u201CWhat should I focus on for this account?\u201D The useful answer is not just a summary of a CRM record. It draws on the permitted history of commitments, recent conversations, open issues, risks, and decisions—and can show where that understanding came from.",
    blocks: [
      { kind: "prose", text: "Spine Twin works with Spine Fabric to assemble that context and help you decide what happens next." },
      { kind: "h2", text: "Ask in the language of work" },
      { kind: "bullets", items: [
        "\u201CWhat changed since our last customer review?\u201D",
        "\u201CWhich commitments are at risk and who owns them?\u201D",
        "\u201CWhy is this account marked for attention?\u201D",
        "\u201CDraft an update grounded in the current account timeline.\u201D",
        "\u201CPrepare a proposed action for my approval.\u201D",
      ] },
      { kind: "h2", text: "From answer to accountable action" },
      { kind: "prose", text: "Twin can help formulate capability intent, explain the proposed change, and navigate required review. Authorization belongs to policy and the person empowered to approve—not to the model's confidence." },
      { kind: "h2", text: "One interaction point, many supporting capabilities" },
      { kind: "prose", text: "Twin is the user-facing AI counterpart. Specialized context gathering, schema, triage, orchestration, and domain capabilities can support it without forcing users to juggle a separate chat for each internal function." },
      { kind: "h2", text: "Honest answers require visible limits" },
      { kind: "prose", text: "When information is missing, conflicting, stale, or outside your access, the experience should say so. Confidence is not evidence, and suggested action is not completed work." },
    ],
    primaryCta: { label: "Work with Spine Twin", href: SIGNUP },
    secondaryCta: { label: "Understand governed execution", href: "/product/runtime" },
  },

  // ---------------------------------------------------- /product/network-mcp
  "network-mcp": {
    slug: "network-mcp",
    seoTitle: "Spine Network MCP | Governed Context for AI Hosts",
    metaDescription:
      "Connect compatible AI hosts to governed business context and authorized capabilities through Spine Network MCP.",
    eyebrow: "The connection between AI hosts and business context",
    title: "Your AI host can do more when it knows the business.",
    lead: "Spine Network MCP gives compatible AI hosts a governed route to the business context and capabilities permitted in your Spine Workspace. It helps a host work with context that extends beyond its current conversation—without assuming access to every app in your organization.",
    blocks: [
      { kind: "h2", text: "One governed interface" },
      { kind: "prose", text: "Where supported, Spine Network MCP lets a host discover available Spine capabilities, request context, inspect relevant relationships or work, propose actions, and receive authorized outcomes." },
      { kind: "h2", text: "Bring the host. Keep the boundaries." },
      { kind: "prose", text: "The host may have its own connectors, tools, agents, and permissions. Spine discovers only what is exposed and allowed, binds it to the authenticated workspace, and applies its governance model to Spine-side operations. Host-level permissions and tool behavior still matter." },
      { kind: "h2", text: "Continue work across surfaces" },
      { kind: "prose", text: "Context gathered for a task can inform Workbench or Twin according to tenant and user authorization. Continuity is about preserving permitted business understanding, not copying entire host conversations into every workspace." },
      { kind: "h2", text: "Connect before marketplace publication" },
      { kind: "prose", text: "If your host supports a custom MCP server, follow its connection flow, authenticate through One Auth, and validate which capabilities are available. Marketplace listings are an additional distribution path, not a prerequisite for every supported custom connection." },
      { kind: "note", text: "Capability note: Host support, discovery visibility, available tools, and authorization vary by platform and workspace configuration." },
    ],
    primaryCta: { label: "Connect Spine Network MCP", href: "/connect/hosts" },
    secondaryCta: { label: "View connection guide", href: "/connect/hosts" },
  },

  // -------------------------------------------------------- /product/runtime
  runtime: {
    slug: "runtime",
    seoTitle: "Spine Runtime | Governed AI and Human Execution",
    metaDescription:
      "Separate proposals from execution with authorization, human approval, controlled dispatch, observation, and reconciliation.",
    eyebrow: "Governance for action",
    title: "An action should be authorized, observable, and accountable.",
    lead: "Getting an answer is one kind of work. Changing a customer record, notifying a team, or triggering an external workflow is another. Spine Runtime helps preserve that distinction.",
    blocks: [
      { kind: "h2", text: "Intent is not permission" },
      { kind: "prose", text: "A request is evaluated in the context of the user, tenant, workspace, connected capability, resource, and policy. A tool merely being discoverable does not make every operation permitted." },
      { kind: "h2", text: "Approval where it matters" },
      { kind: "prose", text: "For actions requiring explicit human authorization, the Workbench presents a proposal for review before a governed command is issued. Approval is tied to the intended action and scope." },
      { kind: "h2", text: "Execution is not the end of the story" },
      { kind: "prose", text: "Observe the provider response, correlate it with the original work, verify supported readback, and distinguish confirmed, failed, and unresolved outcomes. The resulting continuity is useful only when it reflects what actually happened." },
      { kind: "h2", text: "Built for bounded delegation" },
      { kind: "prose", text: "An AI agent cannot legitimately gain more authority simply because it calls another agent or tool. Policies and connection bindings define the ceiling of permitted actions." },
    ],
    primaryCta: { label: "Explore security and governance", href: "/security" },
    secondaryCta: { label: "Explore approvals", href: "/product/approvals" },
  },
};
