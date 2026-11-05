import { OperatorOnlyNotice } from "@/components/board/operator-only-notice";

/**
 * Cross-tenant administration is an operator function. The Board is
 * tenant-scoped by construction and cannot enumerate other tenants.
 */
export default function TenantsPage() {
  return <OperatorOnlyNotice surface="Cross-tenant administration" />;
}
