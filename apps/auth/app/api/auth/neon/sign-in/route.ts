import { NextRequest, NextResponse } from "next/server";
import { webAppOrigin } from "../../../../../lib/web-app-origin";
import { normalizeNeonAuthBaseUrl, requestNeonSessionJwt, verifyNeonAuthJwt } from "../../../../../../../packages/types/src/neon-auth";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const baseUrl = normalizeNeonAuthBaseUrl(process.env.NEON_AUTH_BASE_URL);
  if (!baseUrl) return NextResponse.json({ error: "identity_not_configured" }, { status: 503 });
  let body: { email?: string; password?: string; returnPath?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  }
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";
  if (!email || !password) return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  const signedIn = await requestNeonSessionJwt({
    baseUrl,
    email,
    password,
    mode: "sign-in",
    origin: "https://auth.spineworkspace.com",
  });
  if ("error" in signedIn) return NextResponse.json({ error: "sign_in_failed" }, { status: 401 });
  const claims = await verifyNeonAuthJwt(signedIn.jwt, baseUrl);
  if (!claims) return NextResponse.json({ error: "credential_rejected" }, { status: 401 });
  const returnPath = typeof body.returnPath === "string" && body.returnPath.startsWith("/") ? body.returnPath : "/workspace";
  const redirectTo = `${webAppOrigin()}/auth/callback?next=${encodeURIComponent(returnPath)}#token=${encodeURIComponent(signedIn.jwt)}`;
  return NextResponse.json({ redirectTo, email: claims.email ?? email });
}
