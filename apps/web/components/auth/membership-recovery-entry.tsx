"use client";
import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { AuthHeroShell } from "./auth-hero-shell";

type Invitation = {
  tenantId: string;
  tenantName: string | null;
  role: string;
  status: string;
  acceptPath: string | null;
};
const messages: Record<string, string> = {
  authentication_required: "Sign in with the One Auth account named in the approval, then submit it again.",
  verified_email_required: "Verify your email with the identity provider, then sign in again.",
  recovery_approval_invalid: "This is not a complete recovery approval. Paste the whole line the tool printed.",
  recovery_approval_rejected: "The approval's signature does not match the recovery key configured for the platform.",
  recovery_approval_expired: "This approval has expired. Sign a new one.",
  recovery_identity_mismatch: "You are signed in as a different person than the approval names.",
  recovery_operation_conflict: "This operation id was already used for a different approval.",
  recovery_evidence_mismatch: "The approval's legacy-owner evidence does not match the organization.",
  recovery_already_member: "You are already a member of one of these organizations.",
  recovery_tenant_unavailable: "One of the organizations is not active.",
  not_found: "Membership recovery is not enabled on this platform.",
};

/** One-time recovery: submit an offline-signed approval, then accept each invitation separately. */
export function MembershipRecoveryEntry() {
  const [approval, setApproval] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState<string>(),
    [invitations, setInvitations] = useState<Invitation[] | null>(null);
  async function submit() {
    if (busy) return;
    setBusy(true);
    setError(undefined);
    setInvitations(null);
    try {
      const response = await fetch("/api/auth/invitation/recovery", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ approval: approval.trim() }),
      });
      const value: unknown = await response.json();
      if (!response.ok)
        throw new Error(
          value && typeof value === "object" && "error" in value ? String(value.error) : "recovery_unavailable"
        );
      const list =
        value && typeof value === "object" && "invitations" in value && Array.isArray(value.invitations)
          ? (value.invitations as Invitation[])
          : null;
      if (!list) throw new Error("recovery_unavailable");
      setApproval("");
      setInvitations(list);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "recovery_unavailable");
    } finally {
      setBusy(false);
    }
  }
  return (
    <AuthHeroShell variant="login" caption="Recover organization access">
      <section className="space-y-5">
        <h1 className="text-2xl font-semibold">Recover organization access</h1>
        <p>
          Paste the recovery approval signed with the platform&apos;s offline recovery key. You must be signed in
          as the person it names. This only creates invitations; you accept each one on the next page.
        </p>
        <textarea
          aria-label="Signed recovery approval"
          className="min-h-32 w-full rounded-md border p-3 font-mono text-xs"
          value={approval}
          onChange={(event) => setApproval(event.target.value)}
          spellCheck={false}
          autoComplete="off"
        />
        <div className="flex flex-wrap gap-4">
          <Button disabled={busy || !approval.trim()} onClick={() => void submit()}>
            {busy ? "Checking approval…" : "Submit approval"}
          </Button>
          <Link className="self-center underline" href="/login?next=%2Finvitations%2Frecovery">
            Sign in
          </Link>
        </div>
        {error ? (
          <p role="alert">{messages[error] ?? "The recovery outcome could not be confirmed. Check before retrying."}</p>
        ) : null}
        {invitations ? (
          <ul className="space-y-3">
            {invitations.map((invitation) => (
              <li key={invitation.tenantId} className="space-y-2 rounded-lg border p-4">
                <h2 className="text-lg font-semibold">{invitation.tenantName ?? invitation.tenantId}</h2>
                <p>Membership role: {invitation.role}</p>
                {invitation.acceptPath ? (
                  <a className="underline" href={invitation.acceptPath}>
                    Review and accept this invitation
                  </a>
                ) : (
                  <p>Status: {invitation.status}</p>
                )}
              </li>
            ))}
          </ul>
        ) : null}
        <p className="text-sm text-muted-foreground">
          Existing memberships are never changed here. Each invitation becomes active only when you accept it with
          your verified email.
        </p>
      </section>
    </AuthHeroShell>
  );
}
