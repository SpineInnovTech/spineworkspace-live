import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { readWorkspaceIdentity } from "@/lib/server/workspace-identity";
import { platformConsoleDestination } from "@/lib/auth/platform-handoff";

export const metadata: Metadata = {
  title: "Administration | SpineWorkspace",
  description: "Open the verified organization administration console.",
};

export default async function AdminPage() {
  const handoff = `/auth/platform?${new URLSearchParams({ target: "resume", path: "/admin" })}`;
  const identity = await readWorkspaceIdentity(new Headers(await headers()));
  if (identity.status === 401) redirect(`/login?${new URLSearchParams({ next: handoff })}`);
  const user = identity.user;
  const authorized = identity.status === 200 && user?.tenantId && !user.needsWorkspace &&
    !user.needsTenantSelection && ["owner", "admin"].includes(user.membershipRole ?? "");
  if (!authorized) return <main role="alert" className="mx-auto max-w-xl space-y-4 p-8">
    <h1 className="text-xl font-semibold">{identity.status >= 500 ? "Administration unavailable" : "Access denied"}</h1>
    <p>{identity.status >= 500 ? "Your current organization membership could not be verified." : "An active owner or administrator membership is required."}</p>
    <a className="text-primary underline" href={identity.status >= 500 ? "/admin" : "/workspace/my-work"}>{identity.status >= 500 ? "Retry" : "Back to workspace"}</a>
  </main>;
  const destination = platformConsoleDestination(handoff, process.env.PLATFORM_CONSOLE_URL, process.env.NODE_ENV === "production");
  if (!destination) return <main role="alert" className="mx-auto max-w-xl space-y-4 p-8">
    <h1 className="text-xl font-semibold">Administration unavailable</h1>
    <p>The Platform Console address is not configured for this environment.</p>
    <a className="text-primary underline" href="/admin">Retry</a>
  </main>;
  // Customer administration only. The Console independently checks the shared
  // session; this handoff never grants platform-operator access or carries tokens.
  redirect(destination);
}
