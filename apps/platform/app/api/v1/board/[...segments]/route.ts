import { NextResponse } from "next/server";

import { dispatchBoardRequest } from "@/lib/server/board/dispatch";

/**
 * Platform Board API.
 *
 * One entry point, one enforcement point. The dispatcher resolves the actor
 * from the verified session, checks the permission the route declares, and
 * only then reaches a writer. Nothing here trusts a browser-supplied tenant,
 * workspace or role.
 */

export const dynamic = "force-dynamic";
export const revalidate = 0;

type RouteContext = { params: Promise<{ segments?: string[] }> };

async function handle(request: Request, context: RouteContext) {
  const { segments } = await context.params;
  const result = await dispatchBoardRequest(request, segments ?? []);
  return NextResponse.json(result.body, {
    status: result.status,
    headers: result.headers,
  });
}

export async function GET(request: Request, context: RouteContext) {
  return handle(request, context);
}

export async function POST(request: Request, context: RouteContext) {
  return handle(request, context);
}
