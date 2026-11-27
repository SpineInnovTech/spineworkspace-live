"use client";
import { useEffect, useRef, useState } from "react";
import { Button, Panel } from "@spineworkspace/design-system/primitives";
import { BOARD_SCOPE_HEADER } from "@/lib/board-scope";
import { useBoardScope } from "@/lib/board-scope-context";
import { beginOpenRouterConnect, takeOpenRouterCallback } from "@/lib/openrouter-pkce";

type Connection = { credentialRef: string; keyHint: string; connectedAt: string };
type State =
  | { kind: "idle" }
  | { kind: "busy"; label: string }
  | { kind: "connected"; connection: Connection }
  | { kind: "error"; message: string };

const MESSAGES: Record<string, string> = {
  model_credentials_forbidden: "Only an organization owner or administrator can connect a provider.",
  workspace_changed: "The workspace changed during sign-in. Refresh and connect again.",
  oauth_code_rejected: "OpenRouter did not accept the sign-in. Start again.",
  byok_vault_unavailable:
    "The Platform's credential vault isn't enabled yet, so no key was created. Ask an operator to enable it.",
};

function OpenRouterLogo() {
  return (
    <svg viewBox="0 0 401.4 293.7" fill="currentColor" aria-hidden="true" className="h-4 w-4">
      <path d="M303.9475,17.19926c42.79734,0,77.48933,34.69327,77.48933,77.48933s-34.69199,77.48933-77.48933,77.48933l76.86166,76.86244c9.76367,9.76313,2.84903,26.45667-10.95697,26.45667h-220.88335c-71.32686,0-129.14889-57.82202-129.14889-129.14889S77.64197,17.19926,148.96884,17.19926h154.97866ZM148.96884,68.85881c-42.79607,0-77.48933,34.69327-77.48933,77.48933s34.69327,77.48933,77.48933,77.48933,77.48933-34.69327,77.48933-77.48933-34.69327-77.48933-77.48933-77.48933Z" />
    </svg>
  );
}

/**
 * "Connect OpenRouter" for the tenant's BYOK credentials. The browser only
 * starts OAuth and relays the one-time code; the key is minted and stored by
 * the Platform and is never sent back here.
 */
export function OpenRouterConnect() {
  const scope = useBoardScope();
  const [state, setState] = useState<State>({ kind: "idle" });
  const handled = useRef(false);

  useEffect(() => {
    if (!scope || handled.current) return;
    handled.current = true;
    const pending = takeOpenRouterCallback(window.location.search);
    if (!pending) return;
    // Remove ?code= so a reload or shared URL can't replay it.
    window.history.replaceState({}, "", window.location.pathname);
    setState({ kind: "busy", label: "Finishing OpenRouter sign-in…" });
    void (async () => {
      try {
        const response = await fetch("/api/v1/ai-models/openrouter/connect", {
          method: "POST",
          credentials: "same-origin",
          cache: "no-store",
          headers: { [BOARD_SCOPE_HEADER]: scope, "content-type": "application/json" },
          body: JSON.stringify({ code: pending.code, code_verifier: pending.codeVerifier }),
        });
        const value = (await response.json().catch(() => null)) as
          | { error?: string; scope?: string; data?: Connection }
          | null;
        if (!response.ok || !value?.data || value.scope !== scope)
          throw new Error(MESSAGES[value?.error ?? ""] ?? "OpenRouter couldn't be connected. Try again.");
        setState({ kind: "connected", connection: value.data });
      } catch (error) {
        setState({ kind: "error", message: error instanceof Error ? error.message : String(error) });
      }
    })();
  }, [scope]);

  async function connect() {
    setState({ kind: "busy", label: "Opening OpenRouter…" });
    try {
      window.location.assign(
        await beginOpenRouterConnect(window.location.origin + window.location.pathname)
      );
    } catch {
      setState({ kind: "error", message: "Couldn't start OpenRouter sign-in in this browser." });
    }
  }

  if (!scope) return null;
  const busy = state.kind === "busy";
  return (
    <Panel
      title="OpenRouter"
      description="Bring your own OpenRouter account. Model usage is billed by OpenRouter to that account."
    >
      <p className="text-sm leading-6 text-muted-foreground">
        Signing in creates an OpenRouter key for this workspace. The key is stored encrypted in the
        Platform and is never shown in the browser.
      </p>
      {state.kind === "error" && (
        <p role="alert" className="mt-3 text-sm leading-6 text-destructive">
          {state.message}
        </p>
      )}
      {state.kind === "connected" && (
        <p role="status" className="mt-3 text-sm leading-6">
          Connected ({state.connection.keyHint}) on{" "}
          {new Date(state.connection.connectedAt).toLocaleString()}.
        </p>
      )}
      <div className="mt-4">
        <Button onClick={() => void connect()} disabled={busy} aria-busy={busy}>
          <OpenRouterLogo />
          {busy
            ? state.label
            : state.kind === "connected"
              ? "Reconnect OpenRouter"
              : "Sign in with OpenRouter"}
        </Button>
      </div>
    </Panel>
  );
}
