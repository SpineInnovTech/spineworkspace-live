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
