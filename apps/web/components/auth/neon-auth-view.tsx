"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { AuthView, AccountView, NeonAuthUIProvider } from "@neondatabase/neon-js/auth/react/ui";
import "@neondatabase/neon-js/ui/css";
import { getNeonAuthClient, neonAuthConfigured } from "@/lib/auth/neon-client";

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
    data?: { session?: { token?: string } | null } | null;
  };
  const started = useRef(false);

  useEffect(() => {
    const token = session?.data?.session?.token;
    if (!token || token.split(".").length !== 3 || started.current) return;
    started.current = true;
    void (async () => {
      const response = await fetch("/api/auth/session", {
        method: "POST",
        credentials: "same-origin",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ credential: token, returnTo: next }),
      });
      if (!response.ok) {
        started.current = false;
        return;
      }
      const body = (await response.json().catch(() => null)) as { returnTo?: string } | null;
      router.replace(body?.returnTo || next || "/workspace");
    })();
  }, [next, router, session?.data?.session?.token]);

  return null;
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
