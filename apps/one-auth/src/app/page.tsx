import { auth } from "@clerk/nextjs/server";
import { UserButton } from "@clerk/nextjs";
import { readActor } from "../lib/actor";
export const dynamic = "force-dynamic";
export default async function Page() {
  const identity = await auth();
  if (!identity.userId) return <><h1>One Auth</h1><p>Sign in to Spine Workspace.</p><p><a href="/sign-in">Sign in</a> · <a href="/sign-up">Create account</a></p></>;
  const token = await identity.getToken();
  const actor = token ? await readActor(token, process.env.IW_GATEWAY_URL) : null;
  const verified = actor && typeof actor.actor_id === "string" && actor.actor_id && typeof actor.tenant_id === "string" && actor.tenant_id && typeof actor.workspace_id === "string" && actor.workspace_id;
  return <><h1>One Auth</h1><UserButton/><p>{verified ? "Gateway actor resolved. Application access is not enabled in this candidate." : "Identity is signed in. Workspace authorization is not yet verified."}</p><p>Organization onboarding, entitlement resolution and application-scoped session handoff remain integration gates. No workspace or role is assumed.</p></>;
}
