import type { WorkbookDomainId } from "./workbook-view-catalog";

/** Public presentation only. IA membership and host ownership stay in domain-catalog. */
export const PUBLIC_SOLUTION_CONTENT: Record<WorkbookDomainId, { headline: string; description: string; features: { title: string; description: string }[] }> = {
  executive: {
    headline: "Keep company decisions connected.",
    description: "Bring priorities, milestones and pending decisions into one FounderOps Workbench.",
    features: [
      { title: "Company priorities", description: "Review goals and the work linked to them." },
      { title: "Milestone context", description: "See reported progress and the evidence behind it." },
      { title: "Decision preparation", description: "Keep proposed next steps beside the business context." },
      { title: "Governed follow-through", description: "Review required approvals before supported actions proceed." },
    ],
  },
  sales: {
    headline: "Move the deal forward with context.",
    description: "Review opportunities, account history and the next commitment in one Sales Workbench.",
    features: [
      { title: "Pipeline", description: "Inspect recorded opportunities, stages and owners." },
      { title: "Account context", description: "Keep customer history beside the deal." },
      { title: "Next commitments", description: "Review follow-ups and outstanding work." },
      { title: "Prepared actions", description: "Assess proposals before authorizing supported actions." },
    ],
  },
  revops: {
    headline: "See the revenue story behind the pipeline.",
    description: "Connect recorded deal movement, forecast inputs and operating work in one RevOps Workbench.",
    features: [
      { title: "Pipeline visibility", description: "Review stages, values and opportunity owners." },
      { title: "Forecast context", description: "Inspect reported inputs and their source context." },
      { title: "Revenue work", description: "Track follow-ups across authorized revenue views." },
      { title: "Shared evidence", description: "Keep decisions linked to the records that inform them." },
    ],
  },
  customer_success: {
    headline: "Keep the customer commitment in view.",
    description: "Bring account context, open risks and the next customer review into one Customer Success Workbench.",
    features: [
      { title: "Account context", description: "Review the customer history available to your role." },
      { title: "Risks and commitments", description: "Keep open issues beside the next promised step." },
      { title: "Review preparation", description: "Prepare the account review with supporting evidence." },
      { title: "Technical context", description: "Open specialist views when your permissions allow them." },
    ],
  },
  support: {
    headline: "Resolve the issue with the account in view.",
    description: "Review tickets, customer context and the next response in one Support Workbench.",
    features: [
      { title: "Ticket queue", description: "Inspect reported issues, priorities and current state." },
      { title: "Customer context", description: "See which account and commitment an issue affects." },
      { title: "Ownership", description: "Keep the next response and responsible person visible." },
      { title: "Evidence and review", description: "Assess supporting information before making a new commitment." },
    ],
  },
  marketing: {
    headline: "Keep campaigns connected to the customer.",
    description: "Review campaign activity and related account work in one Marketing Workbench.",
    features: [
      { title: "Campaign activity", description: "Inspect recorded campaigns and their current state." },
      { title: "Reported results", description: "Review available campaign measures with their context." },
      { title: "Account continuity", description: "Keep customer communications linked to account work." },
      { title: "Prepared follow-ups", description: "Review proposed next steps before supported actions proceed." },
    ],
  },
  finance: {
    headline: "See the context behind the numbers.",
    description: "Review invoices, commercial commitments and related work in one Finance Workbench.",
    features: [
      { title: "Invoices", description: "Inspect recorded amounts, dates and invoice state." },
      { title: "Account context", description: "Keep the customer and commercial history in view." },
      { title: "Outstanding work", description: "Track the review or follow-up a record needs." },
      { title: "Controlled decisions", description: "Review evidence and required approvals before action." },
    ],
  },
  operations: {
    headline: "Keep the operating work moving.",
    description: "Bring processes, resources and rollout milestones into one Operations Workbench.",
    features: [
      { title: "Processes and workflows", description: "Review reported steps and their current state." },
      { title: "Resource context", description: "Inspect available allocation and utilization records." },
      { title: "Delivery milestones", description: "Keep rollout work connected to accountable owners." },
      { title: "Cross-team continuity", description: "Carry the evidence and next step into the handoff." },
    ],
  },
  product: {
    headline: "Keep the roadmap close to the customer.",
    description: "Review roadmap items and the account context behind them in one Product Workbench.",
    features: [
      { title: "Roadmap", description: "Inspect planned work and its recorded progress." },
      { title: "Customer context", description: "Understand the account need behind a priority." },
      { title: "Milestone review", description: "Keep technical updates beside the next product commitment." },
      { title: "Decision continuity", description: "Preserve the evidence behind prioritization and follow-up." },
    ],
  },
  engineering: {
    headline: "Connect delivery work to the commitment.",
    description: "Review sprints, technical progress and related customer work in one Engineering Workbench.",
    features: [
      { title: "Sprint visibility", description: "Inspect recorded sprint progress and delivery measures." },
      { title: "Technical context", description: "Keep implementation information beside the work." },
      { title: "Delivery commitments", description: "Review the milestone before promising a new date." },
      { title: "Evidence and handoff", description: "Carry supported updates into the next team review." },
    ],
  },
  people: {
    headline: "Keep people work connected and scoped.",
    description: "Review team records and related operating work in one People Workbench.",
    features: [
      { title: "Team records", description: "Inspect the employee information your role can access." },
      { title: "Responsibility", description: "Keep roles and accountable owners visible." },
      { title: "People operations", description: "Review available onboarding and team-work records." },
      { title: "Scoped access", description: "Keep sensitive information within verified permissions." },
    ],
  },
  legal: {
    headline: "Review the agreement with its context.",
    description: "Bring contracts, risk and pending review into one Legal Workbench.",
    features: [
      { title: "Contracts", description: "Inspect recorded agreements, dates and current state." },
      { title: "Review queue", description: "See which agreements still require attention." },
      { title: "Account context", description: "Keep commercial intent beside the agreement." },
      { title: "Governed decisions", description: "Review supporting evidence before authorizing the next step." },
    ],
  },
  platform: {
    headline: "Connect the workspace. Govern its capabilities.",
    description: "Review supported connections, access and operational controls within your workspace permissions.",
    features: [
      { title: "Connected ecosystem", description: "Review permitted connections and available capabilities." },
      { title: "Access and governance", description: "Manage scoped access and required approvals." },
      { title: "Runtime visibility", description: "Inspect reported service state and operational evidence." },
      { title: "Operator controls", description: "Cross-tenant controls require separate verified operator authorization." },
    ],
  },
};
