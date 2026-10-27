"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  ChevronRight,
  Copy,
  ExternalLink,
  Loader2,
  Plug,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { PlatformBrandLink } from "@/components/brand/platform-brand-link";
import { safeWorkspacePath } from "@spineworkspace/workbench-config";

interface ConnectionStatus {
  host: { name: string; serverUrl: string | null; report: "received" | "waiting" | "unavailable" };
  projection: { status: "ready" | "forbidden" | "unavailable"; records: number | null };
}
/** Normal SaaS continuation. Setup, host evidence and projected data stay distinct. */
export function ConnectOnboarding({
  nextPath,
  organization,
  domainLabel,
}: {
  nextPath: string;
  organization: string | null;
  domainLabel: string;
}) {
  const [data, setData] = useState<ConnectionStatus | null>(null);
  const [schema, setSchema] = useState<"checking" | "ready" | "pending">("checking");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [profileReady, setProfileReady] = useState(false);
  const [progressError, setProgressError] = useState<string | null>(null);
  const sequence = useRef(0);
  const refresh = useCallback(async () => {
    const current = ++sequence.current;
    setLoading(true);
    setError(null);
    setData(null);
    setCopied(false);
    setProgressError(null);
    setProfileReady(false);
    setSchema("checking");
    const [connection, organizationSchema] = await Promise.allSettled([
      fetch(
        `/api/onboarding/connection-status?${new URLSearchParams({ next: safeWorkspacePath(nextPath) ? nextPath : "/workspace/my-work" })}`,
        { cache: "no-store", signal: AbortSignal.timeout(20000) }
      ),
      // Consume the separately committed D1-first API. Missing integration is
      // pending; a saved work profile never substitutes for schema readiness.
      fetch("/api/onboarding/organization-schema", {
        cache: "no-store",
        signal: AbortSignal.timeout(15000),
      }),
      fetch("/api/onboarding/state", { cache: "no-store", signal: AbortSignal.timeout(10000) })
        .then(async (response) => {
          const result = response.ok
            ? ((await response.json().catch(() => null)) as {
                state?: { profileReady?: boolean };
              } | null)
            : null;
          if (current !== sequence.current) return;
          setProfileReady(result?.state?.profileReady === true);
          if (!result?.state?.profileReady)
            setProgressError("We couldn't verify workspace access. Refresh or sign in again.");
        })
        .catch(() => {
          if (current !== sequence.current) return;
          setProfileReady(false);
          setProgressError("We couldn't verify workspace access. Refresh or sign in again.");
        }),
    ]);
    if (current !== sequence.current) return;
    try {
      const schemaResponse =
        organizationSchema.status === "fulfilled" ? organizationSchema.value : null;
      const saved = (schemaResponse?.ok ? await schemaResponse.json().catch(() => null) : null) as {
        status?: unknown;
      } | null;
      if (current !== sequence.current) return;
      setSchema(saved?.status === "base_ready" ? "ready" : "pending");
      if (connection.status !== "fulfilled" || !connection.value.ok)
        throw new Error("status_unavailable");
      const result = (await connection.value.json()) as ConnectionStatus;
      if (current !== sequence.current) return;
      if (!result?.host || !result?.projection) throw new Error("status_invalid");
      setData(result);
    } catch {
      if (current === sequence.current)
        setError("We couldn't check your connections. Refresh to try again.");
    } finally {
      if (current === sequence.current) setLoading(false);
    }
  }, [nextPath]);
  useEffect(() => {
    void refresh();
    return () => {
      sequence.current++;
    };
  }, [refresh]);
  useEffect(() => {
    const resume = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    document.addEventListener("visibilitychange", resume);
    return () => document.removeEventListener("visibilitychange", resume);
  }, [refresh]);
  const next = safeWorkspacePath(nextPath) ? nextPath : "/workspace/my-work";
  return (
    <main className="min-h-screen bg-gradient-to-b from-[#EBF7FF] via-[#F4FAFF] to-background text-foreground dark:bg-none">
      <div className="mx-auto max-w-2xl space-y-8 px-5 py-8 sm:px-8 sm:py-12">
        <PlatformBrandLink />
        <nav
          aria-label="Setup progress"
          className="flex items-center gap-3 text-xs text-[#526479] dark:text-slate-400 sm:text-sm"
        >
          <span className="flex items-center gap-1.5">
            <Check className="size-4 text-primary" aria-hidden="true" />
            Account
          </span>
          <ChevronRight className="size-3" aria-hidden="true" />
          <span aria-current="step" className="font-semibold text-foreground">
            Connect host
          </span>
          <ChevronRight className="size-3" aria-hidden="true" />
          <span>Workspace</span>
        </nav>
        <section className="space-y-6 rounded-2xl border bg-card p-6 text-card-foreground shadow-sm sm:p-8">
          <header className="space-y-2">
            <p className="text-sm font-medium text-primary">
              {domainLabel}
              {organization ? ` · ${organization}` : ""}
            </p>
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Connect your host</h1>
            <p className="text-sm text-[#526479] dark:text-slate-400">
              Bring your tools and context into your workspace.
            </p>
          </header>
          <div className="rounded-xl border p-4 sm:p-5">
            <div className="flex items-center gap-3">
              <span className="rounded-lg bg-muted p-2.5">
                <Plug className="size-5" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="font-semibold">ChatGPT</h2>
                <p role="status" className="mt-0.5 text-xs text-[#526479] dark:text-slate-400">
                  {loading
                    ? "Checking connection…"
                    : data?.host.report === "received"
                      ? "Host report received"
                      : data?.host.report === "waiting"
                        ? "No host report yet"
                        : "Connection status unavailable"}
                </p>
              </div>
              {data?.host.report === "received" ? (
                <Check className="size-5 text-primary" aria-label="Host report received" />
              ) : null}
            </div>
            <details className="mt-4 border-t pt-4" open={data?.host.report !== "received"}>
              <summary className="cursor-pointer text-sm font-medium">Connect with ChatGPT</summary>
              <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-[#526479] dark:text-slate-400">
                <li>Open Apps in your ChatGPT settings and add a custom app.</li>
                <li>Use the connection URL below and select OAuth.</li>
                <li>Sign in to SpineWorkspace and approve the access you want to share.</li>
              </ol>
              {data?.host.serverUrl ? (
                <div className="mt-4 flex items-center gap-2 rounded-lg border bg-muted/30 p-2">
                  <input
                    aria-label="Connection URL"
                    readOnly
                    value={data.host.serverUrl}
                    className="min-w-0 flex-1 bg-transparent px-2 text-xs"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    aria-label={copied ? "URL copied" : "Copy connection URL"}
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(data.host.serverUrl!);
                        setCopied(true);
                      } catch {
                        setError("Copy the connection URL from the field above.");
                      }
                    }}
                  >
                    {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
                  </Button>
                </div>
              ) : (
                <p className="mt-3 text-sm text-[#526479] dark:text-slate-400">
                  Connection setup is currently unavailable.
                </p>
              )}
              <a
                href="https://chatgpt.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex min-h-10 items-center gap-2 text-sm font-medium text-primary underline underline-offset-4"
              >
                Open ChatGPT
                <ExternalLink className="size-3.5" aria-hidden="true" />
              </a>
            </details>
          </div>
          <div className="flex items-start justify-between gap-4 rounded-xl bg-muted/40 p-4">
            <div>
              <h2 className="text-sm font-medium">Your workspace data</h2>
              <p className="mt-1 text-sm text-[#526479] dark:text-slate-400">
                {loading
                  ? "Checking your workbench…"
                  : data?.projection.status === "ready"
                    ? data.projection.records
                      ? `${data.projection.records} records available in your workbench.`
                      : "Your workbench is ready. Data will appear as connected sources send it."
                    : data?.projection.status === "forbidden"
                      ? "Your account cannot open this workbench. Contact your administrator."
                      : "Data availability hasn't been confirmed yet."}
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              disabled={loading}
              onClick={() => void refresh()}
              aria-label="Refresh connection status"
            >
              {loading ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <RefreshCw className="size-4" />
              )}
            </Button>
          </div>
          {progressError || error ? (
            <p role="alert" className="text-sm text-destructive">
              {progressError || error}
            </p>
          ) : null}
          {progressError ? (
            <a
              className="text-sm text-primary underline"
              href={`/login?next=${encodeURIComponent(next)}`}
            >
              Sign in
            </a>
          ) : null}
          <details className="text-xs text-[#526479] dark:text-slate-400">
            <summary className="cursor-pointer">Workspace setup details</summary>
            <p className="mt-2">
              {schema === "ready"
                ? "Your organization's shared workspace setup is verified."
                : schema === "checking"
                  ? "Checking organization setup…"
                  : "Organization setup is awaiting verification."}
            </p>
            <p className="mt-2">
              A host report confirms discovery. Available workbench records may include existing
              data; they do not confirm a new sync.
            </p>
          </details>
          <div className="border-t pt-5">
            {profileReady ? (
              <Button asChild size="lg" className="w-full gap-2">
                <a href={next}>
                  Continue to workbench
                  <ArrowRight className="size-4" aria-hidden="true" />
                </a>
              </Button>
            ) : (
              <Button disabled size="lg" className="w-full">
                {progressError ? "Workspace verification needed" : "Checking workspace access…"}
              </Button>
            )}
            <p className="mt-3 text-center text-xs text-[#526479] dark:text-slate-400">
              You can finish connecting from your workspace.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
