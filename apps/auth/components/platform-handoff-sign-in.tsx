"use client";

import { Suspense, useCallback, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Descope, getSessionToken } from "@descope/react-sdk";
import { pickReturnFromSearchParams } from "@spineworkspace/contracts";
import { webAppOrigin } from "../lib/web-app-origin";

interface PlatformHandoffSignInProps {
  flowId?: string;
  title: string;
  subtitle?: string;
}

function HandoffInner({ flowId, title, subtitle }: PlatformHandoffSignInProps) {
  const params = useSearchParams();
  const [error, setError] = useState<string | null>(null);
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

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-4 px-4 py-10">
      <div className="space-y-1">
        <h1 className="text-xl font-semibold text-foreground">{title}</h1>
        {subtitle ? <p className="text-sm text-muted-foreground">{subtitle}</p> : null}
      </div>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <Descope
        flowId={flowId ?? "sign-up-or-in"}
        theme="light"
        onSuccess={() => {
          const token = getSessionToken();
          if (!token) {
            setError("Sign-in succeeded but no session token was issued.");
            return;
          }
          handoff(token);
        }}
        onError={() => setError("Sign-in failed. Please try again.")}
      />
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
