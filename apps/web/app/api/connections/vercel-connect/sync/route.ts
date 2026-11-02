import { retiredConnectRoute } from "@/lib/connect/retired-route";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** @deprecated Token availability is not source data or host-report evidence. */
export async function POST() {
  return retiredConnectRoute("/api/connect/providers", "Check provider authorization status in Connect your apps. This endpoint does not sync workspace data.");
}
