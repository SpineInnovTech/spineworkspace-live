"use client";

import { AuthProvider } from "@descope/react-sdk";

const DESCOPE_PROJECT_ID =
  process.env.NEXT_PUBLIC_DESCOPE_PROJECT_ID ?? "P3HJyxnAdfub8F7R5kDaaYWyJWTW";

export function Providers({ children }: { children: React.ReactNode }) {
  return <AuthProvider projectId={DESCOPE_PROJECT_ID}>{children}</AuthProvider>;
}
