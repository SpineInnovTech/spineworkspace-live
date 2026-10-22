"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import {
  FORM_COPY,
  contactFormEndpoint,
  submitInquiry,
  type InquiryInput,
  type SubmitResult,
} from "@/lib/inquiry-submit";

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
 * a build-time PUBLIC value, NEXT_PUBLIC_CONTACT_FORM_ACTION. When it is unset
 * at build, the form shows the honest "not active yet" notice and posts
 * nothing. The form NEVER fakes success: /thank-you is reached only after a
 * real 2xx the handler marks accepted. On any 4xx/5xx/network error it shows
 * the master's error copy and keeps the visitor's input.
 */

const WORKFLOW_OPTIONS = ["Account Success", "Technical Account Success", "Another workflow"] as const;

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
const WORKFLOW_FROM_QUERY: Record<string, (typeof WORKFLOW_OPTIONS)[number]> = {
  "account-success": "Account Success",
  "technical-account-success": "Technical Account Success",
};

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

/** Honest notice shown when no endpoint is configured at build time. */
function UnconfiguredNotice() {
  return (
    <div className="ws-form-notice" role="status" aria-live="polite">
      <p>
        Online submission is not active yet. Please send your inquiry to the Spine InnovTech contact
        channel on the corporate site, and we will follow up by email.
      </p>
    </div>
  );
}

type Status = "idle" | "sending" | "error";

export function InquiryForm({ variant }: { variant: "evaluation" | "contact" }) {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const endpointConfigured = useMemo(() => contactFormEndpoint() !== null, []);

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

    let result: SubmitResult;
    try {
      result = await submitInquiry(input);
    } finally {
      inFlight.current = false;
    }

    if (result.ok) {
      router.push("/thank-you");
      return;
    }

    if (result.kind === "unconfigured") {
      // Endpoint not wired at build: fall back to the honest notice.
      setStatus("error");
      setErrorMessage("");
      return;
    }
    if (result.kind === "honeypot") {
      // Bot: show nothing actionable, send nothing. Mimic a benign idle.
      setStatus("idle");
      return;
    }
    const message =
      result.kind === "validation" ? result.error.message : result.message;
    setStatus("error");
    setErrorMessage(message);
  }

  const sendingLabel =
    variant === "evaluation" ? FORM_COPY.sendingEvaluation : FORM_COPY.sendingContact;
  const submitLabel = variant === "evaluation" ? "Request an evaluation" : "Send inquiry";
  const isSending = status === "sending";

  // The honeypot: a hidden text field a human never sees or fills. The handler
  // ignores unknown body keys, but we also block client-side, so nothing is
  // sent when it is filled.
  const honeypot = (
    <div aria-hidden="true" className="ws-hp" style={{ position: "absolute", left: "-9999px" }}>
      <label>
        Company website
        <input type="text" name="company_website" tabIndex={-1} autoComplete="off" />
      </label>
    </div>
  );

  // Live region for the error / sending messages (role=status, aria-live).
  const statusRegion = (
    <div className="ws-form-status" role="status" aria-live="polite">
      {isSending ? <p className="ws-form-sending">{sendingLabel}</p> : null}
      {status === "error" && errorMessage ? (
        <p className="ws-form-error">{errorMessage}</p>
      ) : null}
      {status === "error" && !errorMessage && !endpointConfigured ? <UnconfiguredNotice /> : null}
    </div>
  );

  if (variant === "evaluation") {
    return (
      <form className="ws-form" key={formKey} onSubmit={handleSubmit} noValidate>
        {honeypot}
        <label className="ws-field">
          <span>Your name</span>
          <input type="text" name="name" required autoComplete="name" disabled={isSending} />
        </label>
        <label className="ws-field">
          <span>Work email</span>
          <input type="email" name="email" required autoComplete="email" disabled={isSending} />
        </label>
        <label className="ws-field">
          <span>Company or organization</span>
          <input
            type="text"
            name="organization"
            required
            autoComplete="organization"
            disabled={isSending}
          />
        </label>
        <label className="ws-field">
          <span>Your role or responsibility</span>
          <input type="text" name="responsibility" disabled={isSending} />
        </label>
        <label className="ws-field ws-field-wide">
          <span>What would you like to evaluate?</span>
          <select name="workflow" defaultValue={workflowDefault} disabled={isSending}>
            <option value="" disabled>
              Select one
            </option>
            {WORKFLOW_OPTIONS.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </label>
        <label className="ws-field ws-field-wide">
          <span>Which tools or environments are involved?</span>
          <input type="text" name="environment" placeholder="List names only." disabled={isSending} />
        </label>
        <label className="ws-field ws-field-wide">
          <span>What decision or handoff would you like to improve?</span>
          <textarea
            name="goal"
            rows={5}
            required
            placeholder="Describe the work, who is responsible and where the context is currently fragmented."
            disabled={isSending}
          />
        </label>
        <div className="ws-cta-row">
          <button className="ws-btn ws-btn-primary" type="submit" disabled={isSending}>
            {isSending ? sendingLabel : submitLabel}
          </button>
        </div>
        {statusRegion}
        <div className="ws-note">
          <p>
            Keep credentials and confidential customer records out of this form. A brief description
            is enough to start.
          </p>
        </div>
      </form>
    );
  }

  return (
    <form className="ws-form" key={formKey} onSubmit={handleSubmit} noValidate>
      {honeypot}
      <label className="ws-field">
        <span>Your name</span>
        <input type="text" name="name" required autoComplete="name" disabled={isSending} />
      </label>
      <label className="ws-field">
        <span>Email address</span>
        <input type="email" name="email" required autoComplete="email" disabled={isSending} />
      </label>
      <label className="ws-field">
        <span>Company or organization</span>
        <input type="text" name="organization" autoComplete="organization" disabled={isSending} />
      </label>
      <label className="ws-field ws-field-wide">
        <span>Inquiry topic</span>
        <select name="topic" defaultValue={topicDefault} disabled={isSending}>
          <option value="" disabled>
            Select one
          </option>
          {TOPIC_OPTIONS.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
      </label>
      <label className="ws-field ws-field-wide">
        <span>Your question</span>
        <textarea
          name="message"
          rows={5}
          required
          defaultValue={messageHint ? `${messageHint}: ` : ""}
          placeholder="Tell us what you are evaluating and what you need to understand."
          disabled={isSending}
        />
      </label>
      <div className="ws-cta-row">
        <button className="ws-btn ws-btn-primary" type="submit" disabled={isSending}>
          {isSending ? sendingLabel : submitLabel}
        </button>
      </div>
      {statusRegion}
      <div className="ws-note">
        <p>Please leave credentials and confidential customer information out of the initial message.</p>
      </div>
    </form>
  );
}
