import type { ReactNode } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { readWorkspaceIdentity } from "@/lib/server/workspace-identity";
import { IAAppShell } from "@/components/shell/ia-app-shell";
import { AuthorizedNavigationProvider } from "@/components/providers/authorized-navigation-provider";
import { navigationForIdentity } from "@/lib/server/authorized-navigation";
import { DepartmentProvider } from "@/components/providers/department-provider";
import { PROJECTION_HINT_HEADER } from "@/lib/entry-context";
import type { DepartmentSlug } from "@/lib/department-context";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const headersList = await headers();
  const identity = await readWorkspaceIdentity(new Headers(headersList));
  if (identity.status === 401) redirect("/login?next=%2Fadmin");
  const user = identity.user;
  if (identity.status !== 200 || !user || !user.tenantId || user.needsWorkspace || user.needsTenantSelection || !["owner", "admin"].includes(user.membershipRole ?? "")) {
    const unavailable = identity.status >= 500;
    return <main role="alert" className="mx-auto max-w-xl space-y-4 p-8">
      <h1 className="text-xl font-semibold">{unavailable ? "Administration unavailable" : "Access denied"}</h1>
      <p>{unavailable ? "We couldn't verify your organization membership." : "An active owner or administrator membership is required."}</p>
      <a href={unavailable ? "/admin" : "/workspace/my-work"} className="text-primary underline">{unavailable ? "Retry" : "Back to workspace"}</a>
    </main>;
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
