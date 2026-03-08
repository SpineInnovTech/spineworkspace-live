/**
 * Procurement — Role-Domain Module Registry
 *
 * First domain-specific module: Renewals. Other PROCUREMENT nav items use business-ops fallback in content-router.
 *
 * Folder: /components/onboarding/role-domain/procurement/
 * Domain: PROCUREMENT
 */

export const renewals = () => import("../../../domains/procurement/renewals-view");
