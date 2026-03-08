/**
 * Finance — Role-Domain Module Registry
 *
 * First domain-specific modules for FINANCE (Invoice Approvals).
 * Other FINANCE nav items still use business-ops fallback in content-router.
 *
 * Folder: /components/onboarding/role-domain/finance/
 * Domain: FINANCE
 */

export const invoiceApprovals = () => import("../../../domains/finance/invoice-approvals-view");

// ─── Happy Path (L2) ───────────────────────────────────────────────────────
export const financeToday = () => import("../../../cognitive/domain-happy-path/domain-happy-path-views").then((m) => ({ default: m.FinanceTodayView }));
export const financeStrategy = () => import("../../../cognitive/domain-happy-path/domain-happy-path-views").then((m) => ({ default: m.FinanceStrategyView }));
export const financeDecisions = () => import("../../../cognitive/domain-happy-path/domain-happy-path-views").then((m) => ({ default: m.FinanceDecisionsView }));
