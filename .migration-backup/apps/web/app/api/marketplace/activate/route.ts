import type { NextRequest } from "next/server";
import { handleMarketplaceActivatePost } from "@/lib/marketplace/activate-handler";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  return handleMarketplaceActivatePost(request);
}
