"use client";

import type { ReactNode } from "react";
import { AuthProvider } from "@descope/nextjs-sdk";

/**
 * Descope is the sole identity authority for SpineWorkspace. Enterprise IdPs
 * (Okta, Microsoft Entra, Google Workspace, generic SAML/OIDC) federate
 * behind Descope — the app never integrates a second auth system.
 *
 * When NEXT_PUBLIC_DESCOPE_PROJECT_ID is unset (preview/test harnesses),
 * the provider degrades to passthrough so non-auth surfaces keep rendering.
 */
export function DescopeAuthProvider({ children }: { children: ReactNode }) {
  const projectId = process.env.NEXT_PUBLIC_DESCOPE_PROJECT_ID;
  if (!projectId) return <>{children}</>;
  return <AuthProvider projectId={projectId}>{children}</AuthProvider>;
}
