"use client";

import { useState } from "react";
import { RefreshCw } from "lucide-react";

type Probe = { uid: string; provider: string; status: string };
type SyncResponse = { connectors?: Probe[]; reported?: boolean; reportError?: string; error?: string };

const STATUS_LABEL: Record<string, string> = {
  connected: "Connected",
  authorization_required: "Needs authorization",
  expired: "Expired",
  pending: "Not installed",
  error: "Unreachable",
};

export function VercelConnectPanel() {
  const [result, setResult] = useState<SyncResponse | null>(null);
  const [busy, setBusy] = useState(false);

  async function sync() {
    setBusy(true);
    try {
      const res = await fetch("/api/connections/vercel-connect/sync", { method: "POST" });
      setResult((await res.json()) as SyncResponse);
    } catch {
      setResult({ error: "Sync request failed" });
    } finally {
      setBusy(false);
    }
  }

  async function authorize(connector: string) {
    const res = await fetch("/api/connections/vercel-connect/authorize", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ connector }),
    });
    const body = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
    if (!body.url) {
      setResult((prev) => ({ ...prev, error: body.error ?? "Could not start authorization" }));
      return;
    }
    if (window.self !== window.top) window.open(body.url, "_blank", "noopener,noreferrer");
    else window.location.href = body.url;
  }

  const connectors = result?.connectors ?? [];

  return (
    <section id="vercel-connect" aria-labelledby="vercel-connect-title" className="flex flex-col gap-3 border-t border-border pt-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h2 id="vercel-connect-title" className="text-base font-semibold text-foreground">
            Vercel Connect connections
          </h2>
          <p className="text-pretty text-sm leading-relaxed text-muted-foreground">
            Shared connectors any signed-in user can link to their own account. Sync checks your grants and reports
            them to Spine; tokens stay in Vercel Connect.
          </p>
        </div>
        <button
          type="button"
          onClick={sync}
          disabled={busy}
          className="inline-flex shrink-0 items-center gap-2 rounded-md border border-border px-3 py-1.5 text-sm text-foreground hover:bg-accent disabled:opacity-50"
        >
          <RefreshCw aria-hidden="true" className={busy ? "size-4 animate-spin" : "size-4"} />
          {busy ? "Syncing" : "Sync"}
        </button>
      </div>

      <div aria-live="polite" className="flex flex-col gap-2">
        {result?.error && <p className="text-sm text-destructive">{result.error}</p>}
        {result?.reportError && (
          <p className="text-sm text-destructive">Checked, but the gateway rejected the report: {result.reportError}</p>
        )}
        {result && !result.error && connectors.length === 0 && (
          <p className="text-sm text-muted-foreground">No connectors are available yet.</p>
        )}
        {connectors.length > 0 && (
          <ul className="flex flex-col divide-y divide-border rounded-md border border-border">
            {connectors.map((c) => (
              <li key={c.uid} className="flex items-center justify-between gap-4 px-3 py-2">
                <span className="flex flex-col">
                  <span className="font-mono text-sm text-foreground">{c.uid}</span>
                  <span className="text-xs text-muted-foreground">{c.provider}</span>
                </span>
                {c.status === "authorization_required" || c.status === "expired" ? (
                  <button
                    type="button"
                    onClick={() => authorize(c.uid)}
                    className="rounded-md bg-primary px-2.5 py-1 text-xs text-primary-foreground"
                  >
                    {c.status === "expired" ? "Reconnect" : "Connect"}
                    <span className="sr-only"> {c.provider}</span>
                  </button>
                ) : (
                  <span className="text-xs text-muted-foreground">{STATUS_LABEL[c.status] ?? c.status}</span>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
