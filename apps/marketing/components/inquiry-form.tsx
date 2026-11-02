"use client";

import { LAUNCH_SOLUTIONS } from "@/lib/launch-solutions";

import { useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight } from "lucide-react";

import { FORM_COPY, presentResult, submitInquiry, type InquiryInput } from "@/lib/inquiry-submit";
import { SITE_LINKS } from "@/lib/site-links";

/**
 * Shared inquiry form for /get-started (evaluation) and /contact (contact).
 *
 * Section 26.G — query preselection: an incoming ?workflow= / ?topic= value
 * preselects the matching option, but the control stays fully editable. An
 * unsupported value falls back to the ordinary form with nothing preselected
 * and does not change scope.
 *
 * Submission (sections 23-25, 26.G / 26.K): the form posts to the same public
 * contact endpoint the corporate site uses (gateway /api/v1/public/contact ->
 * admin contactSubmissionHandler -> contact_submissions + Zendesk). The URL is
 * a build-time PUBLIC value, NEXT_PUBLIC_CONTACT_FORM_ACTION.
 *
 * The form NEVER fakes success: /thank-you is reached only after a real 2xx the
 * handler marks accepted. Presentation (see presentResult in lib/inquiry-submit):
 *   - a REAL 4xx/5xx (or client validation) shows the master's §25 error copy,
 *     input kept, because retrying is meaningful;
 *   - a network / CORS failure (fetch rejects, no response) OR an unconfigured
 *     endpoint shows the honest fallback — today's "not active yet" notice plus
 *     the company-contact pointer — input kept. To a browser a CORS block is
 *     indistinguishable from "no endpoint", and this means the deploy order
 *     cannot break the form: before the gateway CORS change lands, a visitor
 *     sees the honest pointer, never a fake success or a dead "try again".
 */

const WORKFLOW_OPTIONS = [
  ...LAUNCH_SOLUTIONS.map((solution) => solution.navLabel),
  "Another workflow",
];

const TOPIC_OPTIONS = [
  "Product evaluation",
  "Product walkthrough",
  "Workflow fit",
  "Architecture",
  "Connections & hosts",
  "Pricing",
  "Security & governance",
  "Security report",
  "Design partner",
  "General product question",
] as const;

/** ?workflow= → Get started selection (26.G). */
const WORKFLOW_FROM_QUERY: Record<string, string> = Object.fromEntries(
  LAUNCH_SOLUTIONS.map((solution) => [solution.workflowParam, solution.navLabel])
);

/** ?topic= → Contact topic selection (26.G). sales/finance/operations route to
 *  "Workflow fit"; the domain is indicated in the message, not a scope change. */
const TOPIC_FROM_QUERY: Record<string, (typeof TOPIC_OPTIONS)[number]> = {
  demo: "Product walkthrough",
  workflow: "Workflow fit",
  sales: "Workflow fit",
  finance: "Workflow fit",
  operations: "Workflow fit",
  architecture: "Architecture",
  connections: "Connections & hosts",
  pricing: "Pricing",
  security: "Security & governance",
  "security-report": "Security report",
  "design-partner": "Design partner",
};

const TOPIC_MESSAGE_HINT: Record<string, string> = {
  sales: "Sales workflow",
  finance: "Finance workflow",
  operations: "Operations workflow",
};

/**
 * Honest fallback — shown when the endpoint is unconfigured OR a network/CORS
 * failure means we could not reach it. Keeps today's notice AND the explicit
 * company-contact pointer so the visitor always has a real next step.
 */
function HonestFallbackNotice() {
  return (
    <div className="ws-form-notice" role="status" aria-live="polite">
      <p>
        Online submission is not available right now. Please send your inquiry to the Spine
        InnovTech contact channel on the corporate site, and we will follow up by email.
      </p>
      <a className="ws-story-link" href={`${SITE_LINKS.corporate}/contact`}>
        Contact Spine InnovTech <ArrowRight size={15} />
      </a>
    </div>
  );
}

type Status = "idle" | "sending" | "error" | "fallback";

export function InquiryForm({ variant }: { variant: "evaluation" | "contact" }) {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState<string>("");

  // Guard against a double submit while a request is in flight.
  const inFlight = useRef(false);

  const workflowDefault = useMemo(() => {
    const raw = searchParams.get("workflow")?.toLowerCase() ?? "";
    return WORKFLOW_FROM_QUERY[raw] ?? "";
  }, [searchParams]);

  const topicDefault = useMemo(() => {
    const raw = searchParams.get("topic")?.toLowerCase() ?? "";
    return TOPIC_FROM_QUERY[raw] ?? "";
  }, [searchParams]);

  const messageHint = useMemo(() => {
    if (variant !== "contact") return "";
    const raw = searchParams.get("topic")?.toLowerCase() ?? "";
    return TOPIC_MESSAGE_HINT[raw] ?? "";
  }, [searchParams, variant]);

  // A changing ?query value should re-seed the controls; key the form on the
  // resolved defaults so React remounts the uncontrolled inputs when they move.
  const formKey = `${variant}:${workflowDefault}:${topicDefault}`;

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current || status === "sending") return; // no double submit

    const form = event.currentTarget;
    const data = new FormData(form);
    const read = (key: string) => (data.get(key)?.toString() ?? "").trim();

    const input: InquiryInput = {
      variant,
      name: read("name"),
      email: read("email"),
      organization: read("organization"),
      responsibility: variant === "evaluation" ? read("responsibility") : undefined,
      selection: variant === "evaluation" ? read("workflow") : read("topic"),
      environment: variant === "evaluation" ? read("environment") : undefined,
      message: variant === "evaluation" ? read("goal") : read("message"),
      honeypot: read("company_website"), // hidden; humans never fill it
    };

    inFlight.current = true;
    setStatus("sending");
    setErrorMessage("");

    let presentation;
    try {
      presentation = presentResult(await submitInquiry(input));
    } finally {
      inFlight.current = false;
    }

    switch (presentation.mode) {
      case "success":
        router.push("/thank-you");
        return;
      case "honest_fallback":
        // Unconfigured endpoint OR network/CORS failure: honest fallback,
        // input kept. Deploy order cannot break the form.
        setStatus("fallback");
        setErrorMessage("");
        return;
      case "silent":
        // Bot / honeypot: show nothing actionable, send nothing.
        setStatus("idle");
        return;
      case "error":
        // Real 4xx/5xx or client validation: master error copy, input kept.
        setStatus("error");
        setErrorMessage(presentation.message);
        return;
    }
  }

  const sendingLabel =
    variant === "evaluation" ? FORM_COPY.sendingEvaluation : FORM_COPY.sendingContact;
  const submitLabel = variant === "evaluation" ? "Request an evaluation" : "Send inquiry";
  const isSending = status === "sending";

  // The honeypot: a hidden text field a human never sees or fills. The handler
  // ignores unknown body keys, but we also block client-side, so nothing is
  // sent when it is filled.
  const honeypot = (
    <div aria-hidden="true" className="ws-hp absolute -left-[9999px] opacity-0 pointer-events-none">
      <label>
        Company website
        <input type="text" name="company_website" tabIndex={-1} autoComplete="off" />
      </label>
    </div>
  );

  // Live region for the error / sending / fallback messages (role=status, aria-live).
  const statusRegion = (
    <div className="ws-form-status mt-2" role="status" aria-live="polite">
      {isSending ? (
        <p className="ws-form-sending text-[13px] font-medium text-[var(--iw-primary)]">{sendingLabel}</p>
      ) : null}
      {status === "error" && errorMessage ? (
        <p className="ws-form-error rounded-xl border border-rose-200 bg-rose-50 p-4 text-[13px] text-rose-700 leading-relaxed">
          {errorMessage}
        </p>
      ) : null}
      {status === "fallback" ? <HonestFallbackNotice /> : null}
    </div>
  );

  const inputClasses =
    "w-full rounded-xl border border-[var(--iw-border-accent)] bg-white px-4 py-2.5 text-[14px] text-[var(--iw-text-primary)] placeholder:text-[#889BB0] focus:border-[var(--iw-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--iw-primary)]/20 transition-all disabled:opacity-60";

  if (variant === "evaluation") {
    return (
      <form
        className="ws-form grid gap-5 max-w-2xl"
        key={formKey}
        onSubmit={handleSubmit}
        noValidate
      >
        {honeypot}
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="ws-field flex flex-col gap-1.5 text-left">
            <span className="text-[13px] font-semibold text-[var(--iw-text-primary)]">Your name</span>
            <input
              className={inputClasses}
              type="text"
              name="name"
              required
              autoComplete="name"
              disabled={isSending}
            />
          </label>
          <label className="ws-field flex flex-col gap-1.5 text-left">
            <span className="text-[13px] font-semibold text-[var(--iw-text-primary)]">Work email</span>
            <input
              className={inputClasses}
              type="email"
              name="email"
              required
              autoComplete="email"
              disabled={isSending}
            />
          </label>
        </div>
        <div className="grid gap-5">
          <label className="ws-field flex flex-col gap-1.5 text-left">
            <span className="text-[13px] font-semibold text-[var(--iw-text-primary)]">
              Company or organization
            </span>
            <input
              className={inputClasses}
              type="text"
              name="organization"
              required
              autoComplete="organization"
              disabled={isSending}
            />
          </label>
        </div>
        <label className="ws-field ws-field-wide flex flex-col gap-1.5 text-left">
          <span className="text-[13px] font-semibold text-[var(--iw-text-primary)]">
            What would you like to evaluate?
          </span>
          <select
            className={inputClasses}
            name="workflow"
            required
            defaultValue={workflowDefault}
            disabled={isSending}
          >
            <option value="" disabled>
              Select one
            </option>
            {WORKFLOW_OPTIONS.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </label>

        <label className="ws-field ws-field-wide flex flex-col gap-1.5 text-left">
          <span className="text-[13px] font-semibold text-[var(--iw-text-primary)]">
            What decision or handoff would you like to improve?
          </span>
          <textarea
            className={`${inputClasses} min-h-[96px]`}
            name="goal"
            rows={3}
            required
            placeholder="For example, prepare account reviews with fewer handoffs."
            disabled={isSending}
          />
        </label>
        <details className="rounded-xl border border-[var(--iw-border)] px-4">
          <summary className="cursor-pointer py-3 text-sm font-medium text-[var(--iw-primary-hover)] focus-visible:outline-2 focus-visible:outline-offset-2">
            Add more context <span className="font-normal text-[var(--iw-text-muted)]">(optional)</span>
          </summary>
          <div className="grid gap-4 pb-4">
            <label className="ws-field flex flex-col gap-1.5 text-left">
              <span className="text-[13px] font-semibold text-[var(--iw-text-primary)]">
                Your role or responsibility
              </span>
              <input
                className={inputClasses}
                type="text"
                name="responsibility"
                disabled={isSending}
              />
            </label>
            <label className="ws-field ws-field-wide flex flex-col gap-1.5 text-left">
              <span className="text-[13px] font-semibold text-[var(--iw-text-primary)]">
                Which tools or environments are involved?
              </span>
              <input
                className={inputClasses}
                type="text"
                name="environment"
                placeholder="For example, Salesforce and Zendesk"
                disabled={isSending}
              />
            </label>
          </div>
        </details>
        <div className="ws-cta-row mt-2">
          <button
            className="ws-btn ws-btn-primary inline-flex items-center justify-center rounded-xl bg-gradient-to-b from-[var(--iw-primary)] to-[var(--iw-primary-hover)] px-6 py-3 text-[14px] font-semibold text-white shadow-[0_4px_14px_-2px_rgba(0,111,232,0.35)] hover:from-[var(--iw-primary-hover)] hover:to-[var(--iw-primary-hover)] transition-all disabled:opacity-60 cursor-pointer"
            type="submit"
            disabled={isSending}
          >
            {isSending ? sendingLabel : submitLabel}
          </button>
        </div>
        {statusRegion}
        <div className="ws-note text-[13px] leading-relaxed text-[var(--iw-text-muted)] mt-2">
          <p>A brief description is enough. Please omit credentials and confidential records.</p>
        </div>
      </form>
    );
  }

  return (
    <form className="ws-form grid gap-5 max-w-2xl" key={formKey} onSubmit={handleSubmit} noValidate>
      {honeypot}
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="ws-field flex flex-col gap-1.5 text-left">
          <span className="text-[13px] font-semibold text-[var(--iw-text-primary)]">Your name</span>
          <input
            className={inputClasses}
            type="text"
            name="name"
            required
            autoComplete="name"
            disabled={isSending}
          />
        </label>
        <label className="ws-field flex flex-col gap-1.5 text-left">
          <span className="text-[13px] font-semibold text-[var(--iw-text-primary)]">Email address</span>
          <input
            className={inputClasses}
            type="email"
            name="email"
            required
            autoComplete="email"
            disabled={isSending}
          />
        </label>
      </div>
      <label className="ws-field flex flex-col gap-1.5 text-left">
        <span className="text-[13px] font-semibold text-[var(--iw-text-primary)]">Company or organization</span>
        <input
          className={inputClasses}
          type="text"
          name="organization"
          autoComplete="organization"
          disabled={isSending}
        />
      </label>
      <label className="ws-field ws-field-wide flex flex-col gap-1.5 text-left">
        <span className="text-[13px] font-semibold text-[var(--iw-text-primary)]">Inquiry topic</span>
        <select
          className={inputClasses}
          name="topic"
          defaultValue={topicDefault}
          disabled={isSending}
        >
          <option value="" disabled>
            Select one
          </option>
          {TOPIC_OPTIONS.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
      </label>
      <label className="ws-field ws-field-wide flex flex-col gap-1.5 text-left">
        <span className="text-[13px] font-semibold text-[var(--iw-text-primary)]">Your question</span>
        <textarea
          className={`${inputClasses} min-h-[120px]`}
          name="message"
          rows={5}
          required
          defaultValue={messageHint ? `${messageHint}: ` : ""}
          placeholder="Tell us what you are evaluating and what you need to understand…"
          disabled={isSending}
        />
      </label>
      <div className="ws-cta-row mt-2">
        <button
          className="ws-btn ws-btn-primary inline-flex items-center justify-center rounded-xl bg-gradient-to-b from-[var(--iw-primary)] to-[var(--iw-primary-hover)] px-6 py-3 text-[14px] font-semibold text-white shadow-[0_4px_14px_-2px_rgba(0,111,232,0.35)] hover:from-[var(--iw-primary-hover)] hover:to-[var(--iw-primary-hover)] transition-all disabled:opacity-60 cursor-pointer"
          type="submit"
          disabled={isSending}
        >
          {isSending ? sendingLabel : submitLabel}
        </button>
      </div>
      {statusRegion}
      <div className="ws-note text-[13px] leading-relaxed text-[var(--iw-text-muted)] mt-2">
        <p>
          Please leave credentials and confidential customer information out of the initial message.
        </p>
      </div>
    </form>
  );
}
