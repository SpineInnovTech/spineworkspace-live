"use client";

import { useRef, useState, type FormEvent } from "react";
import { submitInquiry } from "@/lib/inquiry-submit";
import { SITE_LINKS } from "@/lib/site-links";

/** Reuses the real contact service; success requires its accepted response. */
export function SolutionInterestForm({ solution, active = false }: { solution: string; active?: boolean }) {
  const busy = useRef(false);
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current) return;
    busy.current = true;
    setStatus("sending");
    const data = new FormData(event.currentTarget);
    try {
      const result = await submitInquiry({
        variant: "contact", name: String(data.get("name") || ""), email: String(data.get("email") || ""),
        organization: "", selection: `${active ? "Design partner" : "Waitlist"}: ${solution}`,
        message: `${active ? "I would like to apply as a design partner" : "Please notify me when this solution is available"} for ${solution}.`,
        honeypot: String(data.get("company_website") || ""),
      });
      setStatus(result.ok ? "success" : result.kind === "honeypot" ? "idle" : "error");
    } catch { setStatus("error"); }
    finally { busy.current = false; }
  }
  const field = "mt-2 min-h-11 w-full rounded-lg border border-[var(--iw-border-accent)] bg-white px-3 py-2 text-[var(--iw-text-primary)] focus-visible:outline-2 focus-visible:outline-blue-600";
  return <form aria-label={`${solution} ${active ? "design partner application" : "waitlist"}`} onSubmit={submit} className="mx-auto grid max-w-lg gap-5 text-left">
    <div hidden aria-hidden="true"><label>Company website<input name="company_website" tabIndex={-1} autoComplete="off" /></label></div>
    <label className="text-sm font-medium text-[var(--iw-text-primary)]">Name<input className={field} name="name" autoComplete="name" required disabled={status === "sending" || status === "success"} /></label>
    <label className="text-sm font-medium text-[var(--iw-text-primary)]">Email<input className={field} name="email" type="email" autoComplete="email" required disabled={status === "sending" || status === "success"} /></label>
    <button type="submit" disabled={status === "sending" || status === "success"} className="min-h-11 rounded-lg bg-[var(--iw-primary)] px-5 py-3 text-sm font-semibold text-white disabled:opacity-60">
      {status === "sending" ? "Sending…" : active ? "Apply as a design partner" : "Join the waitlist"}
    </button>
    {status === "success" && <p role="status" className="text-sm text-[var(--iw-text-primary)]">{active ? "Application received. We’ll follow up by email." : "You’re on the list. We’ll email you when there’s an update."}</p>}
    {status === "error" && <p role="alert" className="text-sm text-[#9F1239]">We couldn’t save your request. Please try again or <a className="underline" href={`${SITE_LINKS.corporate}/contact`}>contact Spine InnovTech</a>.</p>}
    <p className="text-xs text-[var(--iw-text-muted)]">{active ? "We’ll discuss your account workflow, available connections and evaluation scope." : "This solution is not available yet. Joining the list does not create a workspace."}</p>
  </form>;
}
