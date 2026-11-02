import "server-only";
import { resolveAuthorizedNavigation, type AuthorizedNavigation } from "@/lib/navigation/authorized-navigation";
import { readWorkspaceIdentity, type WorkspaceIdentity } from "./workspace-identity";

export function navigationForIdentity(user: WorkspaceIdentity): AuthorizedNavigation {
  return resolveAuthorizedNavigation({
    tenantId: user.tenantId,
    workspaceId: user.workspaceId,
    membershipRole: user.membershipRole,
    roles: user.roles,
    accessibleDomains: user.accessibleDomains,
    workProfile: user.workProfile,
  });
}

/** Verified identity → authorized tree. Returns null navigation when identity can't be verified. */
export async function readAuthorizedNavigation(
  incoming: Headers,
): Promise<{ status: number; navigation: AuthorizedNavigation | null }> {
  const identity = await readWorkspaceIdentity(incoming);
  if (identity.status !== 200 || !identity.user) return { status: identity.status, navigation: null };
  return { status: 200, navigation: navigationForIdentity(identity.user) };
}
