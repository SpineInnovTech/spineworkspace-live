"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AlertCircle, CheckCircle2, Link2, Loader2, RefreshCw } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CONNECTOR_DISCOVERY_CATALOG, CONNECTOR_DISCOVERY_CATEGORIES } from "@/lib/connectors/discovery-catalog";
import { Input } from "@/components/ui/input";
import { trackEvent } from "@/lib/analytics";
import { useAuthenticatedUser } from "@/lib/hooks/use-authenticated-user";

type ProviderStatus = "unavailable" | "not_connected" | "disabled" | "authorization_required" | "connected" | "error";
type Provider = { providerKey: string; name: string; status: ProviderStatus };
type ProviderCard = Omit<Provider, "status"> & { status: ProviderStatus | "setup_required"; category?: string };
type PanelError = { message: string; signIn?: boolean };
type Navigate = (url: string) => void;

const SIGN_IN = "/login?next=%2Fplatform%2Fconnector-marketplace";
const providerStatuses = new Set<ProviderStatus>([
  "unavailable", "not_connected", "disabled", "authorization_required", "connected", "error",
]);
const statusLabels: Record<ProviderCard["status"], string> = {
  setup_required: "Setup required",
  unavailable: "Unavailable", not_connected: "Available", disabled: "Disconnected",
  authorization_required: "Authorization required", connected: "Provider authorized", error: "Unavailable",
};

function parseProviders(value: unknown): Provider[] {
  const rows = (value as { providers?: unknown } | null)?.providers;
  if (!Array.isArray(rows)) throw new Error("invalid_response");
  const seen = new Set<string>();
  return rows.map((row) => {
    if (!row || typeof row !== "object" || typeof row.providerKey !== "string"
      || !/^[a-z][a-z0-9_-]{0,63}$/.test(row.providerKey) || seen.has(row.providerKey)
      || typeof row.name !== "string" || !row.name.trim() || row.name.length > 100
      || !providerStatuses.has(row.status)) throw new Error("invalid_response");
    seen.add(row.providerKey);
    return { providerKey: row.providerKey, name: row.name, status: row.status };
  });
}

function requestError(status: number): PanelError {
  if (status === 401) return { message: "Your session has ended. Sign in again to manage your connections.", signIn: true };
  if (status === 403) return { message: "You do not have permission to manage connections in this workspace." };
  if (status === 409) return { message: "The connection changed while you were working. Check its status and try again." };
  if (status === 429) return { message: "Too many attempts. Wait a moment, then check again." };
  return { message: "We could not update your connections. Check again in a moment." };
}

function callbackError(callback: string | null): PanelError | null {
  if (callback === "session_required") return { message: "Sign in again to finish checking your provider authorization.", signIn: true };
  if (callback === "expired") return { message: "That authorization link expired. Choose Connect or Reconnect below to start again." };
  if (callback === "failed") return { message: "Provider authorization was not completed. You can try again below." };
  if (callback === "authorization_required") return { message: "The provider still needs your authorization. Choose Connect or Reconnect below." };
  return null;
}

function defaultNavigate(url: string) { window.location.assign(url); }

/** The scope key discards prior-user data and cancels pending navigation on an account/workspace change. */
export function ProviderAuthorizationPanel({ navigateToAuthorization = defaultNavigate, browseCatalog = false }: { navigateToAuthorization?: Navigate; browseCatalog?: boolean } = {}) {
  const { user, status, refreshIdentity } = useAuthenticatedUser();
  if (status === "loading") return <p role="status" className="py-6 text-sm text-muted-foreground">Checking your workspace…</p>;
  if (status === "unavailable") return (
    <Alert><AlertDescription>
      <p>We could not check your workspace. Try again before managing connections.</p>
      <Button type="button" variant="outline" className="mt-3" onClick={() => void refreshIdentity()}>Check again</Button>
    </AlertDescription></Alert>
  );
  if (status !== "authenticated" || !user?.userId) return (
    <Alert><AlertDescription><a href={SIGN_IN} className="underline">Sign in to manage your connections.</a></AlertDescription></Alert>
  );
  if (!user.tenantId || !user.workspaceId) return (
    <Alert><AlertDescription>
      <p>Choose a workspace before connecting your apps.</p>
      <a href="/onboarding" className="mt-2 inline-block underline">Choose your workspace</a>
    </AlertDescription></Alert>
  );
  return <ScopedProviderPanel key={JSON.stringify([user.userId, user.tenantId, user.workspaceId])}
    navigateToAuthorization={navigateToAuthorization} refreshIdentity={refreshIdentity} browseCatalog={browseCatalog} />;
}

function ScopedProviderPanel({ navigateToAuthorization, refreshIdentity, browseCatalog }: { navigateToAuthorization: Navigate; refreshIdentity: () => Promise<void>; browseCatalog: boolean }) {
  const search = useSearchParams();
  const callback = search?.get("connection") ?? null;
  const requestedView = search?.get("view");
  const [view, setView] = useState<"browse" | "mine">(() => search?.get("view") === "mine" ? "mine" : "browse");
  useEffect(() => { setView(requestedView === "mine" ? "mine" : "browse"); }, [requestedView]);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All categories");
  const [providers, setProviders] = useState<Provider[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<PanelError | null>(() => callbackError(callback));
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState<{ providerKey: string; action: "authorize" | "disconnect" } | null>(null);
  const [authorization, setAuthorization] = useState<{ providerKey: string; url: string } | null>(null);
  const active = useRef(true);
  const generation = useRef(0);
  const readController = useRef<AbortController | null>(null);
  const mutationController = useRef<AbortController | null>(null);
  const errorRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async (clearError = true) => {
    if (mutationController.current) return;
    const current = ++generation.current;
    readController.current?.abort();
    const controller = new AbortController();
    readController.current = controller;
    setLoading(true);
    setAuthorization(null);
    if (clearError) { setError(null); setNotice(null); }
    try {
      const response = await fetch("/api/connect/providers", { credentials: "same-origin", cache: "no-store", signal: controller.signal });
      if (!active.current || current !== generation.current) return;
      if (!response.ok) {
        setProviders(null);
        setError(requestError(response.status));
        return;
      }
      const next = parseProviders(await response.json());
      if (!active.current || current !== generation.current) return;
      setProviders(next);
    } catch {
      if (!active.current || current !== generation.current || controller.signal.aborted) return;
      setProviders(null);
      setError({ message: "We could not check your connections. Check again in a moment." });
    } finally {
      if (active.current && current === generation.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    active.current = true;
    void load(false);
    const onFocus = () => {
      // Another tab may have changed the account or workspace. Its identity
      // refresh unmounts this scope before any new connection state is shown.
      void refreshIdentity().then(() => { if (active.current) void load(false); }).catch(() => {
        if (!active.current) return;
        setProviders(null);
        setError({ message: "We could not check your workspace. Check again before managing connections." });
      });
    };
    window.addEventListener("focus", onFocus);
    return () => {
      active.current = false;
      generation.current += 1;
      readController.current?.abort();
      mutationController.current?.abort();
      window.removeEventListener("focus", onFocus);
    };
  }, [load, refreshIdentity]);

  useEffect(() => { if (error) errorRef.current?.focus(); }, [error]);

  async function changeConnection(provider: ProviderCard, action: "authorize" | "disconnect") {
    if (mutationController.current || loading || provider.status === "setup_required") return;
    readController.current?.abort();
    generation.current += 1;
    const controller = new AbortController();
    mutationController.current = controller;
    setBusy({ providerKey: provider.providerKey, action });
    setError(null);
    setNotice(null);
    setAuthorization(null);
    trackEvent("provider_connection_started", {
      provider_key: provider.providerKey,
      action,
      surface: "workspace",
    });
    try {
      const response = await fetch(`/api/connect/${action}`, {
        method: "POST", credentials: "same-origin", cache: "no-store", signal: controller.signal,
        headers: { "content-type": "application/json" }, body: JSON.stringify({ providerKey: provider.providerKey }),
      });
      const value: unknown = await response.json().catch(() => null);
      const body = value && typeof value === "object" && !Array.isArray(value)
        ? value as Record<string, unknown> : null;
      if (!active.current || controller.signal.aborted) return;
      if (!response.ok) {
        trackEvent("provider_connection_failed", {
          provider_key: provider.providerKey,
          action,
          status_code: response.status,
          surface: "workspace",
        });
        if (action === "disconnect" && body?.disabled === true) {
          setProviders((previous) => previous?.map((item) => item.providerKey === provider.providerKey ? { ...item, status: "disabled" } : item) ?? null);
          setError({ message: "This connection is disabled for your workspace, but the provider could not confirm access was removed. Check the provider’s connected apps before reconnecting." });
        } else {
          if (response.status === 401 || response.status === 403) setProviders(null);
          else setProviders((previous) => previous?.map((item) => item.providerKey === provider.providerKey ? { ...item, status: "error" } : item) ?? null);
          setError(requestError(response.status));
        }
        return;
      }
      if (action === "authorize") {
        if (body?.status !== "authorization_required" || typeof body.authorizationUrl !== "string") throw new Error("invalid_response");
        const target = new URL(body.authorizationUrl);
        if (target.protocol !== "https:" || target.username || target.password) throw new Error("invalid_response");
        trackEvent("provider_connection_completed", {
          provider_key: provider.providerKey,
          action,
          surface: "workspace",
        });
        setAuthorization({ providerKey: provider.providerKey, url: target.href });
        navigateToAuthorization(target.href);
      } else {
        if (body?.status !== "disabled" || body.revoked !== true) throw new Error("invalid_response");
        trackEvent("provider_connection_completed", {
          provider_key: provider.providerKey,
          action,
          surface: "workspace",
        });
        setProviders((previous) => previous?.map((item) => item.providerKey === provider.providerKey ? { ...item, status: "disabled" } : item) ?? null);
        setNotice(`${provider.name} is disconnected for this workspace.`);
      }
    } catch {
      if (!active.current || controller.signal.aborted) return;
      setProviders((previous) => previous?.map((item) => item.providerKey === provider.providerKey ? { ...item, status: "error" } : item) ?? null);
      setError({ message: "We could not complete that request. Check your connection status before trying again." });
    } finally {
      mutationController.current = null;
      if (active.current) setBusy(null);
    }
  }

  // A catalog card can explain missing setup but can never create an action.
  // No static catalog is substituted for a denied or failed registry request.
  const cards: ProviderCard[] = browseCatalog && providers
    ? [
      ...CONNECTOR_DISCOVERY_CATALOG.map((entry): ProviderCard => {
        const live = providers.find((provider) => provider.providerKey === entry.providerKey);
        return { ...entry, ...live, status: live?.status ?? "setup_required" };
      }),
      ...providers.filter((provider) => !CONNECTOR_DISCOVERY_CATALOG.some((entry) => entry.providerKey === provider.providerKey))
        .map((provider) => ({ ...provider, category: "Other" })),
    ] : providers ?? [];
  const isOwnConnection = (provider: ProviderCard) =>
    ["connected", "authorization_required", "disabled", "error"].includes(provider.status);
  const filteredCards = cards.filter((provider) => !browseCatalog || (
    (view !== "mine" || isOwnConnection(provider)) &&
    (category === "All categories" || provider.category === category) &&
    `${provider.name} ${provider.category ?? ""}`.toLowerCase().includes(query.trim().toLowerCase())
  ));

  return (
    <section aria-labelledby="provider-connections-title" className="mb-8 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="provider-connections-title" className="text-lg font-semibold">Connect your apps</h2>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">Authorize your own provider account for this workspace. Your teammates connect their own accounts.</p>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">The provider may request access to read and update content. Review its consent screen before continuing. Connecting only verifies access; it does not import data or make changes. Future changes require review and approval.</p>
        </div>
        <Button type="button" variant="outline" disabled={loading || busy !== null} onClick={() => void load()}>
          <RefreshCw aria-hidden="true" className={loading ? "animate-spin" : ""} />Check again
        </Button>
      </div>
      {error && <Alert ref={errorRef} tabIndex={-1} variant="destructive">
        <AlertCircle aria-hidden="true" className="size-4" />
        <AlertDescription><p>{error.message}</p>{error.signIn && <a className="mt-2 inline-block underline" href={SIGN_IN}>Sign in again</a>}</AlertDescription>
      </Alert>}
      <div role="status" aria-live="polite" className="text-sm text-muted-foreground">
        {loading ? "Checking your provider connections…" : notice}
      </div>
      {browseCatalog && <div className="space-y-4">
        <div className="flex flex-wrap gap-2" role="group" aria-label="App views">
          <Button type="button" variant={view === "browse" ? "default" : "outline"} aria-pressed={view === "browse"} onClick={() => setView("browse")}>Browse apps</Button>
          <Button type="button" variant={view === "mine" ? "default" : "outline"} aria-pressed={view === "mine"} onClick={() => setView("mine")}>My connections</Button>
        </div>
        <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
          <Input type="search" aria-label="Search apps" placeholder="Search apps or categories…" value={query} onChange={(event) => setQuery(event.target.value)} />
          <select aria-label="App category" className="h-10 rounded-md border border-input bg-background px-3 text-sm" value={category} onChange={(event) => setCategory(event.target.value)}>
            <option>All categories</option>
            {CONNECTOR_DISCOVERY_CATEGORIES.map((name) => <option key={name}>{name}</option>)}
            <option>Other</option>
          </select>
        </div>
        <p className="text-sm text-muted-foreground">Catalog listings are not proof of availability. Only configured providers can be authorized; setup-required apps need operator configuration.</p>
        {!loading && providers !== null && <p role="status" className="text-sm text-muted-foreground">{filteredCards.length} {filteredCards.length === 1 ? "app" : "apps"} shown</p>}
        {!loading && providers !== null && filteredCards.length === 0 && <p className="rounded-lg border p-5 text-sm text-muted-foreground">
          {query || category !== "All categories" ? "No apps match your filters. Try another search or category." : "No personal connections yet. Browse apps to authorize your own account."}
        </p>}
      </div>}
      {!browseCatalog && !loading && providers?.length === 0 && <p className="rounded-lg border p-5 text-sm text-muted-foreground">No providers are available to connect yet. Check again later.</p>}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3" aria-busy={loading}>
        {filteredCards.map((provider) => {
          const awaitingProvider = authorization?.providerKey === provider.providerKey;
          const pending = busy?.providerKey === provider.providerKey;
          const authorizing = awaitingProvider || (pending && busy.action === "authorize");
          const setupRequired = provider.status === "setup_required";
          const unavailable = setupRequired || provider.status === "unavailable" || provider.status === "error";
          return <Card key={provider.providerKey}>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="space-y-1">
                  <CardTitle className="flex items-center gap-2 text-base"><Link2 aria-hidden="true" className="size-4 shrink-0" />{provider.name}</CardTitle>
                  {browseCatalog && provider.category && <p className="text-xs text-muted-foreground">{provider.category}</p>}
                </div>
                <Badge variant={provider.status === "connected" ? "default" : "secondary"}>{authorizing ? "Authorizing" : statusLabels[provider.status]}</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                {provider.status === "connected" ? "Provider authorized; workspace sync not enabled yet."
                  : provider.status === "disabled" ? "This connection is disabled for your workspace. You can reconnect at any time."
                  : setupRequired ? "This app is listed for discovery. Your workspace operator must configure its provider integration before you can connect."
                  : unavailable ? "This provider cannot be connected right now. Check again later."
                  : "Choose the provider account you want to use. Authorizing it does not import data into your workspace."}
              </p>
              {authorizing ? <div className="space-y-2 text-sm">
                <p role="status" className="flex items-center gap-2"><Loader2 aria-hidden="true" className="size-4 animate-spin" />{awaitingProvider ? `Continue with ${provider.name} to finish authorization.` : "Preparing provider authorization…"}</p>
                {awaitingProvider && <><a href={authorization.url} className="inline-block underline">Continue to provider</a>
                  <p className="text-muted-foreground">If you already finished, select Check again.</p></>}
              </div> : !unavailable && <div className="flex flex-wrap gap-2">
                <Button type="button" variant={provider.status === "connected" ? "outline" : "default"}
                  disabled={loading || busy !== null} onClick={() => void changeConnection(provider, "authorize")}>
                  {pending && <Loader2 aria-hidden="true" className="size-4 animate-spin" />}
                  {provider.status === "not_connected" ? `Connect ${provider.name}` : `Reconnect ${provider.name}`}
                </Button>
                {provider.status === "connected" && <Button type="button" variant="outline" disabled={loading || busy !== null}
                  onClick={() => void changeConnection(provider, "disconnect")}>Disconnect {provider.name}</Button>}
              </div>}
              {provider.status === "connected" && !authorizing && <p className="flex items-center gap-2 text-xs text-muted-foreground"><CheckCircle2 aria-hidden="true" className="size-4" />Authorization checked for your account.</p>}
            </CardContent>
          </Card>;
        })}
      </div>
    </section>
  );
}
