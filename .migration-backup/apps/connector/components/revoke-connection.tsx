"use client";

import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import type { ConnectorConnection } from "@spineworkspace/connector-contracts";

/**
 * Revocation control.
 *
 * On success it hands the authoritative post-revoke connection back to the
 * card, so the facts shown are the ones the service returned — not a guess
 * about what revocation probably did.
 */
export function RevokeConnection({
  connectionId,
  displayName,
  disabled,
  onRevoked,
}: {
  connectionId: string;
  displayName: string;
  disabled?: boolean;
  onRevoked: (connection: ConnectorConnection, idempotent: boolean) => void;
}) {
  const router = useRouter();
  const reasonId = useId();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    setSubmitting(true);
    setError(null);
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
        setError(body.message ?? body.error ?? `Revocation failed (${res.status}).`);
        return;
      }

      setOpen(false);
      setReason("");
      onRevoked(body.data, body.idempotent === true);
      router.refresh();
    } catch {
      setError("Revocation request could not be sent.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!open) {
    return (
      <div className="flex flex-col gap-1">
        <button
          type="button"
          disabled={disabled || submitting}
          onClick={() => setOpen(true)}
          className="self-start rounded-md border border-destructive/40 bg-destructive/10 px-3 py-1.5 text-xs font-semibold text-destructive transition-colors hover:bg-destructive/20 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Revoke connection
        </button>
        {error ? (
          <p role="alert" className="text-xs text-destructive">
            {error}
          </p>
        ) : null}
      </div>
    );
  }

  return (
    <div className="rounded-md border border-border bg-background p-3">
      <label htmlFor={reasonId} className="block text-xs font-semibold text-foreground">
        Reason for revoking {displayName}
      </label>
      <p className="mt-0.5 text-[11px] leading-4 text-muted-foreground">
        Recorded in the audit trail. This withdraws the authorization, revokes every grant, disables
        every capability route, and revokes every authorized consumer.
      </p>
      <textarea
        id={reasonId}
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        rows={2}
        required
        className="mt-2 w-full rounded-md border border-input bg-card px-2.5 py-1.5 text-xs text-foreground placeholder:text-muted-foreground"
        placeholder="e.g. Customer disconnected the integration"
      />
      <div className="mt-2 flex items-center gap-2">
        <button
          type="button"
          disabled={!reason.trim() || submitting}
          onClick={submit}
          className="rounded-md bg-destructive px-3 py-1.5 text-xs font-semibold text-destructive-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? "Revoking…" : "Confirm revocation"}
        </button>
        <button
          type="button"
          onClick={() => {
            setOpen(false);
            setReason("");
            setError(null);
          }}
          className="rounded-md border border-border px-3 py-1.5 text-xs font-medium text-muted-foreground hover:bg-accent/50"
        >
          Cancel
        </button>
      </div>
      {error ? (
        <p role="alert" className="mt-2 text-xs text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
