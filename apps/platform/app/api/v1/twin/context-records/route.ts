import { resolveActor } from "@/lib/server/session";
import { listTwinContextOptions, TwinContextError } from "@/lib/server/twin-context";

export const dynamic = "force-dynamic";

const headers = { "Cache-Control": "private, no-store", Vary: "Cookie, Authorization" };

export async function GET(request: Request) {
  const actor = await resolveActor(request);
  if (!actor) return Response.json({ error: "Unauthorized" }, { status: 401, headers });
  try {
    return Response.json(await listTwinContextOptions(request, actor), { headers });
  } catch (error) {
    if (error instanceof TwinContextError) {
      return Response.json({ error: error.message }, { status: error.status, headers });
    }
    return Response.json({ error: "Business context is unavailable." }, { status: 503, headers });
  }
}
