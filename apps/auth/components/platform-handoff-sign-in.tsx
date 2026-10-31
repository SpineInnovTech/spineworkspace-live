"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { SignIn, SignUp, useAuth } from "@clerk/nextjs";
import { pickReturnFromSearchParams } from "@spineworkspace/contracts";
import { webAppOrigin } from "../lib/web-app-origin";

interface PlatformHandoffSignInProps {
  mode?: "sign-in" | "sign-up";
  title: string;
  subtitle?: string;
}

function HandoffInner({ mode = "sign-in", title, subtitle }: PlatformHandoffSignInProps) {
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) {
    return (
      <p className="text-sm text-muted-foreground" role="alert">
        Sign-in is temporarily unavailable. The identity provider is not configured.
      </p>
    );
  }
  return <HandoffReady mode={mode} title={title} subtitle={subtitle} />;
}

function HandoffReady({ mode = "sign-in", title, subtitle }: PlatformHandoffSignInProps) {
  const params = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const { isLoaded, isSignedIn, getToken } = useAuth();
  const returnPath = pickReturnFromSearchParams(params) ?? "/workspace/my-work";

  const handoff = useCallback(
    (token: string) => {
      const app = webAppOrigin();
      const next = encodeURIComponent(returnPath);
      const fragment = `token=${encodeURIComponent(token)}`;
      window.location.href = `${app}/auth/callback?next=${next}#${fragment}`;
    },
    [returnPath],
  );

  useEffect(() => {
    if (!isSignedIn) return;
    void getToken().then((token) => {
      if (!token) {
        setError("Sign-in succeeded but no session token was issued.");
        return;
      }
      handoff(token);
    });
  }, [isSignedIn, getToken, handoff]);

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-4 px-4 py-10">
      <div className="space-y-1">
        <h1 className="text-xl font-semibold text-foreground">{title}</h1>
        {subtitle ? <p className="text-sm text-muted-foreground">{subtitle}</p> : null}
      </div>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      {!isLoaded ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : mode === "sign-up" ? (
        <SignUp routing="hash" signInUrl="/login" />
      ) : (
        <SignIn routing="hash" signUpUrl="/signup" />
      )}
    </div>
  );
}

export function PlatformHandoffSignIn(props: PlatformHandoffSignInProps) {
  return (
    <Suspense fallback={<p className="p-10 text-sm text-muted-foreground">Loading…</p>}>
      <HandoffInner {...props} />
    </Suspense>
  );
}
