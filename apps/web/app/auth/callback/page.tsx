"use client";

import { withSessionMutation } from "@/lib/auth/session-mutation";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertCircle, Loader2 } from "lucide-react";
import Link from "next/link";
import { pickReturnFromSearchParams } from "@spineworkspace/contracts";
import { extractSessionToken } from "@/lib/spineworkspace";
import { safeReturnTo } from "@/lib/auth/post-auth-destination";
import { completeSessionNavigation } from "@/lib/auth/complete-session-navigation";
import { getNeonAuthClient, neonAuthPublicUrl } from "@/lib/auth/neon-client";

type TenantChoice = { id: string; name: string };

function isJwt(value: string | null | undefined): value is string {
  return Boolean(value && value.split(".").length === 3);
}

async function resolveNeonCallbackToken(): Promise<string | null> {
  const client = getNeonAuthClient();
  let opaqueToken: string | null = null;

  if (client?.auth) {
    const sessionRes = (await client.auth.getSession?.({ query: {} }).catch(() => null)) as {
      data?: { session?: { token?: string } | null } | null;
    } | null;
    const sessionToken = sessionRes?.data?.session?.token?.trim();
    if (isJwt(sessionToken)) return sessionToken;
    if (sessionToken) opaqueToken = sessionToken;

    const jwtPlugin = (
      client.auth as unknown as {
        token?: () => Promise<{ data?: { token?: string } | null } | null>;
      }
    ).token;
    if (typeof jwtPlugin === "function") {
      const jwtPluginRes = await jwtPlugin().catch(() => null);
      const pluginToken = jwtPluginRes?.data?.token?.trim();
      if (isJwt(pluginToken)) return pluginToken;
    }
  }

  const authUrl = neonAuthPublicUrl()?.replace(/\/+$/, "");
  if (!authUrl) return null;
  const headers: Record<string, string> = {};
  if (opaqueToken) {
    headers.Authorization = `Bearer ${opaqueToken}`;
  }
  const jwtResponse = await fetch(`${authUrl}/token`, {
    method: "GET",
    credentials: "include",
    cache: "no-store",
    ...(Object.keys(headers).length ? { headers } : {}),
  }).catch(() => null);
  const jwtBody = (await jwtResponse?.json().catch(() => null)) as { token?: string } | null;
  return jwtBody?.token?.trim() || null;
}

/**
 * Identity Plane callback — the single return surface identity flows land on.
 * The credential (fragment `#token=` from the brokered OAuth path, `?token=`/
 * `?code=` parameter, or the active Neon Auth session JWT from `getSession()`/
 * `/token`) is exchanged server-side at /api/auth/session, which validates it
 * against the Gateway and sets the httpOnly session cookie. Tenant/user/role
 * are resolved by the Gateway — never taken from the callback URL.
 */
function AuthCallbackContent() {
  const searchParams = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const [tenants, setTenants] = useState<TenantChoice[]>([]);
  const [pendingCredential, setPendingCredential] = useState<string | null>(null);
  const [selecting, setSelecting] = useState(false);

  const next =
    pickReturnFromSearchParams(searchParams) ??
    searchParams.get("redirectTo") ??
    searchParams.get("callbackURL");
  const safeNext = safeReturnTo(next);

  async function exchangeSession(credential: string, requestedTenantId?: string): Promise<boolean> {
    const res = await withSessionMutation(() =>
      fetch("/api/auth/session", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          credential,
          returnTo: safeNext,
          ...(requestedTenantId ? { requestedTenantId } : {}),
        }),
      }),
    );
    const data = (await res.json().catch(() => null)) as {
      returnTo?: string;
      error?: string;
      tenants?: TenantChoice[];
    } | null;

    if (res.status === 409 && data?.error === "tenant_selection_required" && Array.isArray(data.tenants)) {
      const validTenants = data.tenants.filter(
        (tenant) => tenant && typeof tenant.id === "string" && typeof tenant.name === "string",
      );
      if (validTenants.length === 1 && !requestedTenantId) {
        return exchangeSession(credential, validTenants[0].id);
      }
      if (validTenants.length > 0) {
        setPendingCredential(credential);
        setTenants(validTenants);
        return true;
      }
    }

    if (!res.ok) {
      setError("Your credential was rejected by the workspace. Please sign in again.");
      return false;
    }

    completeSessionNavigation(data?.returnTo || "/workspace");
    return true;
  }

  useEffect(() => {
    let active = true;
    const authError =
      searchParams.get("auth_error") ?? searchParams.get("error");
    if (authError) {
      setError(`Sign-in failed (${authError.replace(/_/g, " ")}).`);
      return;
    }

    void (async () => {
      const urlToken = extractSessionToken(window.location.href);
      const token = urlToken || (await resolveNeonCallbackToken());
      if (!active) return;

      if (!token) {
        // Check if an active Gateway session cookie already exists on .spineworkspace.com
        const existing = await fetch("/api/auth/session", {
          method: "GET",
          credentials: "same-origin",
          cache: "no-store",
        }).catch(() => null);
        const existingBody = (await existing?.json().catch(() => null)) as {
          authenticated?: boolean;
        } | null;
        if (existing?.ok && existingBody?.authenticated) {
          completeSessionNavigation(safeNext);
          return;
        }
        if (active) {
          setError("The sign-in callback did not carry a usable session credential.");
        }
        return;
      }

      try {
        await exchangeSession(token);
      } catch {
        if (active) setError("Could not reach the workspace session service.");
      }
    })();

    return () => {
      active = false;
    };
  }, [searchParams, safeNext]);

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <Card className="w-full max-w-md p-6 text-center space-y-3">
        {tenants.length > 0 && pendingCredential ? (
          <div className="space-y-3 text-left">
            <h2 className="text-base font-semibold">Choose your organization</h2>
            <p className="text-sm text-muted-foreground">Continue in an organization you belong to.</p>
            <div className="space-y-2">
              {tenants.map((tenant) => (
                <Button
                  key={tenant.id}
                  type="button"
                  variant="outline"
                  disabled={selecting}
                  className="min-h-11 w-full justify-start text-left"
                  onClick={() => {
                    if (selecting) return;
                    setSelecting(true);
                    setError(null);
                    void exchangeSession(pendingCredential, tenant.id)
                      .catch(() => setError("Could not reach the workspace session service."))
                      .finally(() => setSelecting(false));
                  }}
                >
                  {tenant.name}
                </Button>
              ))}
            </div>
          </div>
        ) : error ? (
          <>
            <AlertCircle className="w-5 h-5 text-destructive mx-auto" />
            <p className="text-sm text-destructive">{error}</p>
            <Link href="/login" className="text-sm text-primary hover:underline">
              Return to sign in
            </Link>
          </>
        ) : (
          <>
            <Loader2 className="w-5 h-5 animate-spin mx-auto text-primary" />
            <p className="text-sm text-muted-foreground">Completing sign in…</p>
          </>
        )}
      </Card>
    </div>
  );
}

export default function AuthCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center p-6">
          <Card className="w-full max-w-md p-6 text-center">
            <Loader2 className="w-5 h-5 animate-spin mx-auto text-primary" />
          </Card>
        </div>
      }
    >
      <AuthCallbackContent />
    </Suspense>
  );
}
