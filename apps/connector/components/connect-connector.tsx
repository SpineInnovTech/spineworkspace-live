"use client";

import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import type { ConnectorConnection } from "@spineworkspace/connector-contracts";

type Transport = "mcp" | "host_api" | "native_oauth" | "local" | "a2a";

type Outcome =
  | { kind: "idle" }
  | { kind: "submitting" }
  | { kind: "connected"; connection: ConnectorConnection; idempotent: boolean }
  | { kind: "error"; message: string };

function defaultTransport(authType?: string): Transport {
  if (authType === "oauth") return "native_oauth";
  if (authType === "api_key") return "host_api";
  return "mcp";
}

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
  const [scopes, setScopes] = useState("");
  const [createRoutes, setCreateRoutes] = useState(true);
  const [capabilityId, setCapabilityId] = useState(`${provider}.read`);
  const [operation, setOperation] = useState("list");
  const [authorizeHost, setAuthorizeHost] = useState(true);
  const [outcome, setOutcome] = useState<Outcome>({ kind: "idle" });

  async function submit() {
    setOutcome({ kind: "submitting" });
    const grantedScopes = scopes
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
          requestedScopes: grantedScopes,
          grantedScopes,
          consent: { recordedAt: new Date().toISOString(), source: "connector-marketplace" },
          capabilities: createRoutes
            ? [
                {
                  capabilityId: capabilityId.trim() || `${provider}.read`,
                  operation: operation.trim() || "list",
                  riskClass: "read",
                  requiresApproval: false,
                  enabled: true,
                },
              ]
            : [],
          authorizedConsumers: authorizeHost
            ? [{ kind: "host", ref: "spineworkspace-web", label: "SpineWorkspace Web" }]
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

      setOutcome({
        kind: "connected",
        connection: body.data,
        idempotent: body.idempotent === true,
      });
      setOpen(false);
      router.refresh();
    } catch {
      setOutcome({ kind: "error", message: "Connect request could not be sent." });
    }
  }

  if (outcome.kind === "connected") {
    const { facts } = outcome.connection;
    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-md border border-success/40 bg-success/10 px-3 py-2 text-xs text-success"
      >
        <p className="font-semibold">
          {outcome.idempotent ? "Already connected" : "Connected"} — {outcome.connection.displayName}
        </p>
        <p className="mt-1 leading-5">
          Connected: {facts.connected.state} · Executable: {facts.executable.state} · Ingestible:{" "}
          {facts.ingestible.state} · Persistent: {facts.persistent.state}
        </p>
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

        <label
          htmlFor={`${fieldId}-scopes`}
          className="text-[11px] font-medium text-muted-foreground"
        >
          Granted scopes (comma separated)
        </label>
        <input
          id={`${fieldId}-scopes`}
          value={scopes}
          onChange={(e) => setScopes(e.target.value)}
          placeholder="crm.objects.contacts.read"
          className="rounded-md border border-input bg-background px-2.5 py-1.5 text-xs text-foreground placeholder:text-muted-foreground"
        />

        <label className="flex items-start gap-1.5 text-[11px] text-muted-foreground">
          <input
            type="checkbox"
            checked={createRoutes}
            onChange={(e) => setCreateRoutes(e.target.checked)}
            className="mt-0.5"
          />
          <span>
            Create an enabled capability route. Without one the connection is connected but not
            executable.
          </span>
        </label>

        {createRoutes ? (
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
            {outcome.kind === "submitting" ? "Connecting…" : "Connect"}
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
