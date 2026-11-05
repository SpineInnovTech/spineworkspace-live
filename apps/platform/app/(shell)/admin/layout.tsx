import type { ReactNode } from "react";

import { OperatorOnlyNotice } from "@/components/board/operator-only-notice";

/**
 * The super-admin control plane is an operator surface, not a customer one.
 *
 * It used to render for any signed-in session. A customer session carries no
 * operator identity, so the Board cannot authorize it — the route now denies
 * and points at the operator console. The route is kept (not deleted) so the
 * migration is recorded rather than silently dropped.
 */
export default function AdminLayout({ children }: { children: ReactNode }) {
  void children;
  return <OperatorOnlyNotice surface="The super-admin control plane" />;
}
