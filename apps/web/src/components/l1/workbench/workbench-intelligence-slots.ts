/**
 * Shared semantic placement vocabulary for the role-composed Workbench.
 *
 * A slot names the part of the person's work where grounded guidance may
 * appear. It does not create a panel, request inference, or guarantee that
 * anything will render.
 */

export const WORKBENCH_INTELLIGENCE_SLOTS = {
  home: ["home.focus-now", "home.prepared"],
  work: ["work.item.header", "work.item.detail"],
  context: ["context.overview", "context.risk", "context.commitments"],
  meeting: ["meeting.preparation", "meeting.follow-up"],
  knowledge: ["knowledge.answer", "knowledge.evidence"],
  approval: ["approval.execution-plan"],
  timeline: ["timeline.outcome"],
  leads: ["leads.detail", "leads.risk", "leads.next-step"],
  sales: ["sales.pipeline", "sales.deal", "sales.forecast"],
  accounts: ["account.overview.health", "account.renewal", "account.success-plan"],
  marketing: ["campaign.performance", "campaign.attribution"],
  revops: ["revops.pipeline", "revops.forecast", "revops.decision"],
  product: ["product.incident", "product.release", "product.roadmap"],
  finance: ["finance.invoice", "finance.vendor", "finance.contract"],
  service: ["service.ticket", "service.sla", "service.incident"],
  procurement: ["procurement.renewal", "procurement.vendor", "procurement.contract"],
  it: ["it.system", "it.access", "it.incident"],
  bizops: ["bizops.metric", "bizops.decision", "bizops.workflow"],
  education: ["education.student-risk", "education.assignment"],
  personal: ["personal.focus", "personal.decision"],
} as const;

export type WorkbenchIntelligenceSurface =
  (typeof WORKBENCH_INTELLIGENCE_SLOTS)[keyof typeof WORKBENCH_INTELLIGENCE_SLOTS][number];

/** The minimum route-level input required to choose a sensible default slot. */
export interface WorkbenchSlotContext {
  route: string;
  viewId: string;
  domain?: string;
  view?: string;
}

const DOMAIN_SLOTS: Record<string, readonly WorkbenchIntelligenceSurface[]> = {
  CUSTOMER_SUCCESS: WORKBENCH_INTELLIGENCE_SLOTS.accounts,
  SALES: WORKBENCH_INTELLIGENCE_SLOTS.sales,
  MARKETING: WORKBENCH_INTELLIGENCE_SLOTS.marketing,
  REVOPS: WORKBENCH_INTELLIGENCE_SLOTS.revops,
  PRODUCT_ENGINEERING: WORKBENCH_INTELLIGENCE_SLOTS.product,
  FINANCE: WORKBENCH_INTELLIGENCE_SLOTS.finance,
  SERVICE: WORKBENCH_INTELLIGENCE_SLOTS.service,
  PROCUREMENT: WORKBENCH_INTELLIGENCE_SLOTS.procurement,
  IT_ADMIN: WORKBENCH_INTELLIGENCE_SLOTS.it,
  STUDENT_TEACHER: WORKBENCH_INTELLIGENCE_SLOTS.education,
  BIZOPS: WORKBENCH_INTELLIGENCE_SLOTS.bizops,
  PERSONAL: WORKBENCH_INTELLIGENCE_SLOTS.personal,
};

const MODULE_SLOTS: Record<string, readonly WorkbenchIntelligenceSurface[]> = {
  "CUSTOMER_SUCCESS:accounts": WORKBENCH_INTELLIGENCE_SLOTS.accounts,
  "CUSTOMER_SUCCESS:renewals": ["account.renewal"],
  "CUSTOMER_SUCCESS:meetings": WORKBENCH_INTELLIGENCE_SLOTS.meeting,
  "CUSTOMER_SUCCESS:tasks": WORKBENCH_INTELLIGENCE_SLOTS.work,
  "SALES:pipeline": ["sales.pipeline"],
  "SALES:deals": ["sales.deal"],
  "SALES:forecasting": ["sales.forecast"],
  "MARKETING:leads": WORKBENCH_INTELLIGENCE_SLOTS.leads,
  "MARKETING:campaigns": ["campaign.performance"],
  "MARKETING:attribution": ["campaign.attribution"],
  "REVOPS:pipeline": ["revops.pipeline"],
  "REVOPS:forecasting": ["revops.forecast"],
  "PRODUCT_ENGINEERING:incident-queue": ["product.incident"],
  "PRODUCT_ENGINEERING:releases": ["product.release"],
  "PRODUCT_ENGINEERING:roadmap": ["product.roadmap"],
  "FINANCE:invoice-approvals": ["finance.invoice"],
  "SERVICE:tickets": ["service.ticket"],
  "SERVICE:sla-dashboard": ["service.sla"],
  "PROCUREMENT:renewals": ["procurement.renewal"],
  "PROCUREMENT:vendors": ["procurement.vendor"],
  "PROCUREMENT:contracts": ["procurement.contract"],
  "IT_ADMIN:systems": ["it.system"],
  "IT_ADMIN:permissions": ["it.access"],
  "BIZOPS:metrics": ["bizops.metric"],
  "BIZOPS:decision-log": ["bizops.decision"],
  "PERSONAL:hub-home": ["personal.focus"],
  "PERSONAL:hub-today": ["personal.focus"],
  "PERSONAL:decision-log": ["personal.decision"],
};

/** Views with an entity-local slot should not receive a second page-level card. */
const MODULES_WITH_OWNED_PLACEMENT = new Set([
  "CUSTOMER_SUCCESS:accounts",
  "MARKETING:leads",
  "BIZOPS:leads",
  "BIZOPS:entity-360",
  "CUSTOMER_SUCCESS:entity-360",
]);

export function moduleOwnsIntelligencePlacement(context: WorkbenchSlotContext): boolean {
  const domain = context.domain?.trim().toUpperCase() || "";
  const viewId = context.viewId.trim().toLowerCase();
  return MODULES_WITH_OWNED_PLACEMENT.has(`${domain}:${viewId}`);
}

/**
 * Gives a view author the semantic slots most likely to belong beside their
 * work. This is intentionally a suggestion only: an intervention still has to
 * match the exact slot and arrive from the Continuity Bridge before it renders.
 */
export function getWorkbenchIntelligenceSlots(
  context: WorkbenchSlotContext
): readonly WorkbenchIntelligenceSurface[] {
  const route = context.route.split("?")[0].toLowerCase();
  const domain = context.domain?.trim().toUpperCase() || "";
  const viewId = context.viewId.trim().toLowerCase();
  const moduleSlots = MODULE_SLOTS[`${domain}:${viewId}`];

  if (domain === "PERSONAL" || route.startsWith("/personal/")) {
    return moduleSlots || WORKBENCH_INTELLIGENCE_SLOTS.personal;
  }
  if (viewId === "dashboard" || route.endsWith("/dashboard")) {
    return WORKBENCH_INTELLIGENCE_SLOTS.home;
  }
  return moduleSlots || DOMAIN_SLOTS[domain] || WORKBENCH_INTELLIGENCE_SLOTS.work;
}
