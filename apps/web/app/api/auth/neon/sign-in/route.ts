import { normalizeNeonAuthBaseUrl, productAuthOrigin, requestNeonSessionJwt, verifyNeonAuthJwt } from "@spineworkspace/types";
import { NextRequest, NextResponse } from "next/server";
import { exchangeSessionCredential } from "../../session/route";

export const dynamic = "force-dynamic";

/**
 * Same-origin sign-in for the workspace app.
 * The issuer hostname is read from NEON_AUTH_BASE_URL and is not sent to the browser.
 */
export async function POST(request: NextRequest) {
  const baseUrl = normalizeNeonAuthBaseUrl(process.env.NEON_AUTH_BASE_URL);
  if (!baseUrl) {
    return NextResponse.json({ error: "identity_not_configured" }, { status: 503 });
  }
  let body: { email?: string; password?: string; name?: string; mode?: string; returnTo?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  }
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";
  if (!email || !password) {
    return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  }
  const signedIn = await requestNeonSessionJwt({
    baseUrl,
    email,
    password,
    name: typeof body.name === "string" ? body.name : undefined,
    mode: body.mode === "sign-up" ? "sign-up" : "sign-in",
    origin: productAuthOrigin(request.nextUrl.origin),
  });
  if ("error" in signedIn) {
    return NextResponse.json({ error: "sign_in_failed" }, { status: 401 });
  }
  const claims = await verifyNeonAuthJwt(signedIn.jwt, baseUrl);
  if (!claims) {
    return NextResponse.json({ error: "credential_rejected" }, { status: 401 });
  }
  return exchangeSessionCredential(signedIn.jwt, body.returnTo);
}
