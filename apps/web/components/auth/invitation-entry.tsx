"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { endSession } from "@/lib/spineworkspace/auth";
import { getNeonAuthClient } from "@/lib/auth/neon-client";
import { Button } from "@/components/ui/button";
import { AuthHeroShell } from "./auth-hero-shell";
type Review = {
  principalId: string;
  challenge: string;
  invitation: {
    reviewHash: string;
    id: string;
    tenantId: string;
    tenantName: string;
    email: string;
    role: string;
    accepted: boolean;
  };
};
const messages: Record<string, string> = {
  authentication_required: "Sign in with the email address that received this invitation.",
  verified_email_required:
    "Verify your email with the identity provider, then sign in again before accepting.",
  invitation_email_mismatch:
    "Your verified email does not match the invitation. Sign in with the invited address.",
  invitation_entry_expired:
    "This invitation review expired. Open the original invitation link again.",
  invitation_expired: "The invitation has expired. Ask an administrator for a new one.",
  invitation_changed: "The invitation details changed. Review them again before accepting.",
  identity_logout_unconfirmed:
    "Sign-out could not be confirmed. Try switching account again before continuing.",
  invitation_review_changed:
    "Your identity or invitation changed. Review it again before accepting.",
  invitation_not_found:
    "This invitation is unavailable or no longer belongs to an active organization.",
};
function parseReview(value: unknown): Review | null {
  if (
    !value ||
    typeof value !== "object" ||
    !("principalId" in value) ||
    typeof value.principalId !== "string" ||
    !("challenge" in value) ||
    typeof value.challenge !== "string" ||
    !("invitation" in value) ||
    !value.invitation ||
    typeof value.invitation !== "object"
  )
    return null;
  const i = value.invitation;
  if (
    !["id", "tenantId", "tenantName", "email", "role", "reviewHash"].every(
      (key) => key in i && typeof (i as Record<string, unknown>)[key] === "string"
    ) ||
    !("accepted" in i) ||
    typeof i.accepted !== "boolean"
  )
    return null;
  return value as Review;
}
export function InvitationEntry() {
  const [review, setReview] = useState<Review | null>(null),
    [error, setError] = useState<string>(),
    [busy, setBusy] = useState(true),
    started = useRef(false),
    inFlight = useRef(false);
  async function read() {
    setBusy(true);
    setReview(null);
    setError(undefined);
    try {
      const response = await fetch("/api/auth/invitation", { cache: "no-store" });
      const value: unknown = await response.json();
      if (!response.ok)
        throw new Error(
          value && typeof value === "object" && "error" in value
            ? String(value.error)
            : "invitation_unavailable"
        );
      const parsed = parseReview(value);
      if (!parsed) throw new Error("invitation_unavailable");
      setReview(parsed);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "invitation_unavailable");
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void (async () => {
      try {
        const url = new URL(window.location.href),
          fragment = new URLSearchParams(url.hash.slice(1));
        const token = fragment.get("invitation") ?? url.searchParams.get("token"),
          next = fragment.get("next") ?? url.searchParams.get("next");
        window.history.replaceState(null, "", "/invitations/accept");
        if (token) {
          const response = await fetch("/api/auth/invitation/prepare", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ token, ...(next ? { next } : {}) }),
          });
          if (!response.ok) throw new Error("invitation_entry_unavailable");
        }
        await read();
      } catch {
        setError("invitation_entry_unavailable");
        setBusy(false);
      }
    })();
  }, []);
  async function accept() {
    if (!review || inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setError(undefined);
    try {
      const response = await fetch("/api/auth/invitation", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          challenge: review.challenge,
          principalId: review.principalId,
          reviewHash: review.invitation.reviewHash,
          confirm: true,
        }),
      });
      const result: unknown = await response.json();
      if (!response.ok)
        throw new Error(
          result && typeof result === "object" && "error" in result
            ? String(result.error)
            : "invitation_unconfirmed"
        );
      if (
        !result ||
        typeof result !== "object" ||
        !("returnTo" in result) ||
        typeof result.returnTo !== "string" ||
        !result.returnTo.startsWith("/") ||
        result.returnTo.startsWith("//") ||
        result.returnTo.includes("\\")
      )
        throw new Error("invitation_unconfirmed");
      window.location.assign(result.returnTo);
    } catch (caught) {
      setReview(null);
      setError(caught instanceof Error ? caught.message : "invitation_unconfirmed");
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }
  async function switchAccount() {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setReview(null);
    setError(undefined);
    try {
      await endSession({
        signOutIdentity: async () => {
          const client = getNeonAuthClient();
          if (!client) throw new Error("identity_unavailable");
          const result = await client.auth.signOut({});
          if (result?.error) throw new Error("identity_logout_unconfirmed");
        },
      });
      window.location.assign("/login?next=%2Finvitations%2Faccept");
    } catch {
      setError("identity_logout_unconfirmed");
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }
  return (
    <AuthHeroShell variant="login" caption="Join your organization">
      <section className="space-y-5">
        <h1 className="text-2xl font-semibold">Review your invitation</h1>
        <p>Sign in with your verified email. Accepting joins only the organization shown here.</p>
        {busy ? <p role="status">Checking invitation…</p> : null}
        {error ? (
          <p role="alert">
            {messages[error] ??
              "The invitation outcome could not be confirmed. Review it again before continuing."}
          </p>
        ) : null}
        {review && !error ? (
          <div className="space-y-3 rounded-lg border p-4">
            <h2 className="text-lg font-semibold">{review.invitation.tenantName}</h2>
            <p>{review.invitation.email}</p>
            <p>Membership role: {review.invitation.role}</p>
            <Button disabled={busy} onClick={() => void accept()}>
              {review.invitation.accepted ? "Continue to workspace" : "Accept invitation"}
            </Button>
          </div>
        ) : null}
        <div className="flex flex-wrap gap-4">
          <Button variant="outline" disabled={busy} onClick={() => void read()}>
            Review again
          </Button>
          <Link className="self-center underline" href="/login?next=%2Finvitations%2Faccept">
            Sign in with the invited email
          </Link>
          <Button variant="outline" disabled={busy} onClick={() => void switchAccount()}>
            Switch account
          </Button>
        </div>
        <p className="text-sm text-muted-foreground">
          No organization is created while reviewing an invitation. A link alone cannot grant
          access.
        </p>
      </section>
    </AuthHeroShell>
  );
}
