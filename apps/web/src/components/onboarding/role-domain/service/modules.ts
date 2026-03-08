/**
 * Customer Service — Role-Domain Module Registry
 *
 * First domain-specific module: SLA Dashboard. Other SERVICE nav items use business-ops fallback in content-router.
 *
 * Folder: /components/onboarding/role-domain/service/
 * Domain: SERVICE
 */

export const slaDashboard = () => import("../../../domains/service/sla-dashboard-view");
