import { openRouterConnectResponse } from "@/lib/server/openrouter-connect";

export const dynamic = "force-dynamic";
export async function POST(request: Request) {
  return openRouterConnectResponse(request);
}
