/**
 * Finance — Role-Domain Module Registry
 *
 * Maps module IDs to lazy-loadable component imports.
 * All components originate from the finance domain vertical.
 *
 * Folder: /components/onboarding/role-domain/finance/
 * Domain: FINANCE
 */

// ─── Core Views ─────────────────────────────────────────────────────
export const dashboard = () => import("../../../domains/finance/dashboard");
export const invoiceApprovals = () => import("../../../domains/finance/invoice-approvals-view");
export const shell = () => import("../../../domains/finance/shell");

// ─── Financial Views ───────────────────────────────────────────────
export const revenue = () => import("../../../domains/finance/revenue-view");
export const expenses = () => import("../../../domains/finance/expenses-view");
export const invoices = () => import("../../../domains/finance/invoices-view");
export const reports = () => import("../../../domains/finance/reports-view");
export const forecasting = () => import("../../../domains/finance/forecasting-view");
export const budget = () => import("../../../domains/finance/budget-view");
export const billing = () => import("../../../domains/finance/billing-view");
export const accounting = () => import("../../../domains/finance/accounting-view");
export const tax = () => import("../../../domains/finance/tax-view");
export const payroll = () => import("../../../domains/finance/payroll-view");
export const collections = () => import("../../../domains/finance/collections-view");
export const paymentPortal = () => import("../../../domains/finance/payment-portal-view");
export const compliance = () => import("../../../domains/finance/compliance-view");
export const dataGovernance = () => import("../../../domains/finance/data-governance-view");

// ─── Happy Path (L2) ───────────────────────────────────────────────────────
export const financeToday = () =>
  import("../../../cognitive/domain-happy-path/domain-happy-path-views").then((m) => ({
    default: m.FinanceTodayView,
  }));
export const financeStrategy = () =>
  import("../../../cognitive/domain-happy-path/domain-happy-path-views").then((m) => ({
    default: m.FinanceStrategyView,
  }));
export const financeDecisions = () =>
  import("../../../cognitive/domain-happy-path/domain-happy-path-views").then((m) => ({
    default: m.FinanceDecisionsView,
  }));

// ─── Shell & Support ────────────────────────────────────────────────────────
export const fabricAdmin = () => import("../../../domains/finance/fabric-admin-view");
export const settings = () => import("../../../domains/finance/settings-view");
