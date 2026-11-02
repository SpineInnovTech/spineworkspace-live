import { retiredConnectRoute } from "@/lib/connect/retired-route";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** @deprecated Old callbacks have no trusted flow nonce and cannot be resumed. */
export async function GET() {
  return retiredConnectRoute("/api/connect/authorize", "This authorization link is no longer supported. Start a new connection from Connect your apps.");
}
