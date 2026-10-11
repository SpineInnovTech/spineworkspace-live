import type { ReactNode } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { readWorkspaceIdentity } from "@/lib/server/workspace-identity";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const identity = await readWorkspaceIdentity(new Headers(await headers()));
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
  return children;
}
