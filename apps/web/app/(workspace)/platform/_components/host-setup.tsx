"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";

function connectionUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password && !url.search && !url.hash && url.pathname === "/mcp" ? url.href : null;
  } catch { return null; }
}

/** Guided host setup from the existing Gateway descriptor. No synthetic grants. */
export function HostSetup() {
  const [serverUrl, setServerUrl] = useState<string | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "unavailable">("loading");
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  useEffect(() => {
    let cancelled = false;
    void fetch("/api/platform/connectors/chatgpt", { credentials: "include", cache: "no-store" }).then(async response => {
      if (!response.ok) throw new Error("unavailable");
      const descriptor = await response.json() as { host?: string; auth?: string; mcp_url?: unknown };
      const url = descriptor.host === "chatgpt" && descriptor.auth === "oauth2" ? connectionUrl(descriptor.mcp_url) : null;
      if (!url) throw new Error("unavailable");
      if (!cancelled) { setServerUrl(url); setState("ready"); }
    }).catch(() => { if (!cancelled) setState("unavailable"); });
    return () => { cancelled = true; };
  }, []);
  async function copy() {
    if (!serverUrl) return;
    try { await navigator.clipboard.writeText(serverUrl); setCopied(true); setCopyError(false); }
    catch { setCopyError(true); }
  }
  return <section id="connect-host" className="space-y-4 rounded-xl border border-border bg-card p-5">
    <div className="space-y-2"><h2 className="font-semibold">Connect your AI host</h2><p className="text-sm text-muted-foreground">Keep using the AI host you already work in. Authorize Spine Network there to share permitted context with this workspace.</p></div>
    {state === "loading" ? <p role="status" className="text-sm text-muted-foreground">Loading connection options…</p> : null}
    {state === "unavailable" ? <p role="status" className="text-sm text-muted-foreground">Host setup is unavailable for this session. You can continue working and return later.</p> : null}
    {state === "ready" ? <>
      <ol className="list-decimal space-y-2 pl-5 text-sm text-muted-foreground">
        <li>Open ChatGPT and find Apps in Settings. If your plan permits custom apps, create a connection named Spine Network using the details below.</li>
        <li>Choose OAuth and authorize your SpineWorkspace account in the host&apos;s sign-in window.</li>
        <li>Return here and refresh your host connections. A connection is verified only after its report is received.</li>
      </ol>
      <a className="inline-flex items-center gap-2 rounded-md border border-border px-4 py-2 text-sm font-medium hover:bg-secondary" href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer">Open ChatGPT<ArrowUpRight className="size-4" aria-hidden="true" /></a>
      <details className="rounded-lg border border-border p-3 text-sm"><summary className="cursor-pointer font-medium">Manual connection details</summary><div className="mt-3 space-y-3">
        <p className="text-muted-foreground">Use this server URL in your host&apos;s custom connection settings. Availability depends on your host&apos;s plan and administrator policy.</p>
        <code className="block break-all rounded bg-secondary p-3 text-xs">{serverUrl}</code>
        <button type="button" onClick={() => void copy()} className="rounded-md border border-border px-3 py-2 hover:bg-secondary">{copied ? "Copied" : "Copy server URL"}</button>
        {copyError ? <p role="alert">Copy is unavailable. Select the server URL above.</p> : null}
      </div></details>
      <p className="text-xs text-muted-foreground">Signing into the workspace and authorizing a host are separate steps. Each tool keeps its existing permissions; only authorized context and capabilities become available here.</p>
    </> : null}
  </section>;
}
