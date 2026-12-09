"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Banner,
  Button,
  CoreTable,
  CoreTableBody,
  CoreTableCell,
  CoreTableHead,
  CoreTableHeader,
  CoreTableRow,
  consoleFieldLabelClass,
  Panel,
  PlatformBadge,
} from "@spineworkspace/design-system/primitives";
import {
  parseDeveloperCheck,
  parseDeveloperConsoleSnapshot,
  type DeveloperCheck,
  type DeveloperConsoleSnapshot,
  type DeveloperWebhook,
} from "@spineworkspace/contracts";
import { ConsoleInput, ConsoleSelect, consoleRecordTitleClass } from "@/components/console/console-fields";
import { BOARD_SCOPE_HEADER, boardScopeKey, type BoardScope } from "@/lib/board-scope";
export type DeveloperPanel = "playground" | "webhooks" | "logs" | "usage";
const labels: Record<string, string> = {
  webhook_destination_not_approved: "Choose a URL on an approved destination shown below.",
  webhook_runtime_unavailable: "Webhook delivery is not configured for this environment.",
  webhook_revision_conflict: "This endpoint changed. Read its current state before retrying.",
  developer_admin_required: "A workspace administrator is required.",
  workspace_scope_changed: "Your workspace changed. Reload this page.",
  authentication_required: "Sign in again to continue.",
  request_key_conflict: "This request changed. Refresh before trying again.",
};
export function DeveloperConsole({ scope, panel }: { scope: BoardScope; panel: DeveloperPanel }) {
  const scopeKey = boardScopeKey(scope),
    scopeRef = useRef(scopeKey);
  scopeRef.current = scopeKey;
  const [data, setData] = useState<DeveloperConsoleSnapshot | null>(null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [result, setResult] = useState<{ check: DeveloperCheck; payload: unknown } | null>(null);
  const [operation, setOperation] = useState("session_actor"),
    [name, setName] = useState(""),
    [url, setUrl] = useState(""),
    [secret, setSecret] = useState("");
  const requestKey = useRef<{ signature: string; key: string } | null>(null),
    active = useRef(true),
    mutationPending = useRef(false),
    generation = useRef(0);
  const read = useCallback(
    async (signal?: AbortSignal) => {
      const current = ++generation.current;
      const response = await fetch("/api/v1/developers", {
        headers: { [BOARD_SCOPE_HEADER]: scopeKey },
        credentials: "same-origin",
        cache: "no-store",
        signal,
      });
      if (!response.ok)
        throw new Error(
          response.status === 403
            ? "A workspace administrator is required to view developer activity."
            : response.status === 401
              ? "Sign in again to view this workspace."
              : "The developer activity owner could not be read. No activity or usage is assumed."
        );
      const parsed = parseDeveloperConsoleSnapshot(await response.json(), {
        tenantId: scope.tenantId,
        workspaceId: scope.workspaceId,
      });
      if (!parsed)
        throw new Error(
          "The developer owner returned a different workspace or an invalid response."
        );
      if (active.current && scopeRef.current === scopeKey && generation.current === current)
        setData(parsed);
      return parsed;
    },
    [scopeKey, scope.tenantId, scope.workspaceId]
  );
  useEffect(() => {
    active.current = true;
    const abort = new AbortController();
    setData(null);
    setError("");
    setResult(null);
    setSecret("");
    setBusy(false);
    mutationPending.current = false;
    requestKey.current = null;
    void read(abort.signal).catch((e) => {
      if (!abort.signal.aborted)
        setError(e instanceof Error ? e.message : "Developer activity unavailable.");
    });
    return () => {
      active.current = false;
      generation.current++;
      abort.abort();
    };
  }, [read]);
  async function refresh() {
    setError("");
    if (panel === "playground") setResult(null);
    try {
      await read();
    } catch (e) {
      setData(null);
      setError(e instanceof Error ? e.message : "Developer activity unavailable.");
    }
  }
  async function mutate(
    path: string,
    method: string,
    body: Record<string, unknown>,
    keyed = false
  ) {
    if (mutationPending.current) return;
    mutationPending.current = true;
    setBusy(true);
    setError("");
    const signature = JSON.stringify([scopeKey, path, body]);
    if (keyed && requestKey.current?.signature !== signature)
      requestKey.current = { signature, key: crypto.randomUUID() };
    try {
      const response = await fetch(`/api/v1/developers/${path}`, {
        method,
        credentials: "same-origin",
        headers: { [BOARD_SCOPE_HEADER]: scopeKey, "content-type": "application/json" },
        body: JSON.stringify({
          ...body,
          ...(keyed ? { requestKey: requestKey.current!.key } : {}),
        }),
        signal: AbortSignal.timeout(20_000),
      });
      const value: unknown = await response.json();
      const snapshot = await read();
      if (!response.ok) {
        const code =
          value && typeof value === "object" && "error" in value ? String(value.error) : "";
        throw new Error(
          labels[code] ??
            "The change was not confirmed. Review the saved state below before retrying."
        );
      }
      if (active.current && scopeRef.current === scopeKey) {
        if (path === "checks") {
          const check =
            value && typeof value === "object" && "check" in value
              ? parseDeveloperCheck(value.check)
              : null;
          const saved = snapshot.requests.find(
            (receipt) =>
              receipt.id === check?.id &&
              receipt.actorId === scope.userId &&
              receipt.operationId === body.operationId
          );
          if (!saved || !value || typeof value !== "object" || !("result" in value))
            throw new Error("This check could not be confirmed in saved activity.");
          setResult({ check: saved, payload: value.result });
        }
        if (path === "webhooks") {
          setName("");
          setUrl("");
          setSecret("");
        }
        requestKey.current = null;
      }
    } catch (e) {
      try {
        await read();
      } catch {
        if (active.current && scopeRef.current === scopeKey) setData(null);
      }
      if (active.current && scopeRef.current === scopeKey)
        setError(
          e instanceof Error
            ? e.message
            : "Request not confirmed. Read the saved state before retrying."
        );
    } finally {
      if (active.current && scopeRef.current === scopeKey) {
        mutationPending.current = false;
        setBusy(false);
      }
    }
  }
  const update = (webhook: DeveloperWebhook, state: DeveloperWebhook["state"]) =>
    mutate(`webhooks/${webhook.id}`, "PATCH", { revision: webhook.revision, state });
  const selectedOperation =
    data?.operations.find((item) => item.operationId === operation) ?? data?.operations[0];
  return (
    <div className="space-y-5">
      {error && (
        <Banner variant="warning" title="Developer activity needs attention">
          {error}
        </Banner>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm leading-6 text-muted-foreground">
          Activity covers API checks made in this Console. It is not total API traffic or a billing
          meter.
        </p>
        <Button type="button" variant="outline" size="sm" onClick={() => void refresh()} disabled={busy}>
          Refresh saved activity
        </Button>
      </div>
      {!data ? (
        <Panel title="Developer activity">
          <p role="status" className="text-sm leading-6">
            {error
              ? "Current evidence is unavailable. Controls are paused."
              : "Loading saved workspace activity…"}
          </p>
        </Panel>
      ) : (
        <>
          {panel === "playground" && (
            <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
              <Panel
                title="Live API Playground"
                description="Choose a published read operation. Arbitrary URLs and write endpoints are not supported."
                className="min-w-0"
              >
                <form
                  className="flex flex-wrap items-end gap-3"
                  onSubmit={(event) => {
                    event.preventDefault();
                    if (!selectedOperation || mutationPending.current) return;
                    setResult(null);
                    void mutate("checks", "POST", { operationId: selectedOperation.operationId }, true);
                  }}
                >
                  <label className="min-w-0 flex-1 basis-64 text-sm font-medium leading-6">
                    API operation
                    <ConsoleSelect
                      value={selectedOperation?.operationId ?? ""}
                      disabled={busy || !selectedOperation}
                      onChange={(event) => {
                        setOperation(event.target.value);
                        setResult(null);
                      }}
                    >
                      {!selectedOperation && <option value="">No approved reads available</option>}
                      {data.operations.map((item) => (
                        <option key={item.operationId} value={item.operationId}>
                          {item.label}
                        </option>
                      ))}
                    </ConsoleSelect>
                  </label>
                  <Button type="submit" disabled={busy || !selectedOperation}>
                    {busy ? "Checking…" : "Run read check"}
                  </Button>
                </form>
                {selectedOperation && (
                  <p className="mt-3 flex flex-wrap items-center gap-2 rounded-md bg-muted px-3 py-2 font-mono text-sm">
                    <PlatformBadge variant="neutral">{selectedOperation.method}</PlatformBadge>
                    <code className="break-all">{selectedOperation.path}</code>
                  </p>
                )}
                <div className="mt-5 border-t border-border pt-4">
                  <h4 className="text-sm font-semibold">Response</h4>
                  <div role="status" className="mt-2 text-sm leading-6 text-muted-foreground">
                    {result ? (
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                        <PlatformBadge variant="neutral">
                          {result.check.statusCode === null ? result.check.state : `HTTP ${result.check.statusCode}`}
                        </PlatformBadge>
                        {result.check.durationMs !== null && <span>{result.check.durationMs} ms</span>}
                        <span className="break-all">Check ID: <code>{result.check.id}</code></span>
                      </div>
                    ) : busy ? "Waiting for the Gateway and saved readback…"
                      : error ? "No confirmed response to display."
                        : "Run a read check to inspect the response here."}
                  </div>
                  {result && (result.payload === null ? (
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">No response body is available for this receipt.</p>
                  ) : (
                    <pre
                      aria-label="API check result"
                      tabIndex={0}
                      className="mt-3 max-h-96 overflow-auto rounded-md bg-muted p-3 font-mono text-xs leading-5"
                    >
                      {JSON.stringify(result.payload, null, 2)}
                    </pre>
                  ))}
                </div>
              </Panel>
              <Panel title="Endpoint contract" className="min-w-0">
                <dl className="space-y-3 text-sm leading-6">
                  <div>
                    <dt className={consoleFieldLabelClass}>Operation ID</dt>
                    <dd className="break-all font-mono">{selectedOperation?.operationId ?? "Unavailable"}</dd>
                  </div>
                  <div>
                    <dt className={consoleFieldLabelClass}>Access</dt>
                    <dd>Verified workspace administrator session. No API key is accepted here.</dd>
                  </div>
                  <div>
                    <dt className={consoleFieldLabelClass}>Evidence</dt>
                    <dd>Gateway check receipt and redacted response body, when available.</dd>
                  </div>
                </dl>
                <p className="mt-4 border-t border-border pt-3 text-sm leading-6 text-muted-foreground">
                  The target operation is read-only. The Gateway records the check and can notify active event receivers. This does not grant write access to the target API.
                </p>
              </Panel>
            </div>
          )}
          {panel === "usage" && (
            <Panel
              title="Observed check usage"
              description={`Last 24 hours, since ${new Date(data.usage.since).toLocaleString()}.`}
            >
              <dl className="grid gap-4 sm:grid-cols-4">
                {[
                  ["Requests", data.usage.requests],
                  ["Completed", data.usage.completed],
                  ["Errors", data.usage.errors],
                  [
                    "Average response",
                    data.usage.averageDurationMs === null
                      ? "No observations"
                      : `${Math.round(data.usage.averageDurationMs)} ms`,
                  ],
                ].map(([label, value]) => (
                  <div key={label}>
                    <dt className={consoleFieldLabelClass}>{label}</dt>
                    <dd className="mt-1 font-mono text-lg font-semibold tabular-nums text-foreground">{value}</dd>
                  </div>
                ))}
              </dl>
              {data.usage.requests === 0 && (
                <p className="mt-4 text-sm leading-6">No Console API checks were recorded in this period.</p>
              )}
            </Panel>
          )}
          {(panel === "logs" || panel === "playground") && (
            <Panel
              title="Saved API checks"
              description="The most recent 50 workspace checks, read from the durable owner."
            >
              {data.requests.length === 0 ? (
                <p className="text-sm leading-6">
                  No API checks have been recorded. Run a read check to create the first
                  observation.
                </p>
              ) : (
                <CoreTable>
                  <CoreTableHeader>
                    <CoreTableRow>
                      {["Operation", "Status", "Time", "Recorded"].map((title) => (
                        <CoreTableHead scope="col" key={title}>
                          {title}
                        </CoreTableHead>
                      ))}
                    </CoreTableRow>
                  </CoreTableHeader>
                  <CoreTableBody>
                    {data.requests.map((item) => (
                      <CoreTableRow key={item.id}>
                        <CoreTableCell>
                          <p>
                            {item.method} {item.path}
                          </p>
                          <p className="break-all font-mono text-sm leading-6 text-muted-foreground">{item.id}</p>
                        </CoreTableCell>
                        <CoreTableCell>{item.statusCode ?? item.state}</CoreTableCell>
                        <CoreTableCell>
                          {item.durationMs === null ? "Pending" : `${item.durationMs} ms`}
                        </CoreTableCell>
                        <CoreTableCell>{new Date(item.createdAt).toLocaleString()}</CoreTableCell>
                      </CoreTableRow>
                    ))}
                  </CoreTableBody>
                </CoreTable>
              )}
            </Panel>
          )}
          {panel === "webhooks" && (
            <>
              {!data.webhookRuntime.available && (
                <Banner variant="info" title="Delivery runtime unavailable">
                  The private delivery owner, encryption key and approved destination policy must be
                  configured before activation. Saved endpoints remain visible.
                </Banner>
              )}
              <Panel
                title="Register an event receiver"
                description="Receives developer.check.completed events after real Console API checks. New endpoints start paused."
              >
                <form
                  className="grid gap-3"
                  onSubmit={(event) => {
                    event.preventDefault();
                    void mutate("webhooks", "POST", { name, url, signingSecret: secret }, true);
                  }}
                >
                  <label className="text-sm leading-6">
                    Name
                    <ConsoleInput
                      required
                      maxLength={120}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </label>
                  <label className="text-sm leading-6">
                    HTTPS receiver URL
                    <ConsoleInput
                      required
                      type="url"
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                    />
                  </label>
                  <label className="text-sm leading-6">
                    Receiver signing secret
                    <ConsoleInput
                      required
                      type="password"
                      autoComplete="new-password"
                      minLength={32}
                      maxLength={256}
                      value={secret}
                      onChange={(e) => setSecret(e.target.value)}
                    />
                  </label>
                  <p className="text-sm leading-6 text-muted-foreground">
                    Use the same secret on your receiving server. It is encrypted at rest and never
                    returned here. Approved origins:{" "}
                    {data.webhookRuntime.allowedOrigins.join(", ") || "None configured"}.
                  </p>
                  <Button
                    disabled={busy || !data.webhookRuntime.available}
                    type="submit"
                  >
                    Save paused endpoint
                  </Button>
                </form>
              </Panel>
              <Panel
                title="Event receivers"
                description="Pause stops new claims. A request already in flight may finish. Revocation is permanent."
              >
                {data.webhooks.length === 0 ? (
                  <p className="text-sm leading-6">No receivers are registered in this workspace.</p>
                ) : (
                  <div className="space-y-3">
                    {data.webhooks.map((hook) => (
                      <article key={hook.id} className="rounded-lg border border-border bg-card p-4 shadow-sm">
                        <p className={consoleRecordTitleClass}>{hook.name}</p>
                        <p className="break-all text-sm leading-6">{hook.url}</p>
                        <p className="mt-1 text-sm leading-6">
                          {hook.state} · revision {hook.revision} · {hook.eventType}
                        </p>
                        <div className="mt-3 flex gap-2">
                          {hook.state !== "revoked" && (
                            <>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={
                                  busy ||
                                  (hook.state === "paused" && !data.webhookRuntime.available)
                                }
                                onClick={() =>
                                  void update(hook, hook.state === "active" ? "paused" : "active")
                                }
                              >
                                {hook.state === "active" ? "Pause" : "Activate"}
                              </Button>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={busy}
                                onClick={() => void update(hook, "revoked")}
                              >
                                Revoke
                              </Button>
                            </>
                          )}
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </Panel>
              <Panel
                title="Acknowledged deliveries"
                description="A verified receipt acknowledges the event and payload digest. It does not prove a provider business effect."
              >
                {data.deliveries.length === 0 ? (
                  <p className="text-sm leading-6">
                    No deliveries have been queued. Activate a receiver, then run a read check.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {data.deliveries.map((item) => (
                      <article key={item.id} className="rounded-lg border border-border bg-card p-4 text-sm leading-6 shadow-sm">
                        <p className={consoleRecordTitleClass}>
                          {item.receiptVerified ? "Receiver acknowledgement verified" : item.state}
                        </p>
                        <p className="break-all font-mono text-sm leading-6">{item.id}</p>
                        <p>
                          {item.attempts} delivery attempt{item.attempts === 1 ? "" : "s"}
                        </p>
                        <p className="break-all text-sm leading-6">Payload digest: {item.payloadSha256}</p>
                        {["retry", "queued"].includes(item.state) && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="mt-2"
                            disabled={busy || !data.webhookRuntime.available}
                            onClick={() => void mutate(`deliveries/${item.id}/retry`, "POST", {})}
                          >
                            Retry same delivery
                          </Button>
                        )}
                      </article>
                    ))}
                  </div>
                )}
              </Panel>
            </>
          )}
        </>
      )}
    </div>
  );
}
