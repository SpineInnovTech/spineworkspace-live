import { normalizeNeonAuthBaseUrl, productAuthOrigin } from "@spineworkspace/types";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/** Best-effort issuer sign-out. The platform cookie is cleared by DELETE /api/auth/session. */
export async function POST(request: NextRequest) {
  const baseUrl = normalizeNeonAuthBaseUrl(process.env.NEON_AUTH_BASE_URL);
  if (!baseUrl) {
    return NextResponse.json({ error: "identity_not_configured" }, { status: 503 });
  }
  const cookie = request.headers.get("cookie");
  try {
    await fetch(`${baseUrl}/sign-out`, {
      method: "POST",
      headers: {
        origin: productAuthOrigin(request.nextUrl.origin),
        ...(cookie ? { cookie } : {}),
      },
    });
  } catch {
    return NextResponse.json({ error: "sign_out_failed" }, { status: 503 });
  }
  return NextResponse.json({ ok: true });
}
