/** Fictional display data for local screenshot capture only. Never imported by an app. */
export const EXAMPLE_ACCOUNT = "Northstar Example Co.";
export const TENANT = "tenant-demo";
const stamp = () => new Date().toISOString();
const entity = (type, id, name, fields = {}) => ({
  id, entity_type: type, name, status: "in_progress", metadata: {},
  tenant_id: TENANT, source_tool: "fictional-example", source_id: id,
  created_at: stamp(), updated_at: stamp(), ...fields,
});
export function exampleEntities() {
  const rows = {
    work: ["Prepare the account review", "Confirm the integration milestone", "Review the proposed customer follow-up", "Resolve the open support question"].map((name, i) => entity("work", `example-work-${i + 1}`, name, { status: i === 2 ? "needs_review" : "in_progress" })),
    goal: [entity("goal", "example-goal", "Prepare a confident rollout decision", { title: "Prepare a confident rollout decision", description: "Confirm the integration milestone before the account review", goal_type: "strategic", period_type: "quarter", period_start: "2026-10-01", period_end: "2026-12-31", current_value: 2, target_value: 4, target_unit: "checkpoints", progress: 50, owner: "Example account owner", priority: "high", metadata: { progress: 50 } })],
    decision: [entity("decision", "example-decision", "Request evidence before a new commitment", { status: "pending_review" })],
    account: [entity("account", "example-account", EXAMPLE_ACCOUNT, { account_name: EXAMPLE_ACCOUNT, owner: "Example account owner", csm: "Example account owner", segment: "Enterprise", health_score: 74, status: "watch", arr: 120000 })],
    opportunity: [
      entity("opportunity", "example-opportunity-1", "Northstar rollout expansion", { company_name: EXAMPLE_ACCOUNT, amount: 42000, stage: "Proposal", probability: 60, assignee: "Example account owner", expected_close_date: "2026-12-01" }),
      entity("opportunity", "example-opportunity-2", "Northstar additional team", { company_name: EXAMPLE_ACCOUNT, amount: 18000, stage: "Discovery", probability: 30, assignee: "Example account owner", expected_close_date: "2026-12-15" }),
    ],
    account_health: [entity("account_health", "example-health", EXAMPLE_ACCOUNT, { account_id: "example-account", account_name: EXAMPLE_ACCOUNT, health_band: "YELLOW", health_score: 74, open_risks: 1, open_incidents: 1, adoption_blockers: 1, renewal_date: "2026-12-01", owner: "Example technical owner", last_review_at: stamp() })],
    invoice: [
      entity("invoice", "example-invoice-1", "Northstar platform subscription", { invoice_number: "EXAMPLE-001", customer_name: EXAMPLE_ACCOUNT, amount: 12000, status: "Sent", issue_date: "2026-10-20", due_date: "2026-11-20" }),
      entity("invoice", "example-invoice-2", "Northstar implementation", { invoice_number: "EXAMPLE-002", customer_name: EXAMPLE_ACCOUNT, amount: 6000, status: "Draft", issue_date: "2026-10-24", due_date: "2026-11-24" }),
    ],
    workflow: [entity("workflow", "example-workflow", "Northstar rollout review", { status: "running", steps: 4, completed: 2, description: "Account, technical and commercial review", owner: "Example operations owner" })],
    process: [entity("process", "example-process", "Customer commitment review", { status: "active", owner: "Example operations owner" })],
    project: [entity("project", "example-project", "Northstar rollout", { status: "in_progress", progress: 65, owner: "Example technical owner" })],
    resource_allocation: [entity("resource_allocation", "example-resource", "Rollout team", { utilization: 65, allocation_percent: 65 })],
    ops_metric: [entity("ops_metric", "example-metric", "Review checkpoints", { value: 2, target: 4, unit: "checkpoints" })],
    deal: [entity("deal", "example-deal", "Northstar rollout expansion", { deal_name: "Northstar rollout expansion", account_name: EXAMPLE_ACCOUNT, accountName: EXAMPLE_ACCOUNT, amount: 42000, value: 42000, stage: "Proposal", probability: 60, owner: { name: "Example account owner", initials: "EA" }, close_date: "2026-12-01", closeDate: "2026-12-01" })],
    territory: [entity("territory", "example-territory", "Northstar rollout coverage", { status: "In progress", owner: "Example revenue owner", region: "Example region", description: "Confirm account coverage before the rollout review", date: "2026-11-03" })],
    ticket: [entity("ticket", "example-ticket", "Confirm the integration milestone", { title: "Confirm the integration milestone", subject: "Confirm the integration milestone", status: "open", priority: "high", assignee: "Example support owner", customer: EXAMPLE_ACCOUNT, account_name: EXAMPLE_ACCOUNT, category: "technical" })],
    campaign: [entity("campaign", "example-campaign", "Northstar rollout briefing", { status: "active", type: "email", budget: 2400, spend: 600, total_leads: 8, total_sent: 24, total_opened: 16, total_clicked: 8, start_date: "2026-10-20", end_date: "2026-11-10", description: "A fictional customer rollout communication" })],
    roadmap_item: [entity("roadmap_item", "example-roadmap", "Integration milestone review", { title: "Integration milestone review", description: "Confirm rollout readiness with the technical owner", status: "in_progress", quarter: "Q4 2026", priority: "high", owner: "Example product owner", progress: 50 })],
    sprint: [entity("sprint", "example-sprint", "Rollout readiness sprint", { sprint_name: "Rollout readiness sprint", velocity: 18, completed_points: 18, committed_points: 24, status: "active", start_date: "2026-10-20", end_date: "2026-11-03" })],
    employee: [entity("employee", "example-person", "Example delivery lead", { employee_name: "Example delivery lead", first_name: "Example", last_name: "Delivery Lead", role: "Implementation lead", department: "Delivery", status: "active", email: "delivery@example.test", employment_type: "full_time" })],
    team: [entity("team", "example-team", "Rollout team", { department: "Delivery", member_count: 3 })],
    contract: [entity("contract", "example-contract", "Northstar rollout agreement", { contract_name: "Northstar rollout agreement", contract_type: "SERVICE_AGREEMENT", status: "PENDING_REVIEW", effective_date: "2026-11-01", end_date: "2027-10-31", renewal_date: "2027-10-01", auto_renew: false, total_value: 42000, risk_level: "MEDIUM", owner_id: "Example legal owner", account_id: "example-account", account_name: EXAMPLE_ACCOUNT })],
  };
  rows.business_goal = rows.goal.map(row => ({ ...row, entity_type: "business_goal" }));
  rows.strategic_objective = rows.goal.map(row => ({ ...row, entity_type: "strategic_objective", statement: row.title, category: "Customer rollout" }));
  rows.okr = rows.goal.map(row => ({ ...row, entity_type: "okr", status: "active", progress_percent: 50 }));
  rows.milestone = [entity("milestone", "example-milestone", "Confirm the integration date", { title: "Confirm the integration date", target_date: "2026-11-03", status: "in_progress" })];
  rows.board_update = [entity("board_update", "example-board-update", "Rollout decision briefing", { title: "Rollout decision briefing", status: "draft" })];
  rows.business_context = [entity("business_context", "example-context", "Northstar rollout", { description: "Customer commitment pending technical confirmation" })];
  return rows;
}
export function enrichProfile(profile) {
  const names = { "cs-today": "CS Today", "cs-accounts-hub": "Accounts", pipeline: "Pipeline", invoices: "Invoices", dashboard: "Dashboard", "operations-center": "Operations Center" };
  profile.selectedView.label = names[profile.selectedView.id] ?? profile.selectedView.label;
  profile.dimensions.activeEntityId = "example-account";
  profile.dimensions.activeWorkId = "example-work-1";
  profile.dimensions.roleIds = [profile.projectionId === "account-success" ? "cs-manager" : "sales-rep"];
  return profile;
}
export function enrichPayload(payload) {
  const wb = payload.workbench;
  wb.profile = enrichProfile(wb.profile);
  const all = exampleEntities();
  const projection = wb.projection_id;
  wb.entities = projection === "sales" || projection === "salesops" ? { opportunity: all.opportunity } : projection === "finance" ? { invoice: all.invoice } : projection === "technical-account-success" ? { account_health: all.account_health, account: all.account } : ["bizops", "operations", "businessops", "ops"].includes(projection) ? Object.fromEntries(["workflow", "process", "project", "resource_allocation", "ops_metric"].map(key => [key, all[key]])) : projection === "account-success" ? { account: all.account } : all;
  if (projection === "revops" && wb.profile.selectedView.id === "territories") wb.entities = { territory: all.territory };
  if (["my-work", "all-work", "work"].includes(wb.profile.selectedView.id) || (projection === "account-success" && wb.profile.selectedView.id === "dashboard")) wb.entities = Object.fromEntries(["work", "goal", "decision", "account"].map(key => [key, all[key]]));
  wb.timeline = ["Technical owner updated the milestone", "Support evidence attached to the review", "Customer follow-up prepared for review"].map((title, i) => ({ id: `example-event-${i}`, type: "record.updated", title, entity_id: "example-account", entity_type: "account", timestamp: stamp() }));
  wb.signals = [{ id: "example-signal", type: "commitment_review", severity: "high", entity_id: "example-account", entity_type: "account", title: "Integration milestone needs confirmation", description: "The latest update does not confirm the delivery date.", data: {}, created_at: stamp(), acknowledged: false }];
  wb.twinContext.recent_proposals = [{ id: "example-proposal", title: "Request a verified milestone update", description: "Ask the technical owner before making a new customer commitment.", status: "pending" }];
  wb.twinContext.entities = all.account;
  wb.readiness.overall_state = "ready";
  return payload;
}
export function exampleContext(projection = "account-success") {
  return {
    contextId: "example-review-context", tenantId: TENANT, expiresAt: new Date(Date.now() + 3600000).toISOString(),
    principal: { tenantId: TENANT, workspaceId: "workspace-tenant-demo", principalId: "principal-demo", sessionId: "example-session", roles: ["cs-manager"], permissions: [] },
    projection: { projectionId: projection }, selection: { entityId: "example-account", entityType: "account", fields: {} },
    entityContext: { anchor: { canonicalId: "example-account", canonicalType: "account", externalIdentities: [] } },
    formation: { state: "partial" }, knowledge: { items: [] }, memory: { user: [], work: [], session: [], entity: [], organization: [] },
    evidence: { items: [] }, capabilities: [], policy: {}, freshness: { status: "recent", sources: [] }, uncertainty: { items: [], unresolvedLinkCount: 1 }, returnState: { route: "/work" },
    businessContext: { objectiveId: "example-objective", objectiveLabel: "Confirm the integration milestone before making a commitment", goalId: "example-goal", goalLabel: "Prepare a confident rollout decision", owner: "Example account owner", businessArea: "Customer Success", timeline: "Next account review", kpis: [] },
  };
}
