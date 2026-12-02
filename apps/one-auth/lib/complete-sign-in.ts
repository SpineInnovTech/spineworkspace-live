import { credentialBinding, type SessionState } from "@spineworkspace/session";

import { resolveDestination } from "./destinations";
import type { GatewayActor } from "./gateway";
import { SESSION_SECONDS, type sessionCodec } from "./session";
import { resolveSwitchContext, SwitchContextError } from "@spineworkspace/workbench-config";

/**
 * Turn a returned credential into an application session, or refuse.
 *
 * This is the whole sign-in decision in one pure function so it can be tested without a browser: the token is resolved
 * to an actor by the Gateway, the actor to a tenant/role/entitlement context, and only then to a signed cookie whose
 * binding is the credential itself. Every refusal path returns no cookie.
 */

export type SignInOutcome =
  | { kind: "established"; cookie: { name: string; value: string; options: Record<string, unknown> }; redirectTo: string }
  | { kind: "unauthenticated"; status: 401; reason: string }
  | { kind: "forbidden"; status: 403; reason: string };

export interface CompleteSignInInput {
  token: string | null | undefined;
  requestedDestination?: string | null;
  cookieName: string;
  codec: ReturnType<typeof sessionCodec>;
  resolveActor: (token: string) => Promise<GatewayActor>;
  now?: () => number;
}

export async function completeSignIn(input: CompleteSignInInput): Promise<SignInOutcome> {
  const nowSeconds = input.now ?? (() => Math.floor(Date.now() / 1000));

  if (!input.token) return { kind: "unauthenticated", status: 401, reason: "no credential returned by the identity provider" };

  let actor: GatewayActor;
  try {
    actor = await input.resolveActor(input.token);
  } catch {
    return { kind: "unauthenticated", status: 401, reason: "the gateway did not accept the credential" };
  }

  let context;
  try {
    context = resolveSwitchContext({ userId: actor.userId, tenantId: actor.tenantId, role: actor.role, entitlements: actor.entitlements });
  } catch (error) {
    return {
      kind: "forbidden",
      status: 403,
      reason: error instanceof SwitchContextError ? `${error.reason}: ${error.message}` : "actor could not be resolved to a tenant",
    };
  }

  const issuedAt = nowSeconds();
  const credentialExpiresAt = typeof actor.credentialExpiresAt === "number" ? actor.credentialExpiresAt : issuedAt + 15 * 60;
  if (credentialExpiresAt <= issuedAt) return { kind: "unauthenticated", status: 401, reason: "the credential is already expired" };

  const state: SessionState = {
    principalId: context.userId,
    tenantId: context.tenantId,
    credentialBinding: await credentialBinding(input.token),
    signedInAt: issuedAt,
    expiresAt: Math.min(issuedAt + SESSION_SECONDS, credentialExpiresAt),
    credentialExpiresAt,
  };

  return {
    kind: "established",
    cookie: { name: input.cookieName, value: await input.codec.encode(state), options: input.codec.cookieOptions(state.expiresAt - issuedAt, true) },
    redirectTo: resolveDestination(input.requestedDestination),
  };
}
