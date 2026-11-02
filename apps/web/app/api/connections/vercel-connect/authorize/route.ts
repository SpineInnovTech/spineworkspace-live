import { NextResponse, type NextRequest } from "next/server";
import { startAuthorization } from "@vercel/connect";
import { configuredConnectorBindings, connectSubjectFor } from "@/lib/connectors/vercel-connect-bridge";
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
    const body = (await request.json().catch(() => null)) as { connector?: unknown } | null;
    const binding = configuredConnectorBindings().find((b) => b.uid === body?.connector);
    if (!binding) {
      return NextResponse.json({ error: "Unknown connector" }, { status: 400 });
    }

    const origin = await connectCallbackOrigin();
    const authorization = await startAuthorization(
      binding.uid,
      { subject: connectSubjectFor(principal) },
      { callbackUrl: `${origin}/api/connections/vercel-connect/callback` }
    );
    return NextResponse.json({ url: authorization.url });
  } catch (error) {
    if (error instanceof VercelConnectAuthError) {
      return NextResponse.json({ error: error.message }, { status: 401 });
    }
    return NextResponse.json({ error: "Could not start authorization" }, { status: 502 });
  }
}
