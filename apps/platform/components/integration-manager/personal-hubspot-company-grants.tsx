"use client";

import { useState, type FormEvent } from "react";
import useSWR from "swr";
import { Button, Panel } from "@spineworkspace/design-system";

const grantsUrl = "/api/v1/integration-manager/hubspot-company-grants";

interface Grant {
  grantId: string;
  companyId: string;
  portalId: string;
  allowUpdate: boolean;
}

async function readGrants(): Promise<{ grants: Grant[] }> {
  const response = await fetch(grantsUrl, { cache: "no-store" });
  if (!response.ok) throw new Error("Company grants could not be loaded.");
  return response.json();
}

export function PersonalHubSpotCompanyGrants({ scope, authorized }: { scope: string; authorized: boolean }) {
  const grants = useSWR(["personal-hubspot-company-grants", scope], readGrants, { shouldRetryOnError: false });
  const [companyId, setCompanyId] = useState("");
  const [allowUpdate, setAllowUpdate] = useState(false);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; error?: boolean } | null>(null);

  async function submit(path: string, body: Record<string, unknown>, success: string) {
    if (busy) return;
    setBusy(true);
    setFeedback(null);
    try {
      const response = await fetch(grantsUrl + path, {
        method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body),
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
      setFeedback({ text: success });
      await grants.mutate();
    } catch {
      setFeedback({ error: true, text: "The HubSpot company service could not be reached." });
    } finally {
      setBusy(false);
    }
  }

  function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submit("", { companyId: companyId.trim(), allowUpdate }, "Company grant saved.");
  }

  return (
    <Panel title="HubSpot company grants" description="Choose which company to import into this workspace. Description updates require separate approval.">
      {authorized ? (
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
          <Button type="submit" disabled={busy || !/^[1-9][0-9]{0,19}$/.test(companyId.trim())}>Grant company access</Button>
        </form>
      ) : <p className="text-sm text-muted-foreground">Authorize HubSpot to add a company grant.</p>}
      {grants.isLoading ? <p role="status" className="mt-2 text-sm">Loading company grants…</p> : null}
      {grants.error ? <p role="alert" className="mt-2 text-sm">{grants.error.message}</p> : null}
      {grants.data?.grants.length === 0 ? <p className="mt-2 text-sm text-muted-foreground">You have no company grants.</p> : null}
      {grants.data?.grants.length ? (
        <ul className="mt-3 space-y-2">
          {grants.data.grants.map((grant) => (
            <li key={grant.grantId} className="flex flex-wrap items-center gap-3 text-sm">
              <span>Company {grant.companyId} in account {grant.portalId}</span>
              <span className="text-muted-foreground">{grant.allowUpdate ? "Import and approved description updates" : "Import only"}</span>
              <Button size="sm" variant="outline" disabled={!authorized || busy}
                onClick={() => void submit(`/${grant.grantId}/intake`, {}, "Company import queued.")}>Import company</Button>
              <Button size="sm" variant="outline" disabled={busy}
                onClick={() => void submit(`/${grant.grantId}/revoke`, {}, "Company grant revoked.")}>Revoke grant</Button>
            </li>
          ))}
        </ul>
      ) : null}
      {feedback ? <p role={feedback.error ? "alert" : "status"} className="mt-2 text-sm">{feedback.text}</p> : null}
    </Panel>
  );
}
