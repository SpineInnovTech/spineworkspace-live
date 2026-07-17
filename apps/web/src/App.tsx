/**
 * IntegrateWise — IW Continuity Bridge over the Spine, empowered by AI
 *
 * Unified entry point merging:
 *   - Marketing site (Anti-Gravity design, Dir 1)
 *   - Workspace app (Business Operations, Dir 2)
 *   - Backend services (integratewise-complete, Dir 3)
 *
 * "AI That Thinks in Context, Waits for Approvals."
 */

import React from "react";
import { RouterProvider } from "react-router";
import { createAppRouter } from "./routes";

export default function App() {
  const router = createAppRouter();

  return (
    <ErrorBoundary>
      <AuthProvider>
        <React.Suspense fallback={<RootFallback />}>
          <RouterProvider router={router} />
        </React.Suspense>
      </AuthProvider>
    </ErrorBoundary>
  );
}
