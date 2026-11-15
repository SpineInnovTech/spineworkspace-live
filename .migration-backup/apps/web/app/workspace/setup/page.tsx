import { headers } from "next/headers";
import { safeWorkspacePath } from "@spineworkspace/workbench-config";
import { readWorkspaceIdentity } from "@/lib/server/workspace-identity";
import { WorkspaceSetup } from "@/components/onboarding/workspace-setup";

export const metadata = { title: "Set up your workspace" };

export default async function WorkspaceSetupPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [query, incoming] = await Promise.all([searchParams, headers()]);
  const { user } = await readWorkspaceIdentity(new Headers(incoming));
  // The parent layout owns authentication, membership and profile admission.
  if (!user?.tenantId || !user.workProfile) return null;
  const rawNext = Array.isArray(query.next) ? query.next[0] : query.next;
  const requested = safeWorkspacePath(rawNext);
  const next =
    requested && !requested.startsWith("/workspace/setup") ? requested : "/workspace/my-work";
  return (
    <WorkspaceSetup
      key={`${user.tenantId}:${user.userId}`}
      nextPath={next}
      scope={`${user.tenantId}:${user.userId}:${user.workProfile.projectionId}`}
      workProfile={user.workProfile}
      tenantName={user.tenantName}
      canManageProfile={["owner", "admin", "founder"].includes(user.membershipRole ?? "")}
    />
  );
}
