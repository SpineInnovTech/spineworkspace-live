import type { ReactNode } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { IAAppShell } from "@/components/shell/ia-app-shell";
import { AuthorizedNavigationProvider } from "@/components/providers/authorized-navigation-provider";
import { navigationForIdentity } from "@/lib/server/authorized-navigation";
import { DepartmentProvider } from "@/components/providers/department-provider";
import { PROJECTION_HINT_HEADER, WORKSPACE_PATH_HEADER } from "@/lib/entry-context";
import type { DepartmentSlug } from "@/lib/department-context";
import { readWorkspaceIdentity } from "@/lib/server/workspace-identity";
import { workspaceEntryPath } from "@/lib/auth/session-identity";

export const metadata = {
  title: { template: "%s | SpineWorkspace", default: "Platform | SpineWorkspace" },
  description: "Spine Platform capabilities, ecosystem, and runtime management.",
};

export default async function PlatformLayout({ children }: { children: ReactNode }) {
  const headersList = await headers();
  const rawHeader = headersList.get(WORKSPACE_PATH_HEADER);
  const next = rawHeader ? (workspaceEntryPath(rawHeader) || "/platform") : "/platform";
  const identity = await readWorkspaceIdentity(new Headers(headersList));
  if (identity.status === 401) redirect(`/login?next=${encodeURIComponent(next)}`);
  if (identity.status !== 200 || !identity.user) {
    return (
      <main className="mx-auto max-w-xl space-y-4 p-8" role="alert">
        <h1 className="text-xl font-semibold">
          {identity.status === 403 ? "Platform access denied" : "Platform unavailable"}
        </h1>
        <p>
          {identity.status === 403
            ? "Your session does not have an active membership for this workspace."
            : "We couldn't verify your workspace membership."}
        </p>
        <a href={next} className="text-primary underline">
          Retry
        </a>
      </main>
    );
  }
  const user = identity.user;
  if (!user.tenantId || user.needsTenantSelection) {
    return (
      <main role="alert" className="mx-auto max-w-xl space-y-4 p-8">
        <h1 className="text-xl font-semibold">Workspace membership required</h1>
        <p>
          {user.needsTenantSelection
            ? "Select an authorized organization during sign-in."
            : "Return to sign-in to finish creating your workspace."}
        </p>
        <a href={`/login?next=${encodeURIComponent(next)}`} className="text-primary underline">
          Sign in
        </a>
      </main>
    );
  }
  const projectionHint = headersList.get(PROJECTION_HINT_HEADER);
  const departmentSlug = (projectionHint && user.accessibleDomains?.includes(projectionHint)
    ? projectionHint
    : user.workProfile?.projectionId ?? "account-success") as DepartmentSlug;

  return (
    <DepartmentProvider departmentSlug={departmentSlug}>
      <AuthorizedNavigationProvider initialNavigation={navigationForIdentity(user)}>
        <IAAppShell>{children}</IAAppShell>
      </AuthorizedNavigationProvider>
    </DepartmentProvider>
  );
}
