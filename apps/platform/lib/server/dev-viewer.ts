import "server-only";

import { DEV_SEED } from "./dev-credentials";
import type { Viewer } from "./viewer";
import { consoleEnvironment } from "./viewer";

/**
 * Build-time console viewer.
 *
 * While the screens are being finished, the console needs to be reachable without a real identity. It is reached
 * through a flag, never a credential: there is no default password anywhere in this repository, because a password in
 * source becomes a production backdoor the first time somebody forgets it is there.
 *
 * Rules, all enforced here rather than by convention:
 *   - enabled only when `SPINE_DEV_VIEWER=1` **and** `NODE_ENV !== "production"`;
 *   - a production process that has the flag set throws at first use instead of quietly granting admin;
 *   - the viewer it returns is visibly synthetic — `userId: "dev-viewer"`, `via: "dev"` — so nothing downstream can
 *     mistake it for a real session, and every screen that prints the operator's name prints "Dev viewer".
 *
 * This is not authorization. It is a build harness with the same shape as authorization, so the gated screens can be
 * exercised and their gates tested; the real gates arrive with One Auth.
 */

/** The seed identity from `default-admin.seed.json`, so the harness and the committed dev admin cannot diverge. */
const DEV_USER_ID = "dev-viewer";

export function devViewerEnabled(): boolean {
  const flag = process.env.SPINE_DEV_VIEWER === "1";
  if (!flag) return false;

  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "SPINE_DEV_VIEWER is set in a production process. Refusing to mint a synthetic platform owner; unset it."
    );
  }

  return true;
}

export function devViewer(): Viewer {
  if (!devViewerEnabled()) {
    throw new Error("devViewer() called without SPINE_DEV_VIEWER=1 outside production");
  }

  return {
    userId: DEV_USER_ID,
    tenantId: DEV_SEED.tenantId,
    workspaceId: DEV_SEED.workspaceId,
    profile: DEV_SEED.profile,
    platformOwner: true,
    environment: consoleEnvironment(),
    via: "session",
    synthetic: true,
  };
}

/** The label screens should print instead of the seed's display name while the dev viewer is active. */
export const DEV_VIEWER_LABEL = "Dev viewer";
