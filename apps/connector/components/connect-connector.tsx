"use client";

import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import type { ConnectorConnection } from "@spineworkspace/connector-contracts";

type Transport = "mcp" | "host_api" | "native_oauth" | "local" | "a2a";
type Custody = "host" | "integration-manager" | "customer-owned" | "unspecified";

type Outcome =
  | { kind: "idle" }
  | { kind: "submitting" }
  | { kind: "recorded"; connection: ConnectorConnection; idempotent: boolean; warning?: string }
  | { kind: "error"; message: string };

function defaultTransport(authType?: string): Transport {
  if (authType === "oauth") return "native_oauth";
  if (authType === "api_key") return "host_api";
  return "mcp";
}

/**
 * Connect form.
 *
 * A browser can request a connection reference and authorize a consumer. It
 * cannot assert granted scopes, enable a capability route, or claim a
 * credential — those belong to the owning authority, the Capability Fabric and
 * the credential custodian respectively. The form is shaped to make that
 * visible rather than to hide it behind a single "Connected" toast.
 */
export function ConnectConnector({
  provider,
  providerName,
  authType,
  workspaceId,
  alreadyConnected,
}: {
  provider: string;
  providerName: string;
  authType?: string;
  workspaceId: string;
  alreadyConnected: boolean;
}) {
  const router = useRouter();
  const fieldId = useId();
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<"managed" | "own">("managed");
  const [displayName, setDisplayName] = useState(providerName);
  const [transport, setTransport] = useState<Transport>(defaultTransport(authType));
  const [custody, setCustody] = useState<Custody>("integration-manager");
  const [scopes, setScopes] = useState("");
  const [declareRoute, setDeclareRoute] = useState(true);
  const [capabilityId, setCapabilityId] = useState(`${provider}.read`);
  const [operation, setOperation] = useState("list");
  const [authorizeHost, setAuthorizeHost] = useState(true);
  const [outcome, setOutcome] = useState<Outcome>({ kind: "idle" });

  async function submit() {
    setOutcome({ kind: "submitting" });
    const requestedScopes = scopes
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    try {
      const res = await fetch("/api/connections", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          provider,
          kind,
          displayName: displayName.trim() || providerName,
          workspaceId,
          transport,
          custody,
          requestedScopes,
          consent: { recordedAt: new Date().toISOString(), source: "connector-marketplace" },
          declaredCapabilities: declareRoute
            ? [
                {
                  capabilityId: capabilityId.trim() || `${provider}.read`,
                  operation: operation.trim() || "list",
                  riskClass: "read",
                  requiresApproval: true,
                },
              ]
            : [],
        }),
      });

      const body = (await res.json()) as {
        data?: ConnectorConnection;
        idempotent?: boolean;
        message?: string;
        error?: string;
      };

      if (!res.ok || !body.data) {
        setOutcome({
          kind: "error",
          message: body.message ?? body.error ?? `Connect failed (${res.status}).`,
        });
        return;
      }

      const connection = body.data;
      let warning: string | undefined;

      if (authorizeHost) {
        const consumerRes = await fetch(
          `/api/connections/${encodeURIComponent(connection.connectionId)}/consumers`,
          {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({
              kind: "host",
              ref: "spineworkspace-web",
              label: "SpineWorkspace Web",
            }),
          }
        );
        if (!consumerRes.ok) {
          warning =
            "The reference was recorded, but authorizing SpineWorkspace Web as a consumer failed.";
        }
      }

      setOutcome({
        kind: "recorded",
        connection,
        idempotent: body.idempotent === true,
        warning,
      });
      setOpen(false);
      router.refresh();
    } catch {
      setOutcome({ kind: "error", message: "Connect request could not be sent." });
    }
  }

  if (outcome.kind === "recorded") {
    const { facts } = outcome.connection;
    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-md border border-warning/40 bg-warning/10 px-3 py-2 text-xs text-warning"
      >
        <p className="font-semibold">
          {outcome.idempotent ? "Reference already recorded" : "Reference recorded"} —{" "}
          {outcome.connection.displayName}
        </p>
        <p className="mt-1 leading-5">
          Pending authority confirmation. Connected: {facts.connected.state} · Executable:{" "}
          {facts.executable.state} · Ingestible: {facts.ingestible.state} · Persistent:{" "}
          {facts.persistent.state}
        </p>
        {outcome.warning ? <p className="mt-1 leading-5">{outcome.warning}</p> : null}
      </div>
    );
  }

  if (!open) {
    return (
      <div className="flex flex-col items-end gap-1">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90"
        >
          {alreadyConnected ? "Connect again" : "Connect"}
        </button>
        {outcome.kind === "error" ? (
          <p role="alert" className="max-w-[16rem] text-right text-[11px] text-destructive">
            {outcome.message}
          </p>
        ) : null}
      </div>
    );
  }

  return (
    <div className="mt-3 w-full rounded-md border border-border bg-card p-3 text-left">
      <fieldset className="flex flex-col gap-2">
        <legend className="text-xs font-semibold text-foreground">Connect {providerName}</legend>
        <p className="text-[11px] leading-4 text-muted-foreground">
          This records a reference. It does not grant access: the owning authority must confirm the
          authorization, and the Capability Fabric must resolve a route before anything can execute.
        </p>

        <div className="flex flex-wrap gap-3 text-xs">
          <label className="flex items-center gap-1.5">
            <input
              type="radio"
              name={`${fieldId}-kind`}
              checked={kind === "managed"}
              onChange={() => setKind("managed")}
            />
            Managed connector
          </label>
          <label className="flex items-center gap-1.5">
            <input
              type="radio"
              name={`${fieldId}-kind`}
              checked={kind === "own"}
              onChange={() => setKind("own")}
            />
            Our own connector
          </label>
        </div>

        <label htmlFor={`${fieldId}-name`} className="text-[11px] font-medium text-muted-foreground">
          Display name
        </label>
        <input
          id={`${fieldId}-name`}
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          className="rounded-md border border-input bg-background px-2.5 py-1.5 text-xs text-foreground"
        />

        <div className="grid grid-cols-2 gap-2">
          <div className="flex flex-col gap-1">
            <label
              htmlFor={`${fieldId}-transport`}
              className="text-[11px] font-medium text-muted-foreground"
            >
              Transport
            </label>
            <select
              id={`${fieldId}-transport`}
              value={transport}
              onChange={(e) => setTransport(e.target.value as Transport)}
              className="rounded-md border border-input bg-background px-2.5 py-1.5 text-xs text-foreground"
            >
              <option value="native_oauth">native_oauth</option>
              <option value="mcp">mcp</option>
              <option value="host_api">host_api</option>
              <option value="local">local</option>
              <option value="a2a">a2a</option>
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label
              htmlFor={`${fieldId}-custody`}
              className="text-[11px] font-medium text-muted-foreground"
            >
              Credential custody
            </label>
            <select
              id={`${fieldId}-custody`}
              value={custody}
              onChange={(e) => setCustody(e.target.value as Custody)}
              className="rounded-md border border-input bg-background px-2.5 py-1.5 text-xs text-foreground"
            >
              <option value="integration-manager">integration-manager</option>
              <option value="host">host</option>
              <option value="customer-owned">customer-owned</option>
              <option value="unspecified">unspecified</option>
            </select>
          </div>
        </div>
        <p className="text-[11px] leading-4 text-muted-foreground">
          Custody is descriptive. No token, secret, or reusable handle is stored here.
        </p>

        <label
          htmlFor={`${fieldId}-scopes`}
          className="text-[11px] font-medium text-muted-foreground"
        >
          Requested scopes (comma separated)
        </label>
        <input
          id={`${fieldId}-scopes`}
          value={scopes}
          onChange={(e) => setScopes(e.target.value)}
          placeholder="crm.objects.contacts.read"
          className="rounded-md border border-input bg-background px-2.5 py-1.5 text-xs text-foreground placeholder:text-muted-foreground"
        />
        <p className="text-[11px] leading-4 text-muted-foreground">
          Requested, not granted. The authority may grant fewer, and cannot grant more.
        </p>

        <label className="flex items-start gap-1.5 text-[11px] text-muted-foreground">
          <input
            type="checkbox"
            checked={declareRoute}
            onChange={(e) => setDeclareRoute(e.target.checked)}
            className="mt-0.5"
          />
          <span>
            Declare a capability. It is recorded as a disabled hint — only the Capability Fabric can
            enable a route.
          </span>
        </label>

        {declareRoute ? (
          <div className="grid grid-cols-2 gap-2">
            <input
              aria-label="Capability id"
              value={capabilityId}
              onChange={(e) => setCapabilityId(e.target.value)}
              className="rounded-md border border-input bg-background px-2.5 py-1.5 text-xs text-foreground"
            />
            <input
              aria-label="Operation"
              value={operation}
              onChange={(e) => setOperation(e.target.value)}
              className="rounded-md border border-input bg-background px-2.5 py-1.5 text-xs text-foreground"
            />
          </div>
        ) : null}

        <label className="flex items-start gap-1.5 text-[11px] text-muted-foreground">
          <input
            type="checkbox"
            checked={authorizeHost}
            onChange={(e) => setAuthorizeHost(e.target.checked)}
            className="mt-0.5"
          />
          <span>Authorize SpineWorkspace Web as a consumer of this connection.</span>
        </label>

        <div className="mt-1 flex items-center gap-2">
          <button
            type="button"
            disabled={outcome.kind === "submitting"}
            onClick={submit}
            className="rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {outcome.kind === "submitting" ? "Recording…" : "Record reference"}
          </button>
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              setOutcome({ kind: "idle" });
            }}
            className="rounded-md border border-border px-3 py-1.5 text-xs font-medium text-muted-foreground hover:bg-accent/50"
          >
            Cancel
          </button>
        </div>

        {outcome.kind === "error" ? (
          <p role="alert" className="text-[11px] text-destructive">
            {outcome.message}
          </p>
        ) : null}
      </fieldset>
    </div>
  );
}
