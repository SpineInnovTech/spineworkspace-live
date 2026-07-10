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
import { router } from "./routes";
import { AuthProvider } from "@/contexts/auth-context";
import { ErrorBoundary } from "@/components/core/error-boundary";

// Hardcoded inline styles — no Tailwind, no CSS vars.
// This renders even if stylesheet loading fails entirely.
function RootFallback() {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#0e1410",
        fontFamily: "system-ui, sans-serif",
      }}
    >
      <div style={{ textAlign: "center" }}>
        <div
          style={{
            width: 40,
            height: 40,
            border: "2px solid #4a7c59",
            borderTopColor: "transparent",
            borderRadius: "50%",
            animation: "spin 0.8s linear infinite",
            margin: "0 auto 16px",
          }}
        />
        <p style={{ color: "#9ca3af", fontSize: 14 }}>Loading IntegrateWise...</p>
      </div>
    </div>
  );
}

export default function App() {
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
