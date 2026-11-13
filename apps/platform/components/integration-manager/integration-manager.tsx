"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Check, Link2, Search, ShieldCheck } from "lucide-react";
import useSWR, { mutate } from "swr";
import type { PersonalHubSpotAuthorization } from "@spineworkspace/contracts";
import { Banner, Button, Panel, StatusPill } from "@spineworkspace/design-system";

import { PersonalHubSpotCompanyGrants } from "./personal-hubspot-company-grants";
import {
  PersonalProviderAccounts,
  readPersonalProviderAccounts,
  usePersonalProviderAccounts,
} from "./personal-provider-accounts";
import { SourcePanel } from "./source-panel";
import { BoardApiError, useBoardSurface } from "@/lib/board-client";
import { BOARD_SCOPE_HEADER } from "@/lib/board-scope";
import { openProviderConnect } from "./open-provider-connect";
import {
  catalogProviders,
  filterProviders,
  groupProviders,
  isBusinessProvider,
  isHubSpot,
  isPublishedSpineNetwork,
  personalProviderRequest,
  providerAvailability,
  providerSetupMessage,
  type CatalogProvider,
} from "./provider-catalog";

const PERSONAL_HUBSPOT = "/api/v1/integration-manager/hubspot-authorization";
const HUBSPOT_ADOPTION = "/api/v1/integration-manager/hubspot-adoption";
interface ExistingHubSpot {
  reference: string;
  revision: string;
  label: string;
  portalId: string;
}
interface HubSpotAdoption {
  available: ExistingHubSpot[];
  adopted: (ExistingHubSpot & { state: "authorized" }) | null;
}
const PERSONAL_STATUS = {
  not_connected: "Authorization required",
  authorized: "Provider authorization confirmed",
  reauthorization_required: "Reauthorization required",
  disabled: "Disabled",
  unavailable: "Authorization could not be confirmed",
} as const;

async function readPersonalHubSpot(scope: string): Promise<PersonalHubSpotAuthorization> {
  const response = await fetch(PERSONAL_HUBSPOT, {
    cache: "no-store",
    signal: AbortSignal.timeout(35_000),
    headers: { [BOARD_SCOPE_HEADER]: scope },
  });
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { error?: string } | null;
    throw new Error(body?.error || "Personal HubSpot authorization is unavailable.");
  }
  return (await response.json()) as PersonalHubSpotAuthorization;
}

type ConnectMode = "workspace" | "personal";

async function readAdoption(scope: string): Promise<HubSpotAdoption> {
  const response = await fetch(HUBSPOT_ADOPTION, {
    cache: "no-store",
    signal: AbortSignal.timeout(35_000),
    headers: { [BOARD_SCOPE_HEADER]: scope },
  });
  if (!response.ok)
    throw new Error(
      "Existing HubSpot authorization could not be confirmed. Refresh before continuing."
    );
  return response.json();
}

export function IntegrationManager({
  scope,
  canInspectSync,
  canConnect,
  initialProvider = "",
}: {
  scope: string;
  canInspectSync: boolean;
  canConnect: boolean;
  initialProvider?: string;
}) {
  const [view, setView] = useState<"browse" | "connections" | "activity">("browse");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [connectorId, setConnectorId] = useState(initialProvider);
  const hubspotSelected = isHubSpot(connectorId);
  const catalog = useBoardSurface("marketplace", scope);
  const providerAccounts = usePersonalProviderAccounts(scope, canConnect);
  const projections = useBoardSurface("integration-projections", scope);
  const references = useBoardSurface("connections", scope);
  const sync = useBoardSurface(canInspectSync ? "integration-sync" : null, scope);
  const personal = useSWR(
    canConnect && (hubspotSelected || view === "connections") ? ["personal-hubspot", scope] : null,
    () => readPersonalHubSpot(scope),
    {
      shouldRetryOnError: false,
      revalidateOnFocus: true,
    }
  );
  const adoption = useSWR(
    canConnect && (hubspotSelected || view === "connections") ? ["hubspot-adoption", scope] : null,
    () => readAdoption(scope),
    { shouldRetryOnError: false }
  );
  const [adopting, setAdopting] = useState(false);
  const adoptingRef = useRef(false);
  const adoptionLifetime = useRef<AbortController | null>(null);
  const [adoptionNotice, setAdoptionNotice] = useState<string | null>(null);
  const adopted = adoption.data?.adopted;
  const authorized =
    !adoption.error && (adopted ? true : personal.data?.state === "authorized" && !personal.error);
  const [connecting, setConnecting] = useState<ConnectMode | null>(null);
  const [connectPhase, setConnectPhase] = useState<"opening" | "waiting" | "checking">("opening");
  const connectingRef = useRef(false);
  const connectLifetime = useRef<AbortController | null>(null);
  const [feedback, setFeedback] = useState<{
    mode: ConnectMode;
    error?: string;
    notice?: string;
  } | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    adoptionLifetime.current = controller;
    adoptingRef.current = false;
    setAdopting(false);
    setAdoptionNotice(null);
    setConnecting(null);
    setFeedback(null);
    return () => {
      controller.abort();
      connectLifetime.current?.abort();
      connectLifetime.current = null;
      connectingRef.current = false;
    };
  }, [scope, canConnect]);

  const providers =
    !catalog.error && (catalog.data?.state === "ready" || catalog.data?.state === "partial")
      ? catalogProviders(catalog.data.rows).filter(isBusinessProvider)
      : [];
  const selectedProvider = providers.find((provider) => provider.id === connectorId);
  const publishedNetwork = selectedProvider ? isPublishedSpineNetwork(selectedProvider) : false;
  const connectRequest = personalProviderRequest(selectedProvider, canConnect);
  const providerReady = Boolean(personalProviderRequest(selectedProvider, true));
  const replacingAuthorization =
    !providerAccounts.error &&
    providerAccounts.data?.accounts.some(
      (account) =>
        account.providerId === connectorId && account.enabled && account.state === "authorized"
    );
  const visibleProviders = filterProviders(providers, query, category);
  const providerGroups = groupProviders(visibleProviders);
  const categories = [...new Set(providers.map((provider) => provider.category))].sort();
  const catalogUnavailable = Boolean(
    catalog.error || (catalog.data && !["ready", "partial", "empty"].includes(catalog.data.state))
  );
  const catalogDenied =
    catalog.data?.state === "denied" ||
    (catalog.error instanceof BoardApiError && [401, 403].includes(catalog.error.status));
  const connectionsUnavailable = Boolean(
    references.error ||
    (references.data && !["ready", "partial", "empty"].includes(references.data.state))
  );
  const connectionRows = !connectionsUnavailable ? (references.data?.rows ?? []) : [];
  const ownHubSpot =
    !adoption.error && adopted
      ? { name: adopted.label, status: "Provider authorization confirmed" }
      : !personal.error &&
          personal.data &&
          personal.data.state !== "not_connected" &&
          personal.data.state !== "unavailable"
        ? { name: "Your HubSpot account", status: PERSONAL_STATUS[personal.data.state] }
        : null;

  function chooseProvider(id: string) {
    connectLifetime.current?.abort();
    connectingRef.current = false;
    setConnecting(null);
    setFeedback(null);
    setConnectorId(id);
    setView("browse");
  }

  async function adopt(source: ExistingHubSpot) {
    const controller = adoptionLifetime.current;
    if (!controller || controller.signal.aborted || adoptingRef.current || connectingRef.current) return;
    adoptingRef.current = true;
    setAdopting(true);
    setAdoptionNotice(null);
    try {
      const response = await fetch(HUBSPOT_ADOPTION, {
        method: "POST",
        cache: "no-store",
        signal: AbortSignal.any([controller.signal, AbortSignal.timeout(35_000)]),
        headers: { "content-type": "application/json", [BOARD_SCOPE_HEADER]: scope },
        body: JSON.stringify({ reference: source.reference, revision: source.revision }),
      });
      if (!response.ok)
        throw new Error(
          "The connection could not be adopted. Refresh to inspect its current state."
        );
      const current = await adoption.mutate(() => readAdoption(scope), { revalidate: false, throwOnError: true });
      if (controller.signal.aborted) return;
      if (!current?.adopted || current.adopted.reference !== source.reference || current.adopted.revision !== source.revision || current.adopted.portalId !== source.portalId)
        throw new Error("The selected connection could not be independently confirmed. Refresh before continuing.");
      await mutate(["personal-hubspot-company-grants", scope]);
    } catch (error) {
      if (controller.signal.aborted) return;
      await adoption.mutate(undefined, { revalidate: false });
      if (controller.signal.aborted) return;
      setAdoptionNotice(
        error instanceof Error
          ? error.message
          : "The adoption outcome is unavailable. Refresh before trying again."
      );
    } finally {
      if (!controller.signal.aborted) {
        adoptingRef.current = false;
        setAdopting(false);
      }
    }
  }

  async function connect(mode: ConnectMode) {
    if (!canConnect || connectingRef.current || adoptingRef.current || (mode === "workspace" && !connectRequest)) return;
    connectLifetime.current?.abort();
    const controller = new AbortController();
    connectLifetime.current = controller;
    connectingRef.current = true;
    const isPersonal = mode === "personal";
    setFeedback(null);
    setConnecting(mode);
    setConnectPhase("opening");
    let checkedEvent: string | null = null;
    let checking = false;
    let queuedTerminal: "connect" | "close" | null = null;
    try {
      await openProviderConnect({
        path: isPersonal ? PERSONAL_HUBSPOT : "/api/v1/integration-manager/nango-session",
        scope,
        body: isPersonal ? {} : connectRequest!,
        signal: controller.signal,
        onEvent: async function checkAuthorization(event): Promise<void> {
          if (controller.signal.aborted || !["connect", "close", "error"].includes(event.type)) return;
          // Nango leaves its window open on error. A later completion in that
          // same window needs a new owner read, including during the first read.
          if (checking) {
            if (checkedEvent === "error" && (event.type === "connect" || event.type === "close")) {
              if (queuedTerminal !== "connect") queuedTerminal = event.type;
            }
            return;
          }
          if (checkedEvent && !(checkedEvent === "error" && event.type !== "error")) return;
          checkedEvent = event.type;
          checking = true;
          setConnectPhase("checking");
          setFeedback({ mode, notice: "Checking the current authorization…" });
          try {
            // The popup is a hint to read the owner. Neither success nor closure grants access.
            const confirmed = isPersonal
              ? (await personal.mutate(() => readPersonalHubSpot(scope), { revalidate: false, throwOnError: true }))?.state === "authorized"
              : (await providerAccounts.mutate(() => readPersonalProviderAccounts(scope), { revalidate: false, throwOnError: true }))?.accounts.some(
                  (account) => account.providerId === connectorId && account.enabled && account.state === "authorized"
                ) === true;
            if (controller.signal.aborted) return;
            setFeedback({
              mode,
              notice: confirmed
                ? "Sign-in confirmed. Review your permissions before activating data or actions."
                : "Sign-in has not been confirmed. If you completed it, refresh connections to check again. If you closed it, finish sign-in before continuing.",
            });
            // These projections do not establish authorization and cannot hold the sign-in UI open.
            void Promise.allSettled([projections.mutate(), references.mutate(), sync.mutate()]);
          } catch {
            if (!controller.signal.aborted) {
              // A failed revalidation can return stale SWR data. Remove it before showing uncertainty.
              if (isPersonal) await personal.mutate(undefined, { revalidate: false });
              else await providerAccounts.mutate(undefined, { revalidate: false });
              if (controller.signal.aborted) return;
              setFeedback({ mode, error: "Sign-in could not be verified. Refresh connections to check again; if your session expired, sign in to Spine again." });
            }
          } finally {
            checking = false;
            if (!controller.signal.aborted) {
              if (queuedTerminal) {
                const next = queuedTerminal;
                queuedTerminal = null;
                await checkAuthorization({ type: next });
              } else if (checkedEvent === "error") {
                setConnectPhase("waiting");
              } else {
                connectingRef.current = false;
                setConnecting(null);
              }
            }
          }
        },
      });
      if (!controller.signal.aborted && !checkedEvent) setConnectPhase("waiting");
    } catch (error) {
      if (controller.signal.aborted) return;
      setFeedback({
        mode,
        error: error instanceof Error ? error.message : "Could not start provider authorization.",
      });
      connectingRef.current = false;
      setConnecting(null);
    }
  }

  const connectLabel = connectPhase === "checking"
    ? "Checking authorization…"
    : connectPhase === "waiting" ? "Complete sign-in…" : "Opening sign-in…";

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
      <section className="rounded-2xl border border-border bg-card p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              Your connected workspace
            </p>
            <h2 className="text-2xl font-semibold tracking-tight">Bring your tools together</h2>
            <p className="text-sm leading-6 text-muted-foreground">
              Find the apps your team uses, connect your own account, and decide what Spine can
              access. Review each connection before enabling data or actions.
            </p>
          </div>
          <Button
            variant="outline"
            onClick={() =>
              void Promise.allSettled([
                catalog.mutate(),
                references.mutate(),
                projections.mutate(),
                personal.mutate(),
                adoption.mutate(),
                providerAccounts.mutate(),
              ])
            }
          >
            Refresh connections
          </Button>
        </div>
        <ol className="mt-6 grid gap-3 text-sm sm:grid-cols-4">
          {[
            "Choose a tool",
            "Authorize your account",
            "Review permissions",
            "Verify data and actions",
          ].map((label, index) => (
            <li key={label} className="flex items-center gap-2">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                {index + 1}
              </span>
              {label}
            </li>
          ))}
        </ol>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-3">
        <nav aria-label="Integration views" className="flex flex-wrap gap-1">
          {(
            [
              ["browse", "Browse tools"],
              ["connections", "My connections"],
              ["activity", "Activity & permissions"],
            ] as const
          ).map(([id, label]) => (
            <Button
              key={id}
              variant={view === id ? "default" : "ghost"}
              aria-pressed={view === id}
              onClick={() => {
                chooseProvider("");
                setView(id);
              }}
            >
              {label}
            </Button>
          ))}
        </nav>
        <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
          <Link href="/integrate/hosts" className="hover:text-foreground">
            Hosts & MCP
          </Link>
          <Link href="/integrate/activate" className="hover:text-foreground">
            Activation <ArrowUpRight className="inline size-3.5" />
          </Link>
        </div>
      </div>

      {view === "browse" ? (
        <>
          {catalogUnavailable ? (
            <Banner
              variant="warning"
              title={catalogDenied ? "Session check failed" : "Connection check unavailable"}
            >
              {catalogDenied
                ? "Your session could not be verified for this view. Refresh the page to try again. If it still fails, sign in again."
                : "We could not check which tools are ready to connect. Refresh connections to try again."}
            </Banner>
          ) : null}
          {catalog.isLoading && !catalog.data ? (
            <p role="status" className="py-10 text-center text-muted-foreground">
              Loading your tool catalog…
            </p>
          ) : null}
          {selectedProvider ? (
            <section
              className="space-y-4"
              aria-label={`${selectedProvider.name} connection details`}
            >
              <button
                type="button"
                onClick={() => chooseProvider("")}
                className="inline-flex items-center gap-2 text-sm font-medium text-primary"
              >
                <ArrowLeft className="size-4" />
                Back to all tools
              </button>
              <Panel
                title={selectedProvider.name}
                description={`${selectedProvider.category} · ${selectedProvider.entities ? `Works with ${selectedProvider.entities}` : "Review account access and setup below."}`}
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="max-w-2xl space-y-2">
                    <StatusPill tone={providerReady ? "info" : "neutral"}>
                      {providerAvailability(selectedProvider)}
                    </StatusPill>
                    <p className="text-sm text-muted-foreground">
                      {hubspotSelected
                        ? "Choose an approved account or authorize your own. Access to company data and approved actions is managed separately below."
                        : providerReady
                          ? "Sign in to your own provider account. Spine will check the authorization after you return. Data imports and actions need separate permissions."
                          : providerSetupMessage(selectedProvider)}
                    </p>
                  </div>
                  {!hubspotSelected && !publishedNetwork ? (
                    <Button
                      disabled={!connectRequest || Boolean(connecting)}
                      onClick={() => void connect("workspace")}
                    >
                      {connecting
                        ? connectLabel
                        : `${replacingAuthorization ? "Reconnect" : "Connect"} ${selectedProvider.name}`}
                    </Button>
                  ) : null}
                </div>
                {!hubspotSelected && !publishedNetwork && !providerReady && selectedProvider.status !== "disabled" ? (
                  <div className="mt-4 rounded-lg border border-border bg-muted/30 p-4 text-sm">
                    <h3 className="font-medium">Set up {selectedProvider.name}</h3>
                    {selectedProvider.method === "nango" &&
                    selectedProvider.connectionScope !== "workspace" ? (
                      <>
                        <ol className="mt-2 list-decimal space-y-1 pl-5 text-muted-foreground">
                          <li>
                            A platform operator configures {selectedProvider.name} sign-in in Nango,
                            in the environment connected to Spine.
                          </li>
                          <li>
                            Keep the provider credentials in Nango and choose the permissions this
                            tool needs.
                          </li>
                          <li>
                            Return here and refresh connections. Connect becomes available after
                            setup is verified.
                          </li>
                        </ol>
                        {canInspectSync ? (
                          <a
                            href="https://app.nango.dev"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-3 inline-flex items-center gap-1 font-medium text-primary"
                          >
                            Open connection settings <ArrowUpRight className="size-3.5" />
                          </a>
                        ) : null}
                      </>
                    ) : (
                      <p className="mt-2 text-muted-foreground">
                        This catalog entry needs a supported workspace connection before account
                        access can be enabled. Ask your platform operator to review its connection
                        method.
                      </p>
                    )}
                  </div>
                ) : null}
                {replacingAuthorization ? (
                  <p className="mt-3 text-sm text-muted-foreground">
                    Reconnecting checks your existing provider account. After closing sign-in,
                    refresh connections to confirm its current access before trying again.
                  </p>
                ) : null}
                {feedback?.mode === "workspace" && feedback.error ? (
                  <p role="alert" className="mt-3 text-sm text-destructive">
                    {feedback.error}
                  </p>
                ) : null}
                {feedback?.mode === "workspace" && feedback.notice ? (
                  <p role="status" className="mt-3 text-sm text-muted-foreground">
                    {feedback.notice}
                  </p>
                ) : null}
                {!canConnect ? (
                  <p className="mt-3 text-sm text-muted-foreground">
                    Your role can inspect connections. Ask a workspace administrator for connection
                    access.
                  </p>
                ) : null}
              </Panel>
              {hubspotSelected ? (
                <div className="space-y-4">
                  {canConnect && (adoption.error || adopted || adoption.data?.available.length || adoptionNotice) ? (
                    <Panel
                      title="Existing workspace HubSpot connection"
                      description="Use an approved existing authorization. Spine imports only companies you grant and updates descriptions only after approval. Credentials stay in Nango."
                      actions={
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={adoption.isValidating}
                          onClick={() => void adoption.mutate().catch(() => undefined)}
                        >
                          Refresh existing connection
                        </Button>
                      }
                    >
                      {adoption.error ? (
                        <p role="alert" className="text-sm">
                          {adoption.error.message}
                        </p>
                      ) : null}
                      {adopted && !adoption.error ? (
                        <p className="text-sm">
                          {adopted.label} · HubSpot account {adopted.portalId} · Confirmed for your
                          company grants
                        </p>
                      ) : null}
                      {!adopted && !adoption.error
                        ? adoption.data?.available.map((source) => (
                            <div
                              key={source.reference}
                              className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-border p-3 text-sm"
                            >
                              <span>
                                {source.label} · HubSpot account {source.portalId}
                              </span>
                              <Button disabled={adopting || Boolean(connecting)} onClick={() => void adopt(source)}>
                                {adopting
                                  ? "Confirming connection…"
                                  : "Use this existing connection"}
                              </Button>
                            </div>
                          ))
                        : null}
                      {adoptionNotice ? (
                        <p role="alert" className="mt-2 text-sm">
                          {adoptionNotice}
                        </p>
                      ) : null}
                    </Panel>
                  ) : null}

                  {canConnect && !adopted ? (
                    <Panel
                      title="Personal HubSpot connection"
                      description="Authorize your own HubSpot account for this workspace. Workspace sync and actions require separate grants."
                      actions={
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={personal.isValidating}
                          onClick={() => void personal.mutate().catch(() => undefined)}
                        >
                          Refresh
                        </Button>
                      }
                    >
                      <div className="flex flex-wrap items-center gap-3">
                        {personal.isLoading ? (
                          <span role="status" className="text-sm text-muted-foreground">
                            Checking authorization…
                          </span>
                        ) : null}
                        {personal.error ? (
                          <span role="alert" className="text-sm text-muted-foreground">
                            {personal.error.message}
                          </span>
                        ) : null}
                        {personal.data && !personal.error ? (
                          <StatusPill
                            tone={personal.data.state === "authorized" ? "success" : "neutral"}
                          >
                            {PERSONAL_STATUS[personal.data.state]}
                          </StatusPill>
                        ) : null}
                        {!personal.error &&
                        (personal.data?.state === "not_connected" ||
                          personal.data?.state === "reauthorization_required") ? (
                          <Button
                            onClick={() => void connect("personal")}
                            disabled={Boolean(connecting) || adopting}
                          >
                            {connecting === "personal"
                              ? connectLabel
                              : personal.data.state === "reauthorization_required"
                                ? "Reconnect your HubSpot account"
                                : "Authorize your HubSpot account"}
                          </Button>
                        ) : null}
                      </div>
                      {feedback?.mode === "personal" && feedback.error ? (
                        <p role="alert" className="mt-2 text-xs text-destructive">
                          {feedback.error}
                        </p>
                      ) : null}
                      {feedback?.mode === "personal" && feedback.notice ? (
                        <p role="status" className="mt-2 text-xs text-muted-foreground">
                          {feedback.notice}
                        </p>
                      ) : null}
                    </Panel>
                  ) : null}

                  {(personal.data && !personal.error) || adopted ? (
                    <PersonalHubSpotCompanyGrants key={scope} scope={scope} authorized={Boolean(authorized)} />
                  ) : null}
                </div>
              ) : null}
              {connectionRows
                .filter(
                  (row) =>
                    (row.cells.provider || "").toLowerCase() === selectedProvider.id.toLowerCase()
                )
                .map((row) => (
                  <Link
                    key={row.id}
                    href={row.href || `/integrate/connections/${encodeURIComponent(row.id)}`}
                    className="flex items-center justify-between rounded-xl border border-border p-4 text-sm font-medium"
                  >
                    Review {row.cells.connection || selectedProvider.name} permissions{" "}
                    <ArrowUpRight className="size-4" />
                  </Link>
                ))}
            </section>
          ) : (
            <>
              <div className="flex flex-wrap items-end gap-3">
                <label
                  className="relative flex min-w-60 flex-1 flex-col gap-2 text-sm font-medium"
                  htmlFor="provider-search"
                >
                  Search tools
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3 top-3 size-4 text-muted-foreground" />
                    <input
                      id="provider-search"
                      type="search"
                      value={query}
                      onChange={(event) => setQuery(event.target.value)}
                      placeholder="Search apps, categories or data"
                      className="h-10 w-full rounded-lg border border-input bg-background pl-9 pr-3 font-normal"
                    />
                  </div>
                </label>
                <label
                  className="flex min-w-48 flex-col gap-2 text-sm font-medium"
                  htmlFor="provider-category"
                >
                  Category
                  <select
                    id="provider-category"
                    value={category}
                    onChange={(event) => setCategory(event.target.value)}
                    className="h-10 rounded-lg border border-input bg-background px-3 font-normal"
                  >
                    <option value="all">All categories</option>
                    {categories.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              {catalog.data && !catalogUnavailable ? (
                <p role="status" className="text-sm text-muted-foreground">
                  {providerGroups.published.length} published · {providerGroups.ready.length} ready
                  to connect · {providerGroups.accountReview.length} to review ·{" "}
                  {providerGroups.setup.length} need setup
                </p>
              ) : null}
              {providerGroups.published.length > 0 ? (
                <section className="space-y-3" aria-label="Published">
                  <h2 className="text-lg font-semibold">Published</h2>
                  <p className="text-sm text-muted-foreground">
                    Spine Network MCP is available in this marketplace. Opening it does not install
                    the server or authorize a tool call.
                  </p>
                  <ProviderGrid providers={providerGroups.published} onSelect={chooseProvider} />
                </section>
              ) : null}
              {providerGroups.ready.length > 0 ? (
                <section className="space-y-3" aria-label="Ready to connect">
                  <h2 className="text-lg font-semibold">Ready to connect</h2>
                  <p className="text-sm text-muted-foreground">
                    Sign-in setup is verified. Choose a tool to authorize your own account.
                  </p>
                  <ProviderGrid providers={providerGroups.ready} onSelect={chooseProvider} />
                </section>
              ) : null}
              {providerGroups.accountReview.length > 0 ? (
                <section className="space-y-3" aria-label="Review account access">
                  <h2 className="text-lg font-semibold">Review account access</h2>
                  <p className="text-sm text-muted-foreground">
                    These tools have a separate authorization and permissions check.
                  </p>
                  <ProviderGrid
                    providers={providerGroups.accountReview}
                    onSelect={chooseProvider}
                  />
                </section>
              ) : null}
              {providerGroups.setup.length > 0 ? (
                <details
                  className="space-y-4 rounded-xl border border-border p-5"
                  open={Boolean(query || category !== "all") || undefined}
                >
                  <summary className="cursor-pointer font-semibold">
                    More tools · setup required ({providerGroups.setup.length})
                  </summary>
                  <p className="text-sm text-muted-foreground">
                    These are catalog entries. Open a tool to see what is needed before you can
                    connect.
                  </p>
                  <ProviderGrid providers={providerGroups.setup} onSelect={chooseProvider} />
                </details>
              ) : null}
              <div className="flex flex-wrap gap-4 rounded-xl bg-muted/40 p-4 text-sm">
                <span className="text-muted-foreground">
                  Looking for a different kind of connection?
                </span>
                <Link href="/intelligence/models" className="font-medium text-primary">
                  AI models & providers
                </Link>
                <Link href="/capabilities/mcp-marketplace" className="font-medium text-primary">
                  MCP servers
                </Link>
                <Link href="/integrate/hosts" className="font-medium text-primary">
                  Connected hosts
                </Link>
              </div>
              {!catalog.isLoading && !catalogUnavailable && visibleProviders.length === 0 ? (
                <div className="rounded-xl border border-dashed border-border p-10 text-center">
                  <h3 className="font-medium">
                    {query || category !== "all"
                      ? "No tools match your filters"
                      : "No tools were reported"}
                  </h3>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {query || category !== "all"
                      ? "Try another search or choose all categories."
                      : "Refresh the catalog or ask your administrator to check the connection service."}
                  </p>
                </div>
              ) : null}
            </>
          )}
        </>
      ) : null}

      {view === "connections" ? (
        <section className="space-y-4" aria-label="Your connections">
          <div>
            <h2 className="text-lg font-semibold">Connected accounts and tools</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Connections you are permitted to inspect in this workspace. Open a connection to
              review its owner, access and consumers.
            </p>
          </div>
          <PersonalProviderAccounts
            key={scope}
            scope={scope}
            canConnect={canConnect}
            onSelect={chooseProvider}
          />
          {ownHubSpot ? (
            <Panel
              title={ownHubSpot.name}
              description="Your provider authorization for this workspace"
            >
              <p className="text-sm font-medium">{ownHubSpot.status}</p>
              <p className="my-3 text-sm text-muted-foreground">
                Account access is recorded separately from data imports and action permissions.
                Review company grants to continue setup.
              </p>
              <Button variant="outline" onClick={() => chooseProvider("hubspot")}>
                Review HubSpot access
              </Button>
            </Panel>
          ) : null}
          {personal.error || adoption.error ? (
            <p role="status" className="text-sm text-muted-foreground">
              Personal account authorization could not be checked. Refresh before relying on its
              status.
            </p>
          ) : null}
          {connectionsUnavailable ? (
            <Banner variant="warning" title="Connections could not be checked">
              Refresh to read their current state.
            </Banner>
          ) : references.isLoading ? (
            <p role="status">Checking connections…</p>
          ) : connectionRows.length === 0 ? (
            <Panel
              title={
                ownHubSpot || providerAccounts.data?.accounts.length
                  ? "No governed connections reported yet"
                  : "Find a tool to connect"
              }
              description={
                ownHubSpot
                  ? "Review the account authorization above. Data and action permissions are checked separately."
                  : "Choose an app from the catalog to inspect its setup and sign-in options."
              }
            >
              <Button onClick={() => setView("browse")}>Browse tools</Button>
            </Panel>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {connectionRows.map((row) => (
                <Panel
                  key={row.id}
                  title={row.cells.connection || row.id}
                  description={row.cells.provider}
                >
                  <StatusPill tone={row.tone ?? "neutral"}>
                    {row.cells.authorization || "Not checked"}
                  </StatusPill>
                  <dl className="my-4 grid grid-cols-2 gap-3 text-sm">
                    {(
                      [
                        ["connected", "Account access"],
                        ["ingestible", "Data import"],
                        ["executable", "Approved actions"],
                        ["persistent", "Data in Spine"],
                      ] as const
                    ).map(([key, label]) => (
                      <div key={key}>
                        <dt className="text-xs text-muted-foreground">{label}</dt>
                        <dd className="mt-1 inline-flex items-center gap-1 font-medium">
                          {row.cells[key] === "yes" ? (
                            <>
                              <Check className="size-3.5 text-emerald-600" />
                              Confirmed
                            </>
                          ) : row.cells[key] === "no" ? (
                            "Not enabled"
                          ) : (
                            "Not verified"
                          )}
                        </dd>
                      </div>
                    ))}
                  </dl>
                  <Link
                    href={row.href || `/integrate/connections/${encodeURIComponent(row.id)}`}
                    className="inline-flex items-center gap-2 text-sm font-medium text-primary"
                  >
                    Review connection <ArrowUpRight className="size-4" />
                  </Link>
                </Panel>
              ))}
            </div>
          )}
        </section>
      ) : null}

      {view === "activity" ? (
        <section className="space-y-4" aria-label="Connection activity and permissions">
          <Panel
            title="Access stays under your control"
            description="Connecting an account confirms authorization. It does not automatically import records or approve changes."
          >
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 size-5 shrink-0 text-primary" />
              <div className="space-y-2 text-sm text-muted-foreground">
                <p>
                  Review each connection's permissions and consumers under My connections. Data
                  import and actions are shown separately so you can see what is ready and what
                  still needs approval.
                </p>
                <Link
                  href="/integrate/activate"
                  className="inline-flex items-center gap-1 font-medium text-primary"
                >
                  Check runtime activation <ArrowUpRight className="size-4" />
                </Link>
              </div>
            </div>
          </Panel>
          {canInspectSync ? (
            <SourcePanel
              surfaceId="integration-sync"
              title="Data activity"
              scope={scope}
              description="Latest import status reported for this workspace."
            />
          ) : (
            <p className="text-sm text-muted-foreground">
              Your workspace administrator can inspect data activity.
            </p>
          )}
          <SourcePanel
            surfaceId="integration-projections"
            title="Authorization records"
            scope={scope}
            description="Reported provider authorizations. These records do not, by themselves, prove data has arrived or an action can run."
          />
        </section>
      ) : null}
    </div>
  );
}

function ProviderGrid({
  providers,
  onSelect,
}: {
  providers: readonly CatalogProvider[];
  onSelect: (id: string) => void;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {providers.map((provider) => (
        <button
          type="button"
          key={provider.id}
          onClick={() => onSelect(provider.id)}
          className="group flex flex-col rounded-xl border border-border bg-card p-5 text-left transition-colors hover:border-primary/50 hover:bg-muted/30 focus-visible:outline-2 focus-visible:outline-primary"
          aria-label={`View ${provider.name}`}
        >
          <div className="mb-4 flex w-full items-start justify-between gap-3">
            <span
              aria-hidden
              className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-lg font-semibold text-primary"
            >
              {provider.name.slice(0, 2).toUpperCase()}
            </span>
            <ArrowUpRight className="size-4 text-muted-foreground group-hover:text-primary" />
          </div>
          <h3 className="font-semibold">{provider.name}</h3>
          <p className="mt-1 text-xs text-muted-foreground">{provider.category}</p>
          <p className="my-4 line-clamp-2 flex-1 text-sm leading-6 text-muted-foreground">
            {provider.description ||
              (provider.entities
                ? `Connect ${provider.entities} to your work.`
                : `Review ${provider.name} account access and connection options.`)}
          </p>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <Link2 className="size-3.5" />
            {providerAvailability(provider)}
          </span>
        </button>
      ))}
    </div>
  );
}
