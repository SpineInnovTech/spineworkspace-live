import type { WorkbenchProjection } from "@spineworkspace/contracts";
import { mapToWorkbenchProjection } from "@spineworkspace/projection-engine";
import type { SharedWorkbench } from "@spineworkspace/projection-engine";

import { focusAccountProjection } from "@/lib/account-projection";
import { loadProjectionRoute } from "@/lib/projection-route-loader";

const ACCOUNT_360_VIEW = "account-360";

export type AccountWorkbenchResult =
  | { status: "ready"; projection: WorkbenchProjection }
  | { status: "forbidden" | "not_found" | "error"; message: string };

/**
 * Compile the account deep link on the server with the same loader and mapper
 * the Account 360 work route uses. The browser receives the result in the
 * first HTML response, so a denied or ready projection does not wait on
 * client hydration.
 */
export async function compileAccountWorkbench(
  accountId: string,
  requestHeaders: Headers
): Promise<AccountWorkbenchResult> {
  const result = await loadProjectionRoute({
    viewPath: ACCOUNT_360_VIEW,
    requestHeaders,
  });
  if (result.status !== "ready") {
    return { status: result.status, message: result.message };
  }
  return {
    status: "ready",
    projection: focusAccountProjection(
      mapToWorkbenchProjection(result.payload.workbench as unknown as SharedWorkbench, {
        route: { viewId: result.view.id, entityRef: accountId || result.view.entity },
      }),
      accountId
    ),
  };
}
