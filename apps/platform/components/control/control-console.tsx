"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import useSWR from "swr";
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
  StatusPill,
} from "@spineworkspace/design-system/primitives";
import { ConsoleInput, ConsoleSelect, ConsoleTextarea, consoleFactMonoClass, consoleFactValueClass, consoleRecordClass, consoleRecordTitleClass } from "@/components/console/console-fields";
import {
  parseControlEvidence,
  type ControlCommand,
  type ControlEvidence,
  type ControlIncident,
  type ControlView,
} from "@spineworkspace/contracts";
import { BOARD_SCOPE_HEADER } from "@/lib/board-scope";
import { useBoardScope } from "@/lib/board-scope-context";

class ControlReadError extends Error {
  constructor(readonly status: number) {
    super("Control evidence unavailable");
  }
}
async function readEvidence([view, scope]: [ControlView, string]): Promise<ControlEvidence> {
  const response = await fetch(`/api/v1/control-console/${view}`, {
    headers: { [BOARD_SCOPE_HEADER]: scope },
    cache: "no-store",
  });
  if (!response.ok) throw new ControlReadError(response.status);
  const body: unknown = await response.json(),
    selected: unknown = JSON.parse(decodeURIComponent(scope));
  if (
    !Array.isArray(selected) ||
    selected.length !== 3 ||
    selected.some((v) => typeof v !== "string") ||
    !body ||
    typeof body !== "object" ||
    !("scope" in body) ||
    body.scope !== scope ||
    !("data" in body)
  )
    throw new ControlReadError(503);
  const [tenantId, workspaceId, principalId] = selected as string[];
  const data = parseControlEvidence(body.data, { tenantId, workspaceId, principalId }, view);
  if (!data) throw new ControlReadError(503);
  return data;
}
const when = (v: string) => new Date(v).toLocaleString();
type Draft = Exclude<ControlCommand, { operation: "create_incident" }>;
function ControlSession({ scope, view }: { scope: string; view: ControlView }) {
  const read = useSWR([view, scope], readEvidence, {
    keepPreviousData: false,
    shouldRetryOnError: false,
    revalidateOnFocus: true,
  });
  const data = read.error ? undefined : read.data;
  const [query, setQuery] = useState(""),
    [draft, setDraft] = useState<Draft | null>(null),
    [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false),
    [message, setMessage] = useState<string | null>(null),
    [create, setCreate] = useState(false);
  const [tenantId, setTenantId] = useState(""),
    [title, setTitle] = useState(""),
    [severity, setSeverity] = useState<ControlIncident["severity"]>("medium");
  const submitting = useRef(false);
  const createKey = useRef("");
  const canWrite = data?.authority.role === "operator";
  const search = (...values: string[]) =>
    values.join(" ").toLowerCase().includes(query.toLowerCase());
  const select = (value: Draft) => {
    setDraft(value);
    setReason("");
    setMessage(null);
    setCreate(false);
  };
  async function submit(command: ControlCommand) {
    if (!data || !canWrite || submitting.current || read.isValidating || !command.reason.trim())
      return;
    submitting.current = true;
    setBusy(true);
    setMessage(null);
    try {
      const response = await fetch(`/api/v1/control-console/${view}`, {
        method: "POST",
        headers: { "content-type": "application/json", [BOARD_SCOPE_HEADER]: scope },
        body: JSON.stringify(command),
        cache: "no-store",
      });
      if (!response.ok) throw new ControlReadError(response.status);
      const ack: unknown = await response.json();
      if (
        !ack ||
        typeof ack !== "object" ||
        !("scope" in ack) ||
        ack.scope !== scope ||
        !("eventId" in ack) ||
        typeof ack.eventId !== "string"
      )
        throw new ControlReadError(503);
      const verified = await read.mutate();
      // A command acknowledgement is insufficient: find its immutable owner event.
      if (
        !verified ||
        !verified.events.some((e) => e.id === ack.eventId && e.operation === command.operation)
      )
        throw new ControlReadError(503);
      setDraft(null);
      setCreate(false);
      setReason("");
      setTitle("");
      setMessage("The owner recorded the change. Its audit event was read back independently.");
    } catch (error) {
      await read.mutate().catch(() => undefined);
      setMessage(
        error instanceof ControlReadError && error.status === 409
          ? "This record changed during review. Refresh and inspect its current revision before trying again."
          : "The change could not be confirmed. Inspect the refreshed record and audit history before retrying."
      );
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }
  return (
    <div className="space-y-4">
      <nav aria-label="Operator views" className="flex flex-wrap items-center gap-1 border-b border-border pb-3">
        {(["tenants", "releases", "incidents", "access"] as const).map((v) => (
          <Button key={v} asChild variant={view === v ? "default" : "ghost"} size="sm">
            <Link href={`/control/${v}`} aria-current={view === v ? "page" : undefined}>
              {v === "access" ? "Access diagnostics" : v[0].toUpperCase() + v.slice(1)}
            </Link>
          </Button>
        ))}
      </nav>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm leading-6 text-muted-foreground">
          Platform operator evidence. Each request checks a current operator grant and active
          membership.
        </p>
        <Button
          variant="outline"
          disabled={busy || read.isValidating}
          onClick={() => {
            setDraft(null);
            setCreate(false);
            void read.mutate().catch(() => undefined);
          }}
        >
          Refresh
        </Button>
      </div>
      {read.isLoading ? <p role="status" className="text-sm leading-6 text-muted-foreground">Checking operator access and records…</p> : null}
      {read.error ? (
        <Banner
          variant="warning"
          title={
            read.error instanceof ControlReadError && [401, 403].includes(read.error.status)
              ? "Operator access required"
              : "Operator evidence unavailable"
          }
        >
          The service could not authorize or read this view. Previous records are hidden. An
          ordinary workspace administrator does not have platform operator access.
        </Banner>
      ) : null}
      {message ? (
        <p role="status" className={`${consoleRecordClass} text-sm leading-6`}>
          {message}
        </p>
      ) : null}
      {data ? (
        <>
          <p className="text-sm leading-6 text-muted-foreground">
            Checked {when(data.observedAt)} ·{" "}
            {data.truncated
              ? "latest 100 records in each list; older records omitted"
              : "all currently recorded entries within this view"}{" "}
            · {data.authority.role}
          </p>
          {view !== "access" ? (
            <label className="block max-w-lg text-sm leading-6">
              Filter visible records
              <ConsoleInput
                aria-label="Filter visible records"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </label>
          ) : null}
          {view === "tenants" ? (
            <Panel
              title="Tenant directory"
              description="Actual tenant and workspace records. Renaming changes only the display name; it does not grant access, provision resources or change a plan."
            >
              <div>
                <CoreTable>
                  <CoreTableHeader>
                    <CoreTableRow>
                      {[
                        "Tenant",
                        "Plan / state",
                        "Active members / workspaces",
                        "Last changed",
                        "Manage",
                      ].map((v) => (
                        <CoreTableHead scope="col" key={v}>
                          {v}
                        </CoreTableHead>
                      ))}
                    </CoreTableRow>
                  </CoreTableHeader>
                  <CoreTableBody>
                    {data.tenants
                      .filter((t) => search(t.id, t.name, t.slug))
                      .map((t) => (
                        <CoreTableRow key={t.id}>
                          <CoreTableCell>
                            <strong className={consoleRecordTitleClass}>{t.name}</strong>
                            <div className="break-all font-mono text-sm leading-6 text-muted-foreground">
                              {t.id} · {t.slug}
                            </div>
                          </CoreTableCell>
                          <CoreTableCell>
                            {t.plan} / {t.status}
                          </CoreTableCell>
                          <CoreTableCell>
                            {t.memberCount} / {t.workspaceCount}
                          </CoreTableCell>
                          <CoreTableCell>{when(t.updatedAt)}</CoreTableCell>
                          <CoreTableCell>
                            {canWrite ? (
                              <Button
                                variant="outline"
                                onClick={() =>
                                  select({
                                    operation: "rename_tenant",
                                    targetId: t.id,
                                    expectedRevision: t.revision,
                                    name: t.name,
                                    reason: "",
                                    requestKey: crypto.randomUUID(),
                                  })
                                }
                              >
                                Rename
                              </Button>
                            ) : (
                              "Read access"
                            )}
                          </CoreTableCell>
                        </CoreTableRow>
                      ))}
                  </CoreTableBody>
                </CoreTable>
                {!data.tenants.length ? (
                  <p className="py-4 text-sm leading-6">No tenants have been recorded.</p>
                ) : null}
              </div>
              <Button asChild variant="link" className="mt-4 h-auto px-0">
                <Link href="/control/reconciliation">Open configuration reconciliation</Link>
              </Button>
            </Panel>
          ) : null}
          {view === "releases" ? (
            <Panel
              title="Release ledger"
              description="Deployment MCP records. A record review is an operator acknowledgement; it does not deploy, roll back, or prove the current live version."
            >
              <div>
                <CoreTable>
                  <CoreTableHeader>
                    <CoreTableRow>
                      {[
                        "Service / environment",
                        "Artifact",
                        "Recorded state",
                        "Review",
                        "Inspect",
                      ].map((v) => (
                        <CoreTableHead scope="col" key={v}>
                          {v}
                        </CoreTableHead>
                      ))}
                    </CoreTableRow>
                  </CoreTableHeader>
                  <CoreTableBody>
                    {data.releases
                      .filter((r) => search(r.id, r.service, r.environment, r.version))
                      .map((r) => (
                        <CoreTableRow key={r.id}>
                          <CoreTableCell>
                            <strong className={consoleRecordTitleClass}>{r.service}</strong>
                            <div>
                              {r.environment} · {r.provider}
                            </div>
                            <div className="text-sm leading-6 text-muted-foreground">{when(r.updatedAt)}</div>
                          </CoreTableCell>
                          <CoreTableCell>
                            <span className="break-all">{r.version}</span>
                            <div className="break-all font-mono text-sm leading-6 text-muted-foreground">
                              {r.commit ?? "No commit recorded"}
                            </div>
                          </CoreTableCell>
                          <CoreTableCell>{r.status}</CoreTableCell>
                          <CoreTableCell>
                            {r.review ? (
                              <>
                                <span>{r.review.verdict.replaceAll("_", " ")}</span>
                                <div className="text-sm leading-6 text-muted-foreground">
                                  {r.review.by} · {when(r.review.at)}
                                </div>
                                <p>{r.review.reason}</p>
                                {r.review.revision !== r.revision ? (
                                  <p className="text-sm leading-6 text-[var(--warning-muted-foreground)]">
                                    Record changed after this review.
                                  </p>
                                ) : null}
                              </>
                            ) : (
                              "Not reviewed"
                            )}
                          </CoreTableCell>
                          <CoreTableCell>
                            {canWrite ? (
                              <Button
                                variant="outline"
                                onClick={() =>
                                  select({
                                    operation: "review_release",
                                    targetId: r.id,
                                    expectedRevision: r.revision,
                                    verdict: "accepted",
                                    reason: "",
                                    requestKey: crypto.randomUUID(),
                                  })
                                }
                              >
                                Review record
                              </Button>
                            ) : (
                              "Read access"
                            )}
                          </CoreTableCell>
                        </CoreTableRow>
                      ))}
                  </CoreTableBody>
                </CoreTable>
                {!data.releases.length ? (
                  <p className="py-4 text-sm leading-6">No deployment records exist in this environment.</p>
                ) : null}
              </div>
            </Panel>
          ) : null}
          {view === "incidents" ? (
            <Panel
              title="Drift and incidents"
              description="Operator-recorded incidents with durable state and history. Resolving a record does not automatically repair its underlying service."
            >
              {canWrite ? (
                <Button
                  onClick={() => {
                    createKey.current = crypto.randomUUID();
                    setCreate(true);
                    setDraft(null);
                    setReason("");
                  }}
                >
                  Record incident
                </Button>
              ) : null}
              <div className="mt-4 space-y-3">
                {data.incidents
                  .filter((i) => search(i.id, i.title, i.tenantId, i.state))
                  .map((i) => (
                    <article className="rounded-lg border border-border bg-card p-4 shadow-sm" key={i.id}>
                      <div className="flex flex-wrap items-center gap-3">
                        <strong className={consoleRecordTitleClass}>{i.title}</strong>
                        <StatusPill tone={i.state === "resolved" ? "neutral" : "warning"}>
                          {i.state}
                        </StatusPill>
                        <span className="text-sm leading-6">{i.severity}</span>
                      </div>
                      <p className="break-all text-sm leading-6 text-muted-foreground">
                        {i.id} · tenant {i.tenantId} · revision {i.revision} · {when(i.updatedAt)}{" "}
                        by {i.updatedBy}
                      </p>
                      {canWrite ? (
                        <div className="mt-3 flex gap-2">
                          {(i.state === "open"
                            ? ["acknowledged"]
                            : i.state === "acknowledged"
                              ? ["resolved", "open"]
                              : ["open"]
                          ).map((state) => (
                            <Button
                              key={state}
                              variant="outline"
                              onClick={() =>
                                select({
                                  operation: "transition_incident",
                                  targetId: i.id,
                                  expectedRevision: i.revision,
                                  state: state as ControlIncident["state"],
                                  reason: "",
                                  requestKey: crypto.randomUUID(),
                                })
                              }
                            >
                              {state === "open"
                                ? "Reopen"
                                : state === "resolved"
                                  ? "Resolve"
                                  : "Acknowledge"}
                            </Button>
                          ))}
                        </div>
                      ) : null}
                    </article>
                  ))}
              </div>
              {!data.incidents.length ? (
                <p className="py-4 text-sm leading-6">
                  No incidents have been recorded. This is not a service health assertion.
                </p>
              ) : null}
            </Panel>
          ) : null}
          {view === "access" ? (
            <Panel
              title="Your current operator authority"
              description="Read from Tenants for this request. Product sign-in, tenant membership and the separate operator grant must all remain valid."
            >
              <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
                <div>
                  <dt className={consoleFieldLabelClass}>Principal</dt>
                  <dd className={consoleFactMonoClass}>{data.scope.principalId}</dd>
                </div>
                <div>
                  <dt className={consoleFieldLabelClass}>Operator tenant / selected workspace</dt>
                  <dd className={consoleFactMonoClass}>
                    {data.scope.tenantId} / {data.scope.workspaceId}
                  </dd>
                </div>
                <div>
                  <dt className={consoleFieldLabelClass}>Granted role</dt>
                  <dd className={consoleFactValueClass}>{data.authority.role}</dd>
                </div>
                <div>
                  <dt className={consoleFieldLabelClass}>Granted by</dt>
                  <dd className={consoleFactMonoClass}>{data.authority.grantedBy}</dd>
                </div>
                <div>
                  <dt className={consoleFieldLabelClass}>Granted at</dt>
                  <dd className={consoleFactValueClass}>{when(data.authority.grantedAt)}</dd>
                </div>
                <div>
                  <dt className={consoleFieldLabelClass}>Expires</dt>
                  <dd className={consoleFactValueClass}>
                    {data.authority.expiresAt
                      ? when(data.authority.expiresAt)
                      : "No expiry recorded"}
                  </dd>
                </div>
              </dl>
              <p className="mt-4 text-sm leading-6">
                Operator enrollment and revocation require reviewed administration. This page cannot
                grant privileges to its viewer.
              </p>
            </Panel>
          ) : null}
          {(draft || create) && canWrite ? (
            <Panel
              title={
                create
                  ? "Record an incident"
                  : draft?.operation === "rename_tenant"
                    ? "Review tenant name change"
                    : draft?.operation === "review_release"
                      ? "Review this release record"
                      : "Review incident transition"
              }
              description="Confirm the exact record and provide an audit note. Your operator authority is checked again when this is saved."
            >
              <form
                className="max-w-xl space-y-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (create)
                    void submit({
                      operation: "create_incident",
                      tenantId,
                      title,
                      severity,
                      reason,
                      requestKey: createKey.current,
                    });
                  else if (draft) void submit({ ...draft, reason });
                }}
              >
                {draft ? (
                  <p className="break-all text-sm leading-6">
                    Record {draft.targetId}
                    {draft.operation === "transition_incident" ? ` → ${draft.state}` : ""}
                  </p>
                ) : null}
                {draft?.operation === "rename_tenant" ? (
                  <label className="block text-sm leading-6">
                    Display name
                    <ConsoleInput
                      required
                      maxLength={160}
                      value={draft.name}
                      onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                    />
                  </label>
                ) : null}
                {draft?.operation === "review_release" ? (
                  <label className="block text-sm leading-6">
                    Review decision
                    <ConsoleSelect
                      value={draft.verdict}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          verdict: e.target.value as "accepted" | "needs_attention",
                        })
                      }
                    >
                      <option value="accepted">Record reviewed</option>
                      <option value="needs_attention">Needs attention</option>
                    </ConsoleSelect>
                  </label>
                ) : null}
                {create ? (
                  <>
                    <label className="block text-sm leading-6">
                      Affected tenant ID
                      <ConsoleInput
                        required
                        maxLength={240}
                        value={tenantId}
                        onChange={(e) => setTenantId(e.target.value)}
                      />
                    </label>
                    <label className="block text-sm leading-6">
                      Incident title
                      <ConsoleInput
                        required
                        maxLength={200}
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                      />
                    </label>
                    <label className="block text-sm leading-6">
                      Severity
                      <ConsoleSelect
                        value={severity}
                        onChange={(e) => setSeverity(e.target.value as ControlIncident["severity"])}
                      >
                        {["low", "medium", "high", "critical"].map((s) => (
                          <option key={s}>{s}</option>
                        ))}
                      </ConsoleSelect>
                    </label>
                  </>
                ) : null}
                <label className="block text-sm leading-6">
                  Audit note
                  <ConsoleTextarea
                    required
                    maxLength={1000}
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                  />
                </label>
                <p className="text-sm leading-6 text-muted-foreground">
                  Use an operational summary. Keep credentials and customer data out of incident
                  titles and notes.
                </p>
                <div className="flex gap-3">
                  <Button type="submit" disabled={busy || read.isValidating || !reason.trim()}>
                    {busy ? "Saving and verifying…" : "Confirm and save"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    disabled={busy}
                    onClick={() => {
                      setDraft(null);
                      setCreate(false);
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </Panel>
          ) : null}
          <Panel
            title="Immutable change history"
            description="Recorded operator actions, with actor and reason. This list is bounded independently from the records above."
          >
            {!data.events.length ? (
              <p className="text-sm leading-6">No operator changes have been recorded for this view.</p>
            ) : (
              <ol className="space-y-3">
                {data.events.map((e) => (
                  <li className="border-b pb-3 text-sm leading-6" key={e.id}>
                    <strong className={`block ${consoleRecordTitleClass}`}>{e.operation.replaceAll("_", " ")}</strong>
                    <p className="break-all">{e.targetId}</p>
                    <p>{e.reason}</p>
                    <p className="text-sm leading-6 text-muted-foreground">
                      {e.actorId} · {when(e.at)} · {e.id}
                    </p>
                  </li>
                ))}
              </ol>
            )}
          </Panel>
        </>
      ) : null}
    </div>
  );
}
export function ControlConsole({ view }: { view: ControlView }) {
  const scope = useBoardScope();
  return scope ? (
    <ControlSession key={`${scope}:${view}`} scope={scope} view={view} />
  ) : (
    <Banner variant="warning" title="Operator session required">
      Sign in to an authorized operator workspace.
    </Banner>
  );
}
