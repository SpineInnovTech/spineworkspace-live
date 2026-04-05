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
export const dashboard = () => import("@/components/l1/domains/finance/dashboard");
export const invoiceApprovals = () => import("@/components/l1/domains/finance/invoice-approvals-view");
export const shell = () => import("@/components/l1/domains/finance/shell");

// ─── Financial Views ───────────────────────────────────────────────
export const revenue = () => import("@/components/l1/domains/finance/revenue-view");
export const expenses = () => import("@/components/l1/domains/finance/expenses-view");
export const invoices = () => import("@/components/l1/domains/finance/invoices-view");
export const reports = () => import("@/components/l1/domains/finance/reports-view");
export const forecasting = () => import("@/components/l1/domains/finance/forecasting-view");
export const budget = () => import("@/components/l1/domains/finance/budget-view");
export const billing = () => import("@/components/l1/domains/finance/billing-view");
export const accounting = () => import("@/components/l1/domains/finance/accounting-view");
export const tax = () => import("@/components/l1/domains/finance/tax-view");
export const payroll = () => import("@/components/l1/domains/finance/payroll-view");
export const collections = () => import("@/components/l1/domains/finance/collections-view");
export const paymentPortal = () => import("@/components/l1/domains/finance/payment-portal-view");
export const compliance = () => import("@/components/l1/domains/finance/compliance-view");
export const dataGovernance = () => import("@/components/l1/domains/finance/data-governance-view");

// ─── Happy Path (L2) ───────────────────────────────────────────────────────
export const financeToday = () =>
  import("@/components/l2/cognitive/domain-happy-path/domain-happy-path-views").then((m) => ({
    default: m.FinanceTodayView,
  }));
export const financeStrategy = () =>
  import("@/components/l2/cognitive/domain-happy-path/domain-happy-path-views").then((m) => ({
    default: m.FinanceStrategyView,
  }));
export const financeDecisions = () =>
  import("@/components/l2/cognitive/domain-happy-path/domain-happy-path-views").then((m) => ({
    default: m.FinanceDecisionsView,
  }));

// ─── Shell & Support ────────────────────────────────────────────────────────
export const fabricAdmin = () => import("@/components/l1/domains/finance/fabric-admin-view");
export const settings = () => import("@/components/l1/domains/finance/settings-view");
