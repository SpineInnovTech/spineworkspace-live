import { headers } from "next/headers";
import { readWorkspaceIdentity } from "@/lib/server/workspace-identity";
import { AdminDashboardView } from "@/app/(workspace)/admin/_components/admin-dashboard-view";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  // The parent layout admits verified active owner/admin memberships. This
  // read supplies display metadata from the same identity authority.
  const identity = await readWorkspaceIdentity(new Headers(await headers()));
  const user = identity.status === 200 ? identity.user : null;
  return <AdminDashboardView identity={user ? {
    name: user.name,
    email: user.email,
    tenantName: user.tenantName,
    membershipRole: user.membershipRole,
  } : undefined} />;
}
