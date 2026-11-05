"use client";

import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import type { ConnectorConnection } from "@spineworkspace/connector-contracts";

type Outcome =
  | { kind: "idle" }
  | { kind: "submitting" }
  | { kind: "revoked"; connection: ConnectorConnection; idempotent: boolean }
  | { kind: "error"; message: string };

export function RevokeConnection({
  connectionId,
  displayName,
  disabled,
}: {
  connectionId: string;
  displayName: string;
  disabled?: boolean;
}) {
  const router = useRouter();
  const reasonId = useId();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [outcome, setOutcome] = useState<Outcome>({ kind: "idle" });

  async function submit() {
    setOutcome({ kind: "submitting" });
    try {
      const res = await fetch(`/api/connections/${encodeURIComponent(connectionId)}/revoke`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ reason }),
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
          message: body.message ?? body.error ?? `Revocation failed (${res.status}).`,
        });
        return;
      }

      setOutcome({
        kind: "revoked",
        connection: body.data,
        idempotent: body.idempotent === true,
      });
      setOpen(false);
      setReason("");
      router.refresh();
    } catch {
      setOutcome({ kind: "error", message: "Revocation request could not be sent." });
    }
  }

  if (outcome.kind === "revoked") {
    const { facts } = outcome.connection;
    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive"
      >
        <p className="font-semibold">
          {outcome.idempotent ? "Already revoked" : "Revoked"} — {displayName}
        </p>
        <p className="mt-1 leading-5">
          Connected: {facts.connected.state}. Executable: {facts.executable.state}. Grants and
          capability routes were withdrawn and a projection invalidation was queued.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {!open ? (
        <button
          type="button"
          disabled={disabled || outcome.kind === "submitting"}
          onClick={() => setOpen(true)}
          className="self-start rounded-md border border-destructive/40 bg-destructive/10 px-3 py-1.5 text-xs font-semibold text-destructive transition-colors hover:bg-destructive/20 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Revoke connection
        </button>
      ) : (
        <div className="rounded-md border border-border bg-card p-3">
          <label htmlFor={reasonId} className="block text-xs font-semibold text-foreground">
            Reason for revoking {displayName}
          </label>
          <p className="mt-0.5 text-[11px] leading-4 text-muted-foreground">
            Recorded in the audit trail. This withdraws the authorization, revokes every grant,
            disables every capability route, and revokes every authorized consumer.
          </p>
          <textarea
            id={reasonId}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={2}
            required
            className="mt-2 w-full rounded-md border border-input bg-background px-2.5 py-1.5 text-xs text-foreground placeholder:text-muted-foreground"
            placeholder="e.g. Customer disconnected the integration"
          />
          <div className="mt-2 flex items-center gap-2">
            <button
              type="button"
              disabled={!reason.trim() || outcome.kind === "submitting"}
              onClick={submit}
              className="rounded-md bg-destructive px-3 py-1.5 text-xs font-semibold text-destructive-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {outcome.kind === "submitting" ? "Revoking…" : "Confirm revocation"}
            </button>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setReason("");
                setOutcome({ kind: "idle" });
              }}
              className="rounded-md border border-border px-3 py-1.5 text-xs font-medium text-muted-foreground hover:bg-accent/50"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {outcome.kind === "error" ? (
        <p role="alert" className="text-xs text-destructive">
          {outcome.message}
        </p>
      ) : null}
    </div>
  );
}
