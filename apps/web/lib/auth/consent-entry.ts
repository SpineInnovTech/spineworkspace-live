import { platformHandoffPath, platformResumePath } from "./platform-handoff";
/** A consent entry reviews existing grants. Query parameters never authorize a client or scope. */
export function consentReviewHandoff(requested?: string | null) {
  const handoff = platformHandoffPath(requested);
  const resume = handoff
    ? platformResumePath(new URL(handoff, "https://entry.invalid").searchParams.get("path"))
    : null;
  const account = resume
    ? `/account?${new URLSearchParams({ returnTo: resume })}#host-consent`
    : "/account#host-consent";
  return `/auth/platform?${new URLSearchParams({ target: "resume", path: account })}`;
}
