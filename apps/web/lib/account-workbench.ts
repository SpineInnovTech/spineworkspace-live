import type { WorkbenchProjection } from "@spineworkspace/contracts";
import { mapToWorkbenchProjection } from "@spineworkspace/projection-engine";
import type { SharedWorkbench } from "@spineworkspace/projection-engine";

import {
  enhanceAccountProjectionWithAttention,
  focusAccountProjection,
  type AccountAttentionPayload,
} from "@/lib/account-projection";
import { gatewayFetch } from "@/lib/gateway/proxy";
import { loadProjectionRoute } from "@/lib/projection-route-loader";
import { bearerFromRequestHeaders } from "@/lib/session";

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

  let projection = focusAccountProjection(
    mapToWorkbenchProjection(result.payload.workbench as unknown as SharedWorkbench, {
      route: { viewId: result.view.id, entityRef: accountId || result.view.entity },
    }),
    accountId
  );

  // When an accountId is specified, augment with live Neon Attention DTO via Gateway
  if (accountId) {
    try {
      const authHeader = bearerFromRequestHeaders(requestHeaders);
      const attention = await gatewayFetch<AccountAttentionPayload>(
        `/api/v1/spine/accounts/${encodeURIComponent(accountId)}/attention`,
        authHeader ? { headers: { authorization: authHeader } } : undefined
      );
      if (attention && attention.account) {
        projection = enhanceAccountProjectionWithAttention(projection, attention);
      }
    } catch {
      // Gracefully preserve focused projection if gateway/spine attention is unreachable
    }
  }

  return {
    status: "ready",
    projection,
  };
}

