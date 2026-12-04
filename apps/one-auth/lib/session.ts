import { createSessionCodec } from "@spineworkspace/session";

/**
 * This application's session, and nobody else's.
 *
 * The purpose string is not decoration: `packages/session` refuses a cookie signed for a different purpose, so a
 * session minted by the Human Workbench cannot be presented here and vice versa. The secret is the same estate secret
 * the other applications use; the purpose is what separates them.
 */
export const SESSION_COOKIE = "spine_one_auth_session";

export const SESSION_SECONDS = 60 * 60;

export function sessionCodec(env: { IW_ONBOARDING_SECRET?: string } = process.env as { IW_ONBOARDING_SECRET?: string }) {
  return createSessionCodec({
    secret: env.IW_ONBOARDING_SECRET,
    purpose: "spine:one-auth:session",
    maxSeconds: SESSION_SECONDS,
  });
}
