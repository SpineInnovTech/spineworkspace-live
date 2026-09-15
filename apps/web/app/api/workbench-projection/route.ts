import { headers } from "next/headers";
import { NextResponse } from "next/server";

/**
 * Workbench Projection API — the server-side compile of the browser-safe DTO.
 *
 * Resolves the authorized projection through the canonical path
 * (loadProjectionRoute → Gateway profile + compose), then runs the single
 * canonical mapToWorkbenchProjection derivation server-side so the browser
 * receives ONLY the versioned WorkbenchProjection — never the internal
 * SharedWorkbench. This is the live source for the /accounts/:accountId
 * reference surface.
 *
 * ?view=<viewPath>  — the resolved Work view (default: account-success/account-360)
 * ?account=<id>     — entity scope for the Account 360 (carried via the view path)
 */

import { loadProjectionRoute } from "@/lib/projection-route-loader";
import { mapToWorkbenchProjection } from "@integratewise/projection-engine";
import type { SharedWorkbench } from "@integratewise/projection-engine";

const ACCOUNT_360_VIEW = "account-success/account-360";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const viewPath = url.searchParams.get("view") ?? ACCOUNT_360_VIEW;

  const result = await loadProjectionRoute({
    viewPath,
    requestHeaders: new Headers(await headers()),
  });

  if (result.status === "forbidden") {
    return NextResponse.json({ error: result.message }, { status: 403 });
  }
  if (result.status === "not_found") {
    return NextResponse.json({ error: result.message }, { status: 404 });
  }
  if (result.status !== "ready") {
    return NextResponse.json({ error: result.message }, { status: 502 });
  }

  // Server-side redaction: internal SharedWorkbench → browser-safe DTO.
  const projection = mapToWorkbenchProjection(
    result.payload.workbench as unknown as SharedWorkbench,
    { route: { viewId: result.view.id, entityRef: result.view.entity } }
  );
  return NextResponse.json(projection);
}
