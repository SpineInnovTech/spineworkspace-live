"use client";

import { useRef, useState, type FormEvent } from "react";
import useSWR from "swr";
import { Button, Panel } from "@spineworkspace/design-system";

import { PersonalHubSpotCompanyWork } from "./personal-hubspot-company-work";
import { BOARD_SCOPE_HEADER } from "@/lib/board-scope";

const grantsUrl = "/api/v1/integration-manager/hubspot-company-grants";

interface Grant {
  grantId: string;
  companyId: string;
  portalId: string;
  allowUpdate: boolean;
}

async function readGrants(scope: string): Promise<{ grants: Grant[] }> {
  const response = await fetch(grantsUrl, { cache: "no-store", headers: { [BOARD_SCOPE_HEADER]: scope } });
  if (!response.ok) throw new Error("Company grants could not be loaded.");
  return response.json();
}

export function PersonalHubSpotCompanyGrants({ scope, authorized }: { scope: string; authorized: boolean }) {
  const grants = useSWR(["personal-hubspot-company-grants", scope], () => readGrants(scope), { shouldRetryOnError: false });
  const [companyId, setCompanyId] = useState("");
  const [allowUpdate, setAllowUpdate] = useState(false);
  const [busy, setBusy] = useState(false);
  const [revokingId, setRevokingId] = useState<string | null>(null);
  const inFlight = useRef(false);
  const [feedback, setFeedback] = useState<{ text: string; error?: boolean } | null>(null);

  async function submit(path: string, body: Record<string, unknown>, success: string) {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setFeedback(null);
    try {
      const response = await fetch(grantsUrl + path, {
        method: "POST", cache: "no-store", headers: { "content-type": "application/json", [BOARD_SCOPE_HEADER]: scope }, body: JSON.stringify(body),
      });
      if (!response.ok) {
        const failure = await response.json().catch(() => null) as { error?: string } | null;
        setFeedback({
          error: true,
          text: failure?.error === "revoke_existing_company_grant_first"
            ? "Revoke the existing grant before changing its permissions."
            : "The request could not be completed. Check the connection and company grant, then try again.",
        });
        return;
      }
      if (!path) { setCompanyId(""); setAllowUpdate(false); }
      setRevokingId(null);
      setFeedback({ text: success });
      try {
        await grants.mutate();
      } catch {
        setFeedback({ text: `${success} The refreshed grant list is unavailable.` });
      }
    } catch {
      setFeedback({ error: true, text: "The HubSpot company service could not be reached." });
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }

  function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submit("", { companyId: companyId.trim(), allowUpdate }, "Company grant saved.");
  }

  return (
    <Panel
      title="HubSpot company grants"
      description="Choose a company to import into this workspace. Description updates require separate approval."
      actions={
        <Button size="sm" variant="outline" disabled={busy || grants.isValidating}
          onClick={() => void grants.mutate().catch(() => undefined)}>Refresh grants</Button>
      }
    >
      {authorized && !grants.error ? (
        <form onSubmit={create} className="flex flex-wrap items-end gap-3">
          <label htmlFor="hubspot-company-id" className="flex flex-col gap-1 text-sm">
            HubSpot company ID
            <input id="hubspot-company-id" required pattern="[1-9][0-9]{0,19}" inputMode="numeric"
              value={companyId} onChange={(event) => setCompanyId(event.target.value)}
              className="h-9 rounded-md border border-border bg-background px-2" />
          </label>
          <label className="flex min-h-9 items-center gap-2 text-sm">
            <input type="checkbox" checked={allowUpdate} onChange={(event) => setAllowUpdate(event.target.checked)} />
            Allow approved description updates
          </label>
          <Button type="submit" disabled={busy || grants.isLoading || !/^[1-9][0-9]{0,19}$/.test(companyId.trim())}>Grant company access</Button>
        </form>
      ) : null}
      {!authorized ? <p className="text-sm text-muted-foreground">Authorize HubSpot to add a company grant.</p> : null}
      {grants.isLoading ? <p role="status" className="mt-2 text-sm">Loading company grants…</p> : null}
      {grants.error ? <p role="alert" className="mt-2 text-sm">{grants.error.message}</p> : null}
      {!grants.error && grants.data?.grants.length === 0 ? <p className="mt-2 text-sm text-muted-foreground">You have no company grants.</p> : null}
      {!grants.error && grants.data?.grants.length ? (
        <ul className="mt-3 space-y-3">
          {grants.data.grants.map((grant) => {
            const suffix = `/${encodeURIComponent(grant.grantId)}`;
            return (
              <li key={grant.grantId} className="rounded-md border border-border p-3 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-medium">Company {grant.companyId}</p>
                    <p className="text-muted-foreground">HubSpot account {grant.portalId} · {grant.allowUpdate ? "Import and approved description updates" : "Import only"}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" variant="outline" disabled={!authorized || busy}
                      onClick={() => void submit(`${suffix}/intake`, {}, "Company import queued. Workspace persistence is still pending.")}>Import company</Button>
                    <Button size="sm" variant="outline" disabled={busy} aria-expanded={revokingId === grant.grantId}
                      onClick={() => setRevokingId(grant.grantId)}>Review revocation</Button>
                  </div>
                </div>
                {revokingId === grant.grantId ? (
                  <div className="mt-3 space-y-2 rounded-md border border-border p-3">
                    <p>Revoke this company grant to stop future imports and description updates through it. Previously imported workspace context remains.</p>
                    <div className="flex flex-wrap gap-2">
                      <Button size="sm" variant="destructive" disabled={busy}
                        onClick={() => void submit(`${suffix}/revoke`, {}, "Company grant revoked.")}>Revoke company grant</Button>
                      <Button size="sm" variant="outline" disabled={busy} onClick={() => setRevokingId(null)}>Cancel</Button>
                    </div>
                  </div>
                ) : null}
                {authorized && grant.allowUpdate && revokingId !== grant.grantId ? (
                  <PersonalHubSpotCompanyWork path={grantsUrl + suffix} scope={scope} grantId={grant.grantId}
                    companyId={grant.companyId} portalId={grant.portalId} />
                ) : null}
              </li>
            );
          })}
        </ul>
      ) : null}
      {feedback ? <p role={feedback.error ? "alert" : "status"} className="mt-2 text-sm">{feedback.text}</p> : null}
    </Panel>
  );
}
