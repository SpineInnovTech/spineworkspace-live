"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { Descope } from "@descope/nextjs-sdk";
import { useDescope, useSession, getSessionToken } from "@descope/nextjs-sdk/client";
import { AlertCircle, Loader2 } from "lucide-react";

interface DescopeSignInProps {
  /** Same-origin path to continue to after the platform session is set. */
  next?: string;
  /** Descope flow id — `sign-up-or-in` covers both login and signup. */
  flowId?: string;
}

/**
 * Embedded Descope flow — the single sign-in surface. On success the session
 * JWT is exchanged server-side at /api/auth/session, which validates it
 * against the Gateway and sets the httpOnly `iw_session` cookie. The browser
 * never supplies tenant/user/role — those are resolved by the Gateway.
 */
export function DescopeSignIn({ next, flowId = "sign-up-or-in" }: DescopeSignInProps) {
  const router = useRouter();
  const sdk = useDescope();
  const { resolvedTheme } = useTheme();
  const [providerReady, setProviderReady] = useState(false);
  const [providerUnavailable, setProviderUnavailable] = useState(false);
  const [providerAttempt, setProviderAttempt] = useState(0);
  const [organizations, setOrganizations] = useState<Array<{ id: string; name: string }> | null>(
    null
  );
  const choosingOrganization = useRef(false);
  const { isAuthenticated, sessionToken } = useSession();
  const [error, setError] = useState<string | null>(null);
  const [completing, setCompleting] = useState(false);
  const attempted = useRef<string | null>(null);
  const inFlight = useRef(false);
  const [retryable, setRetryable] = useState(false);

  useEffect(() => {
    if (providerReady || isAuthenticated) return;
    const timeout = setTimeout(() => setProviderUnavailable(true), 15_000);
    return () => clearTimeout(timeout);
  }, [providerReady, isAuthenticated, providerAttempt]);

  const completeSession = useCallback(
    async (token: string) => {
      if (inFlight.current) return;
      inFlight.current = true;
      attempted.current = token;
      setRetryable(false);
      setCompleting(true);
      setError(null);
      try {
        const res = await fetch("/api/auth/session", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ credential: token, returnTo: next }),
        });
        const data = (await res.json().catch(() => null)) as {
          returnTo?: string;
          error?: string;
        } | null;
        if (!res.ok) {
          if (data?.error === "tenant_selection_required") {
            choosingOrganization.current = true;
            const me = await sdk.me();
            const ids = me.ok ? (me.data?.userTenants?.map((tenant) => tenant.tenantId) ?? []) : [];
            if (!ids.length) throw new Error("organization_memberships_unavailable");
            const result = await sdk.myTenants(ids);
            const tenants = result.ok
              ? (result.data?.tenants?.filter((tenant) => ids.includes(tenant.id)) ?? [])
              : [];
            if (!tenants.length) throw new Error("organization_memberships_unavailable");
            setOrganizations(
              tenants.map(({ id, name }) => ({ id, name: name || "Your organization" }))
            );
            setCompleting(false);
            return;
          }
          setRetryable(res.status >= 500);
          setError(
            res.status === 401 || res.status === 403
              ? "This identity cannot access the requested workspace. Please sign in with an authorized account."
              : "We couldn't open your workspace. Retry to continue without signing in again."
          );
          setCompleting(false);
          return;
        }
        router.replace(data?.returnTo || next || "/workspace");
      } catch {
        setRetryable(true);
        setError(
          choosingOrganization.current
            ? "We couldn't load your organizations. Retry or sign in again."
            : "Could not reach the workspace session service."
        );
        setCompleting(false);
      } finally {
        inFlight.current = false;
      }
    },
    [next, router, sdk]
  );

  // Already-authenticated visitors are sent straight through.
  useEffect(() => {
    if (
      !choosingOrganization.current &&
      isAuthenticated &&
      sessionToken &&
      !completing &&
      attempted.current !== sessionToken
    ) {
      void completeSession(sessionToken);
    }
  }, [isAuthenticated, sessionToken, completing, completeSession]);

  async function selectOrganization(id: string) {
    if (inFlight.current || !organizations?.some((organization) => organization.id === id)) return;
    inFlight.current = true;
    setCompleting(true);
    setError(null);
    try {
      const selected = await sdk.selectTenant(id);
      const token = selected.ok ? selected.data?.sessionJwt : null;
      if (!token) throw new Error("organization_selection_failed");
      inFlight.current = false;
      // Keep automatic exchange paused: only the freshly selected JWT is sent.
      await completeSession(token);
    } catch {
      setError("We couldn't open that organization. Try again or choose another.");
      setCompleting(false);
    } finally {
      inFlight.current = false;
    }
  }

  return (
    <div className="space-y-4">
      {error && (
        <div
          role="alert"
          className="bg-red-500/10 border border-red-500/20 rounded-lg p-4 flex items-start gap-3"
        >
          <AlertCircle className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
          <p className="text-sm text-red-500">{error}</p>
        </div>
      )}
      {error && retryable && !completing && sessionToken && (
        <button
          type="button"
          className="text-sm font-medium text-primary underline"
          onClick={() => void completeSession(attempted.current || sessionToken)}
        >
          Retry workspace entry
        </button>
      )}
      {completing && !organizations ? (
        <div
          role="status"
          className="flex items-center justify-center gap-2 py-8 text-muted-foreground"
        >
          <Loader2 className="w-4 h-4 animate-spin" />
          <span className="text-sm">Establishing workspace session…</span>
        </div>
      ) : organizations ? (
        <div className="space-y-3">
          <h2 className="text-lg font-semibold">Choose your organization</h2>
          {completing ? (
            <p role="status" className="text-sm text-muted-foreground">
              Opening your organization…
            </p>
          ) : null}
          <p className="text-sm text-muted-foreground">
            Continue with an organization you belong to.
          </p>
          {organizations.map((organization) => (
            <button
              key={organization.id}
              type="button"
              disabled={completing}
              className="min-h-12 w-full rounded-lg border px-4 py-3 text-left font-medium hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
              onClick={() => void selectOrganization(organization.id)}
            >
              {organization.name}
            </button>
          ))}
        </div>
      ) : (
        <>
        {!providerReady && !isAuthenticated && (
          providerUnavailable ? (
            <div role="alert" className="space-y-3 rounded-lg border p-4 text-sm">
              <p>Sign-in couldn't load. Check your connection and try again.</p>
              <button type="button" className="font-medium text-primary underline" onClick={() => {
                setProviderUnavailable(false);
                setError(null);
                setProviderAttempt(attempt => attempt + 1);
              }}>Reload sign-in</button>
            </div>
          ) : (
            <div role="status" className="flex min-h-32 items-center justify-center gap-2 text-sm text-muted-foreground">
              <Loader2 aria-hidden className="h-4 w-4 animate-spin" /> Loading sign-in…
            </div>
          )
        )}
        <Descope
          key={providerAttempt}
          flowId={flowId}
          theme={resolvedTheme === "dark" ? "dark" : "light"}
          onReady={() => { setProviderReady(true); setProviderUnavailable(false); }}
          onSuccess={(e) => {
            const detail = (e as CustomEvent<{ sessionJwt?: string }>).detail;
            const token = detail?.sessionJwt || getSessionToken() || "";
            if (!token) {
              setError("Sign-in completed without a session token.");
              return;
            }
            void completeSession(token);
          }}
          onError={() => {
            if (!providerReady) setProviderUnavailable(true);
            else setError("Sign-in was interrupted. Please try again.");
          }}
        />
        </>
      )}
    </div>
  );
}
