"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AuthView, AccountView, NeonAuthUIProvider } from "@neondatabase/neon-js/auth/react/ui";
import "@neondatabase/neon-js/ui/css";
import { getNeonAuthClient, neonAuthConfigured, neonAuthPublicUrl } from "@/lib/auth/neon-client";

function Unavailable({ title }: { title: string }) {
  return (
    <div role="alert" className="rounded-lg border border-destructive/20 bg-destructive/10 p-5">
      <h1 className="font-semibold text-foreground">{title}</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        The identity provider is not configured for this environment. No workspace session has been created.
      </p>
    </div>
  );
}

function BoundSessionBridge({
  client,
  next,
}: {
  client: NonNullable<ReturnType<typeof getNeonAuthClient>>;
  next?: string;
}) {
  const router = useRouter();
  const session = client.auth.useSession() as {
    data?: { user?: { id?: string } | null } | null;
  };
  const userId = session?.data?.user?.id;
  const started = useRef(false);
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    if (!userId || started.current) return;
    started.current = true;
    setFailed(false);
    void (async () => {
      try {
        // The pinned SDK's getJWTToken() can return its cached session token.
        // Request the JWT plugin's /token response explicitly and never send
        // an opaque Better Auth session ID to the platform exchange.
        const authUrl = neonAuthPublicUrl();
        if (!authUrl) throw new Error("identity_url_unavailable");
        const jwtResponse = await fetch(`${authUrl}/token`, {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        });
        if (!jwtResponse.ok) throw new Error("identity_token_unavailable");
        const jwtBody = (await jwtResponse.json().catch(() => null)) as { token?: string } | null;
        const token = jwtBody?.token;
        if (!token || token.split(".").length !== 3) throw new Error("identity_token_unavailable");
        const response = await fetch("/api/auth/session", {
          method: "POST",
          credentials: "same-origin",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ credential: token, returnTo: next }),
        });
        if (!response.ok) throw new Error("workspace_session_unavailable");
        const body = (await response.json().catch(() => null)) as { returnTo?: string } | null;
        router.replace(body?.returnTo || next || "/workspace");
      } catch {
        started.current = false;
        setFailed(true);
      }
    })();
  }, [client, next, retry, router, userId]);

  return failed ? (
    <div role="alert" className="mt-4 rounded-lg border border-destructive/20 bg-destructive/10 p-4 text-sm">
      Signed in, but the workspace session could not be established.{" "}
      <button
        type="button"
        className="font-medium underline"
        onClick={() => { setFailed(false); setRetry((value) => value + 1); }}
      >
        Try again
      </button>
    </div>
  ) : null;
}

function SessionBridge({ next }: { next?: string }) {
  const client = getNeonAuthClient();
  if (!client) return null;
  return <BoundSessionBridge client={client} next={next} />;
}

export function NeonAuthSignIn({ next, mode }: { next?: string; mode: "sign-in" | "sign-up" }) {
  const client = getNeonAuthClient();
  if (!neonAuthConfigured() || !client) {
    return <Unavailable title={mode === "sign-up" ? "Sign-up is temporarily unavailable" : "Sign-in is temporarily unavailable"} />;
  }
  return (
    <NeonAuthUIProvider authClient={client.auth}>
      <AuthView path={mode} />
      <SessionBridge next={next} />
    </NeonAuthUIProvider>
  );
}

export function NeonAccountView() {
  const client = getNeonAuthClient();
  if (!neonAuthConfigured() || !client) {
    return <Unavailable title="Account settings are temporarily unavailable" />;
  }
  return (
    <NeonAuthUIProvider authClient={client.auth}>
      <AccountView path="settings" />
    </NeonAuthUIProvider>
  );
}
