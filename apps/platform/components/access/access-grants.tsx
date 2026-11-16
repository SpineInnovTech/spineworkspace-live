"use client";
import { useEffect, useRef, useState } from "react";
import useSWR from "swr";
import { Banner, Button, Panel } from "@spineworkspace/design-system/primitives";
import {
  parseAccessGrantRevokeAck,
  parseAccessGrants,
  type AccessGrantsEvidence,
  type AccessGrantScope,
} from "@spineworkspace/contracts";
import { consoleRecordTitleClass } from "@/components/console/console-fields";
import { BOARD_SCOPE_HEADER } from "@/lib/board-scope";
import { useBoardScope } from "@/lib/board-scope-context";
const base = "/api/v1/access-grants";
function decodeScope(scope: string): AccessGrantScope {
  const decoded: unknown = JSON.parse(decodeURIComponent(scope));
  if (
    !Array.isArray(decoded) ||
    decoded.length !== 3 ||
    !decoded.every((value) => typeof value === "string" && value.length > 0)
  )
    throw new Error("scope_invalid");
  return { tenantId: decoded[0], workspaceId: decoded[1], principalId: decoded[2] };
}
async function read(
  [path, scope]: readonly [string, string],
  signal?: AbortSignal
): Promise<AccessGrantsEvidence> {
  const response = await fetch(path, {
    headers: { [BOARD_SCOPE_HEADER]: scope },
    credentials: "same-origin",
    cache: "no-store",
    signal: signal ?? AbortSignal.timeout(20_000),
  });
  if (!response.ok) throw new Error("consent_unavailable");
  const body: unknown = await response.json();
  if (
    !body ||
    typeof body !== "object" ||
    !("scope" in body) ||
    body.scope !== scope ||
    !("data" in body)
  )
    throw new Error("scope_changed");
  const data = parseAccessGrants(body.data, decodeScope(scope));
  if (!data) throw new Error("consent_evidence_invalid");
  return data;
}
const time = (value: string | null) => (value ? new Date(value).toLocaleString() : "Not recorded");
function GrantsSession({ scope }: { scope: string }) {
  const evidence = useSWR([base, scope] as const, (key) => read(key), {
    keepPreviousData: false,
    shouldRetryOnError: false,
    revalidateOnFocus: true,
  });
  const data = evidence.error ? undefined : evidence.data;
  const [command, setCommand] = useState<{ grantId: string; requestKey: string } | null>(null);
  const [review, setReview] = useState<{ grantId: string; decisionId: string } | null>(null);
  const reviewed = data?.records.find(
    (record) =>
      record.id === review?.grantId &&
      record.currentDecisionId === review.decisionId &&
      record.effective
  );
  const [busy, setBusy] = useState(false),
    [notice, setNotice] = useState<{
      kind: "confirmed" | "unconfirmed" | "review_changed";
      text: string;
    } | null>(null);
  const uncertain = notice?.kind === "unconfirmed";
  const active = useRef<AbortController | null>(null);
  useEffect(() => () => active.current?.abort(), []);
  async function revoke(next: { grantId: string; requestKey: string }, initialReview = false) {
    if (active.current) return;
    const controller = new AbortController();
    active.current = controller;
    setCommand(next);
    setBusy(true);
    setNotice(null);
    setReview(null);
    const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(20_000)]);
    let submitted = false;
    try {
      if (initialReview) {
        const current = await read([`${base}/${encodeURIComponent(next.grantId)}`, scope], signal);
        if (
          current.records.length !== 1 ||
          current.records[0].id !== next.grantId ||
          current.records[0].currentDecisionId !== next.grantId ||
          !current.records[0].effective
        )
          throw new Error("review_changed");
      }
      submitted = true;
      const response = await fetch(`${base}/${encodeURIComponent(next.grantId)}/revoke`, {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
        signal,
        headers: { "content-type": "application/json", [BOARD_SCOPE_HEADER]: scope },
        body: JSON.stringify({ requestKey: next.requestKey }),
      });
      if (!response.ok) throw new Error("revoke_unconfirmed");
      const value: unknown = await response.json();
      if (
        !value ||
        typeof value !== "object" ||
        !("scope" in value) ||
        value.scope !== scope ||
        !("acknowledgement" in value)
      )
        throw new Error("scope_changed");
      const ack = parseAccessGrantRevokeAck(
        value.acknowledgement,
        decodeScope(scope),
        next.grantId
      );
      if (!ack) throw new Error("revoke_unconfirmed");
      const checked = await read([`${base}/${encodeURIComponent(next.grantId)}`, scope], signal),
        record = checked.records[0];
      if (
        checked.records.length !== 1 ||
        record.id !== next.grantId ||
        !record.revokedAt ||
        record.effective ||
        record.currentClientEffective ||
        record.currentDecisionId !== ack.revocationId
      )
        throw new Error("revoke_unconfirmed");
      const refreshed = await read([base, scope], signal),
        current = refreshed.records.find((row) => row.clientId === record.clientId);
      if (!current || current.id !== ack.revocationId || current.effective)
        throw new Error("grant_changed");
      if (controller.signal.aborted) return;
      await evidence.mutate(refreshed, false);
      setNotice({
        kind: "confirmed",
        text: "Continuity access revoked. A separate read confirmed the recorded decision.",
      });
      setCommand(null);
    } catch {
      if (!controller.signal.aborted) {
        await evidence.mutate(undefined, false);
        if (!submitted) setCommand(null);
        setNotice({
          kind: submitted ? "unconfirmed" : "review_changed",
          text: submitted
            ? "Revocation could not be confirmed. The request may have completed. Retry confirmation safely or refresh before continuing."
            : "Consent changed or could not be read. No revocation was sent. Refresh and review current access.",
        });
      }
    } finally {
      if (!controller.signal.aborted) setBusy(false);
      active.current = null;
    }
  }
  return (
    <Panel
      title="Host continuity consent"
      description="Your decisions apply across this organization. These controls do not revoke MCP OAuth tokens or provider connections."
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm leading-6 text-muted-foreground">
            Organization-wide · current decision for each host · up to 100 records
          </p>
          <Button
            variant="outline"
            disabled={busy || evidence.isValidating}
            onClick={() => {
              setNotice(null);
              void evidence.mutate().catch(() => undefined);
            }}
          >
            Refresh consent
          </Button>
        </div>
        {evidence.isLoading ? <p role="status" className="text-sm leading-6 text-muted-foreground">Reading your consent records…</p> : null}
        {evidence.error ? (
          <Banner variant="warning" title="Consent records unavailable">
            Your current access could not be confirmed. Previous records are hidden.
          </Banner>
        ) : null}
        {notice && (!evidence.error || notice.kind !== "confirmed") ? (
          <Banner
            variant={notice.kind === "confirmed" ? "success" : "warning"}
            title={
              notice.kind === "unconfirmed"
                ? "Revocation unconfirmed"
                : notice.kind === "review_changed"
                  ? "Consent review changed"
                  : "Revocation confirmed"
            }
          >
            <p role="status">{notice.text}</p>
          </Banner>
        ) : null}
        {uncertain && command ? (
          <Button variant="outline" disabled={busy} onClick={() => void revoke(command)}>
            {busy ? "Checking revocation…" : "Retry revocation confirmation"}
          </Button>
        ) : null}
        {review ? (
          <section
            role="dialog"
            aria-labelledby="consent-revoke-title"
            className="space-y-3 rounded-lg border border-border bg-card p-4 shadow-sm"
          >
            <h3 id="consent-revoke-title" className={consoleRecordTitleClass}>
              Review continuity revocation
            </h3>
            {reviewed ? (
              <>
                <p>
                  Revoke {reviewed.host ?? reviewed.clientId}&apos;s continuity access across this
                  organization?
                </p>
                <p className="text-sm leading-6">
                  Scopes: {reviewed.scopes.join(", ") || "None recorded"}. Provider connections and
                  MCP OAuth tokens remain managed separately.
                </p>
              </>
            ) : (
              <p>
                This consent decision changed or is unavailable. Refresh and review current access.
              </p>
            )}
            <div className="flex flex-wrap gap-3">
              <Button variant="outline" onClick={() => setReview(null)}>
                Cancel
              </Button>
              <Button
                disabled={!reviewed || busy || evidence.isValidating}
                onClick={() => {
                  if (reviewed)
                    void revoke({ grantId: reviewed.id, requestKey: crypto.randomUUID() }, true);
                }}
              >
                Confirm continuity revocation
              </Button>
            </div>
          </section>
        ) : null}
        {data ? (
          <>
            <p className="text-sm leading-6 text-muted-foreground">
              Tenants consent ledger · checked {time(data.observedAt)}
              {data.truncated ? " · more records exist outside this window" : ""}
            </p>
            {data.records.length ? (
              <ul className="space-y-3">
                {data.records.map((record) => (
                  <li key={record.id} className="rounded-lg border border-border bg-card p-4 shadow-sm">
                    <h3 className={consoleRecordTitleClass}>{record.host ?? record.clientId}</h3>
                    <p className="text-sm leading-6">
                      {record.effective
                        ? "Active continuity access"
                        : record.decision === "granted"
                          ? "Inactive or expired continuity access"
                          : `${record.decision} continuity access`}
                    </p>
                    <p className="mt-1 break-all text-sm leading-6">
                      Scopes: {record.scopes.join(", ") || "None recorded"}
                    </p>
                    <p className="text-sm leading-6 text-muted-foreground">
                      Recorded {time(record.createdAt)} · expires {time(record.expiresAt)}
                      {record.revokedAt ? ` · revoked ${time(record.revokedAt)}` : ""}
                    </p>
                    {record.effective ? (
                      <Button
                        className="mt-3"
                        variant="outline"
                        disabled={busy || evidence.isValidating || Boolean(review)}
                        onClick={() => {
                          setNotice(null);
                          setReview({ grantId: record.id, decisionId: record.currentDecisionId });
                        }}
                      >
                        {busy && command?.grantId === record.id
                          ? "Revoking and checking…"
                          : `Revoke continuity access for ${record.host ?? record.clientId}`}
                      </Button>
                    ) : null}
                  </li>
                ))}
              </ul>
            ) : (
              <p>
                No continuity consent decisions are recorded for your identity in this organization.
              </p>
            )}
          </>
        ) : null}
      </div>
    </Panel>
  );
}
export function AccessGrants() {
  const scope = useBoardScope();
  return scope ? (
    <GrantsSession key={scope} scope={scope} />
  ) : (
    <Banner variant="warning" title="Workspace required">
      Select your workspace to manage your continuity consent.
    </Banner>
  );
}
