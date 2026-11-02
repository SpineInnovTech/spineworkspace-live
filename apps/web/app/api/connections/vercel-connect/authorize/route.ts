import { NextResponse, type NextRequest } from "next/server";
import { startAuthorization } from "@vercel/connect";
import { configuredConnectorBindings, connectSubjectFor } from "@/lib/connectors/vercel-connect-bridge";
import { safeReturnPath, scopesFor } from "@/lib/connectors/connect-marketplace";
import {
  VercelConnectAuthError,
  connectCallbackOrigin,
  requireConnectPrincipal,
} from "@/lib/connectors/vercel-connect-sync";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const principal = await requireConnectPrincipal();
    const body = (await request.json().catch(() => null)) as
      | { connector?: unknown; returnTo?: unknown }
      | null;
    const binding = configuredConnectorBindings().find((b) => b.uid === body?.connector);
    if (!binding) {
      return NextResponse.json({ error: "Unknown connector" }, { status: 400 });
    }

    const origin = await connectCallbackOrigin();
    const callbackUrl = new URL("/api/connections/vercel-connect/callback", origin);
    callbackUrl.searchParams.set("return", safeReturnPath(body?.returnTo, "/platform/vercel-setup"));

    const scopes = scopesFor(binding.provider);
    const subject = connectSubjectFor(principal);
    const authorization = await startAuthorization(
      binding.uid,
      scopes ? { subject, scopes } : { subject },
      { callbackUrl: callbackUrl.toString() }
    );
    return NextResponse.json({ url: authorization.url });
  } catch (error) {
    if (error instanceof VercelConnectAuthError) {
      return NextResponse.json({ error: error.message }, { status: 401 });
    }
    return NextResponse.json({ error: "Could not start authorization" }, { status: 502 });
  }
}
