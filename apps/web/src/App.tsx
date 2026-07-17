import React from "react";
import { RouterProvider } from "react-router";
import { createAppRouter } from "./routes";
import { AuthProvider } from "@/contexts/auth-context";

// AuthProvider must wrap the router: every surface (AppShell's useAuth,
// ProtectedRoute, help widget, auth callback) reads useAuthContext, and the
// AuthProvider exported from components/core/auth/auth-provider.tsx is only a
// passthrough shim that assumes the real provider is mounted here at the root.
export default function App() {
  const router = React.useMemo(() => createAppRouter(), []);
  return (
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  );
}
