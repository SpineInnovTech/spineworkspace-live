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
 * ?view=<viewPath>  — the resolved Work view (default: account-360)
 * ?account=<id>     — entity scope for the Account 360 (carried via the view path)
 */

import { compileAccountWorkbench } from "@/lib/account-workbench";

const ACCOUNT_360_VIEW = "account-360";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const viewPath = url.searchParams.get("view") ?? ACCOUNT_360_VIEW;
  const accountId = url.searchParams.get("account") ?? "";
  if (viewPath !== ACCOUNT_360_VIEW) {
    return NextResponse.json({ error: "This route compiles the account-360 projection." }, { status: 404 });
  }

  const result = await compileAccountWorkbench(accountId, new Headers(await headers()));
  if (result.status === "forbidden") {
    return NextResponse.json({ error: result.message }, { status: 403 });
  }
  if (result.status === "not_found") {
    return NextResponse.json({ error: result.message }, { status: 404 });
  }
  if (result.status !== "ready") {
    return NextResponse.json({ error: result.message }, { status: 502 });
  }
  return NextResponse.json(result.projection);
}
