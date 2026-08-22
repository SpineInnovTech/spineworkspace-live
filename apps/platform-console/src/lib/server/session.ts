import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

type UserProfile = "operator" | "integrator" | "admin" | "analyst" | "guest";

const COOKIE_NAME = "iw_session";

interface SessionPayload {
  userId: string;
  tenantId: string;
  profile: UserProfile;
  exp: number;
}

function secret(): string {
  return (
    process.env.AUTH_SHARED_SECRET ??
    "iw-dev-shared-secret-do-not-use-in-production"
  );
}

function sign(data: string): string {
  return createHmac("sha256", secret()).update(data).digest("base64url");
}

function decodeSession(token: string): SessionPayload | null {
  const dot = token.lastIndexOf(".");
  if (dot === -1) return null;

  const body = token.slice(0, dot);
  const signature = token.slice(dot + 1);
  const expected = sign(body);

  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;

  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as SessionPayload;
    if (typeof payload.exp !== "number" || payload.exp < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

export interface RequestActor {
  userId: string;
  tenantId: string;
  profile: UserProfile;
  via: "session" | "preview-default";
}

export async function resolveActor(): Promise<RequestActor | null> {
  const jar = await cookies();
  const token = jar.get(COOKIE_NAME)?.value;
  if (token) {
    const session = decodeSession(token);
    if (session) {
      return {
        userId: session.userId,
        tenantId: session.tenantId,
        profile: session.profile,
        via: "session",
      };
    }
  }

  if (process.env.NODE_ENV !== "production" || process.env.NEXT_PUBLIC_DEBUG === "true") {
    return {
      userId: "usr_preview",
      tenantId: process.env.NEXT_PUBLIC_TENANT_ID ?? "iw-customer-zero",
      profile: "admin",
      via: "preview-default",
    };
  }

  return null;
}
