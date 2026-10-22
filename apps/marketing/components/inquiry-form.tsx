"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";

/**
 * Shared inquiry form for /get-started (evaluation) and /contact (contact).
 *
 * Section 26.G — query preselection: an incoming ?workflow= / ?topic= value
 * preselects the matching option, but the control stays fully editable. An
 * unsupported value falls back to the ordinary form with nothing preselected
 * and does not change scope.
 *
 * Section 26.G / 26.K — forms never fake success. There is no verified
 * monitored destination or durable acceptance result yet, and no public mailto
 * address exists in the repo or canon to post to, so the form does not submit
 * to a fabricated endpoint and never shows a confirmation. On submit it shows a
 * visible, honest notice and points to the real contact route. /thank-you is
 * reached only after a real, accepted submission once one exists.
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

function SubmitNotice() {
  return (
    <div className="ws-form-notice" role="status" aria-live="polite">
      <p>
        Online submission is not active yet. Please send your inquiry to the Spine InnovTech contact
        channel on the corporate site, and we will follow up by email.
      </p>
    </div>
  );
}

export function InquiryForm({ variant }: { variant: "evaluation" | "contact" }) {
  const searchParams = useSearchParams();
  const [submitted, setSubmitted] = useState(false);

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

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    // No verified destination exists; never post to a fabricated endpoint and
    // never show a success state (26.G). Surface an honest notice instead.
    event.preventDefault();
    setSubmitted(true);
  }

  if (variant === "evaluation") {
    return (
      <form className="ws-form" key={formKey} onSubmit={handleSubmit} noValidate>
        <label className="ws-field">
          <span>Your name</span>
          <input type="text" name="name" required autoComplete="name" />
        </label>
        <label className="ws-field">
          <span>Work email</span>
          <input type="email" name="email" required autoComplete="email" />
        </label>
        <label className="ws-field">
          <span>Company or organization</span>
          <input type="text" name="organization" required autoComplete="organization" />
        </label>
        <label className="ws-field">
          <span>Your role or responsibility</span>
          <input type="text" name="responsibility" />
        </label>
        <label className="ws-field ws-field-wide">
          <span>What would you like to evaluate?</span>
          <select name="workflow" defaultValue={workflowDefault}>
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
          <input type="text" name="environment" placeholder="List names only." />
        </label>
        <label className="ws-field ws-field-wide">
          <span>What decision or handoff would you like to improve?</span>
          <textarea
            name="goal"
            rows={5}
            required
            placeholder="Describe the work, who is responsible and where the context is currently fragmented."
          />
        </label>
        <div className="ws-cta-row">
          <button className="ws-btn ws-btn-primary" type="submit">
            Request an evaluation
          </button>
        </div>
        {submitted ? <SubmitNotice /> : null}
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
      <label className="ws-field">
        <span>Your name</span>
        <input type="text" name="name" required autoComplete="name" />
      </label>
      <label className="ws-field">
        <span>Email address</span>
        <input type="email" name="email" required autoComplete="email" />
      </label>
      <label className="ws-field">
        <span>Company or organization</span>
        <input type="text" name="organization" autoComplete="organization" />
      </label>
      <label className="ws-field ws-field-wide">
        <span>Inquiry topic</span>
        <select name="topic" defaultValue={topicDefault}>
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
        />
      </label>
      <div className="ws-cta-row">
        <button className="ws-btn ws-btn-primary" type="submit">
          Send inquiry
        </button>
      </div>
      {submitted ? <SubmitNotice /> : null}
      <div className="ws-note">
        <p>Please leave credentials and confidential customer information out of the initial message.</p>
      </div>
    </form>
  );
}
