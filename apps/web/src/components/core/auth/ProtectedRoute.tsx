/**
 * ProtectedRoute — Auto-redirect to login if no valid session.
 *
 * Wraps protected content and checks authentication state from AuthProvider.
 * - If loading: shows a spinner/skeleton
 * - If not authenticated: saves current URL to sessionStorage, then initiates OAuth sign-in
 * - If authenticated: renders children
 *
 * Requirements: R2 (Authentication via CF Gateway)
 */
import { type ReactNode, useEffect, useRef } from "react";
import { useLocation } from "react-router";
import { useAuthContext } from "@/contexts/auth-context";

const RETURN_URL_KEY = "iw_auth_return_url";

interface ProtectedRouteProps {
  children: ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { isAuthenticated, isLoading, signIn } = useAuthContext();
  const location = useLocation();
  const redirectInitiated = useRef(false);

  // Not authenticated — store the current path for post-login redirect, then initiate OAuth
  useEffect(() => {
    if (isLoading || isAuthenticated || redirectInitiated.current) return;

    // Store the intended destination so we can return after login
    const currentPath = location.pathname + location.search;
    if (currentPath) {
      sessionStorage.setItem(RETURN_URL_KEY, currentPath);
    }

    // Initiate OAuth sign-in redirect (only once)
    redirectInitiated.current = true;
    signIn();
  }, [isLoading, isAuthenticated, location.pathname, location.search, signIn]);

  // Still checking auth state — show loading skeleton
  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center font-iw-sans">
        <div className="text-center space-y-4">
          <div
            className="w-10 h-10 border-2 border-t-transparent rounded-full animate-spin mx-auto"
            style={{ borderColor: "var(--iw-forest, #1A3A2A)" }}
          />
          <p className="text-muted-foreground text-sm font-iw-mono">Verifying session...</p>
        </div>
      </div>
    );
  }

  // Not authenticated — show redirecting state while OAuth redirect happens
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center font-iw-sans">
        <div className="text-center space-y-4">
          <div
            className="w-10 h-10 border-2 border-t-transparent rounded-full animate-spin mx-auto"
            style={{ borderColor: "var(--iw-forest, #1A3A2A)" }}
          />
          <p className="text-muted-foreground text-sm font-iw-mono">Redirecting to sign in...</p>
        </div>
      </div>
    );
  }

  // Authenticated — render the protected content
  return <>{children}</>;
}
