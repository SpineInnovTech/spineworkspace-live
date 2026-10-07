import type { NextRequest } from "next/server";
import { handleMarketplaceActivatePost } from "@/lib/marketplace/activate-handler";

export const runtime = "nodejs";

/** Legacy src/app path — delegates to shared handler (canonical: app/api/marketplace/activate). */
export async function POST(request: NextRequest) {
  return handleMarketplaceActivatePost(request);
}
