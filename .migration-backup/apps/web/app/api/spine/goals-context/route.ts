import { NextResponse } from "next/server";

import {
  authorizationFromRequestHeaders,
  fetchGoalsContext,
} from "@/lib/spine/fetch-goals-context";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const authorization = authorizationFromRequestHeaders(request.headers);
  const accountId = new URL(request.url).searchParams.get("account_id")?.trim() || undefined;

  const result = await fetchGoalsContext({ authorization, accountId });

  if (result.status === "denied") {
    return NextResponse.json({ error: "goals_context_not_authorized" }, { status: result.httpStatus });
  }
  if (result.status !== "ok") {
    return NextResponse.json({ error: "goals_context_unavailable" }, { status: 503 });
  }

  return NextResponse.json(result.body, { headers: { "Cache-Control": "private, no-store" } });
}
