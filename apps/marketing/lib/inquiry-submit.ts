/**
 * Inquiry submission — pure, testable core for the /get-started and /contact
 * forms (sections 23-25, 26.G of the content master).
 *
 * The form posts to the SAME public endpoint the corporate site uses
 * (components/lead-form.tsx on spinemarketing): the gateway's public contact
 * route, which forwards to the admin service's contactSubmissionHandler, which
 * stores a row in contact_submissions and opens a Zendesk request when
 * ZENDESK_* is configured. We do not build a new backend, add an email
 * provider, or invent an address.
 *
 *   form (this file) -> POST {ENDPOINT}
 *                    -> gateway  POST /api/v1/public/contact  (rewrite -> /v1/public/contact)
 *                    -> admin    contactSubmissionHandler
 *                    -> Neon contact_submissions + Zendesk (if configured)
 *
 * Handler contract (services/admin/src/index.ts:1211-1319, verified):
 *   required: name, email (valid), message
 *   read:     company, request_kind | type, source_surface, priority, metadata
 *   validates BEFORE any write; 201 {success, id, external_*}; 400 on invalid;
 *   500 on store failure. Unknown body keys are ignored.
 *
 * Endpoint is a build-time PUBLIC config value (not a secret), named
 * NEXT_PUBLIC_CONTACT_FORM_ACTION to match the corporate site. When it is
 * unset at build, the form keeps today's honest "not active yet" notice and
 * never posts (26.G / 26.K: never fake success, never post to a fabricated
 * endpoint).
 */

/** The configured public endpoint, or null when unset (honest-notice mode). */
export function contactFormEndpoint(): string | null {
  const raw = process.env.NEXT_PUBLIC_CONTACT_FORM_ACTION;
  const value = typeof raw === "string" ? raw.trim() : "";
  return value.length > 0 ? value : null;
}

export interface InquiryInput {
  /** "evaluation" (/get-started) or "contact" (/contact). */
  variant: "evaluation" | "contact";
  name: string;
  email: string;
  /** Company or organization. Required on evaluation, optional on contact. */
  organization: string;
  /** evaluation: role/responsibility (optional). */
  responsibility?: string;
  /** evaluation: selected workflow. contact: selected topic. */
  selection?: string;
  /** evaluation: tools/environments (optional). */
  environment?: string;
  /** The free-text body: evaluation "goal" or contact "message". */
  message: string;
  /** Spam honeypot. Any non-empty value means a bot filled a hidden field. */
  honeypot?: string;
}

/** Master section 25 — validation and form-state copy, verbatim. */
export const FORM_COPY = {
  nameMissing: "Enter your name.",
  emailMissing: "Enter an email address so we can reply.",
  emailInvalid: "Check the email address and try again.",
  organizationMissing: "Enter your company or organization.",
  workflowMissing: "Choose the workflow you would like to evaluate.",
  goalMissing: "Describe the decision or handoff you want to improve.",
  messageMissing: "Add a short message about your question.",
  submissionFailure: "Your request could not be sent. Please try again.",
  connectionFailure: "We could not connect. Check your connection and try again.",
  rateLimit: "Please wait a moment before sending another request.",
  sendingEvaluation: "Sending your request…",
  sendingContact: "Sending…",
} as const;

export type ValidationError =
  | { field: "name"; message: string }
  | { field: "email"; message: string }
  | { field: "organization"; message: string }
  | { field: "selection"; message: string }
  | { field: "message"; message: string };

/** RFC-pragmatic email check, matching the handler's intent (non-empty local@domain.tld). */
export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

/**
 * Validate against the master's required-field rules. Returns the FIRST error
 * (forms surface one message at a time) or null when the input is acceptable.
 */
export function validateInquiry(input: InquiryInput): ValidationError | null {
  if (!input.name.trim()) return { field: "name", message: FORM_COPY.nameMissing };
  if (!input.email.trim()) return { field: "email", message: FORM_COPY.emailMissing };
  if (!isValidEmail(input.email)) return { field: "email", message: FORM_COPY.emailInvalid };
  if (input.variant === "evaluation") {
    if (!input.organization.trim())
      return { field: "organization", message: FORM_COPY.organizationMissing };
    if (!input.selection || !input.selection.trim())
      return { field: "selection", message: FORM_COPY.workflowMissing };
    if (!input.message.trim()) return { field: "message", message: FORM_COPY.goalMissing };
  } else {
    if (!input.message.trim()) return { field: "message", message: FORM_COPY.messageMissing };
  }
  return null;
}

/** The exact JSON body POSTed to the handler. Shaped to the verified contract. */
export interface ContactPayload {
  name: string;
  email: string;
  company?: string;
  message: string;
  request_kind: string;
  source_surface: string;
  metadata: Record<string, string>;
}

/**
 * Map form input to the handler's field contract. Extra visitor input that the
 * handler has no column for (the preselected workflow/topic, role, environment)
 * is preserved in BOTH the human-readable message and structured metadata, so
 * nothing the visitor typed is dropped silently.
 */
export function buildContactPayload(input: InquiryInput): ContactPayload {
  const isEval = input.variant === "evaluation";
  const selection = input.selection?.trim() || "";
  const responsibility = input.responsibility?.trim() || "";
  const environment = input.environment?.trim() || "";

  const metadata: Record<string, string> = {
    form: isEval ? "get_started_evaluation" : "contact",
  };
  if (selection) metadata[isEval ? "workflow" : "topic"] = selection;
  if (responsibility) metadata.responsibility = responsibility;
  if (environment) metadata.environment = environment;

  // Compose a readable message that carries the preselection and extra fields
  // even though the handler stores them only inside message + metadata.
  const lines: string[] = [];
  if (selection) lines.push(`${isEval ? "Workflow to evaluate" : "Inquiry topic"}: ${selection}`);
  if (responsibility) lines.push(`Role or responsibility: ${responsibility}`);
  if (environment) lines.push(`Tools or environments: ${environment}`);
  if (lines.length) lines.push("");
  lines.push(input.message.trim());

  const payload: ContactPayload = {
    name: input.name.trim(),
    email: input.email.trim(),
    message: lines.join("\n"),
    request_kind: isEval ? "product_evaluation" : "general_contact",
    source_surface: isEval ? "marketing_get_started" : "marketing_contact",
    metadata,
  };
  const company = input.organization.trim();
  if (company) payload.company = company;
  return payload;
}

export type SubmitResult =
  | { ok: true; id: string | null }
  | { ok: false; kind: "validation"; error: ValidationError }
  | { ok: false; kind: "honeypot" } // silently blocked; render nothing/honest
  | { ok: false; kind: "unconfigured" } // no endpoint -> honest notice
  | { ok: false; kind: "rate_limited"; message: string }
  | { ok: false; kind: "rejected"; message: string } // 4xx other than 429
  | { ok: false; kind: "server"; message: string } // 5xx
  | { ok: false; kind: "network"; message: string }; // fetch threw / no response

/**
 * Submit an inquiry. Pure except for the injected `fetchImpl` (defaults to the
 * global fetch), which makes every branch unit-testable with a mock.
 *
 * Success is returned ONLY on a 2xx the handler marks accepted. Any 4xx/5xx or
 * thrown error returns a failure with the master's copy; the caller keeps the
 * visitor's input and shows no success. A filled honeypot returns
 * { kind: "honeypot" } and sends NOTHING.
 */
export async function submitInquiry(
  input: InquiryInput,
  options: { endpoint?: string | null; fetchImpl?: typeof fetch } = {}
): Promise<SubmitResult> {
  // Bot check first: never send a honeypot-filled submission anywhere.
  if (input.honeypot && input.honeypot.trim().length > 0) {
    return { ok: false, kind: "honeypot" };
  }

  const validation = validateInquiry(input);
  if (validation) return { ok: false, kind: "validation", error: validation };

  const endpoint =
    options.endpoint !== undefined ? options.endpoint : contactFormEndpoint();
  if (!endpoint) return { ok: false, kind: "unconfigured" };

  const doFetch = options.fetchImpl ?? fetch;
  const payload = buildContactPayload(input);

  let response: Response;
  try {
    response = await doFetch(endpoint, {
      method: "POST",
      // No credentials: this is an anonymous public post. The gateway's
      // route-scoped CORS allow for the marketing apex (on /api/v1/public/contact
      // and /newsletter only) does NOT send Access-Control-Allow-Credentials, so
      // the request must not ask for them — "omit" keeps the narrow allow valid.
      // Only Content-Type is sent, so the preflight stays simple.
      credentials: "omit",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch {
    return { ok: false, kind: "network", message: FORM_COPY.connectionFailure };
  }

  if (response.status === 429) {
    return { ok: false, kind: "rate_limited", message: FORM_COPY.rateLimit };
  }
  if (response.status >= 500) {
    return { ok: false, kind: "server", message: FORM_COPY.submissionFailure };
  }
  if (response.status >= 400) {
    return { ok: false, kind: "rejected", message: FORM_COPY.submissionFailure };
  }
  if (response.status < 200 || response.status >= 300) {
    // Any non-2xx the branches above did not catch is not success.
    return { ok: false, kind: "rejected", message: FORM_COPY.submissionFailure };
  }

  // 2xx: trust success only when the handler's own ack is present.
  let id: string | null = null;
  try {
    const data = (await response.json()) as { success?: boolean; id?: string } | null;
    if (!data || data.success !== true) {
      return { ok: false, kind: "rejected", message: FORM_COPY.submissionFailure };
    }
    id = data && typeof data.id === "string" ? data.id : null;
  } catch {
    // A proxy page or unreadable response is not the service’s acceptance.
    return { ok: false, kind: "rejected", message: FORM_COPY.submissionFailure };
  }
  return { ok: true, id };
}

/**
 * How the UI should present a SubmitResult. Kept separate from the component so
 * the mapping is unit-testable without a DOM.
 *
 * - "success"         → navigate to /thank-you.
 * - "honest_fallback" → show today's honest notice ("submission not active yet")
 *                       plus the company-contact pointer, keep the visitor's
 *                       input. This covers BOTH the unconfigured endpoint AND a
 *                       network / CORS failure, because to a browser a CORS
 *                       block (the preflight is rejected) is indistinguishable
 *                       from "no reachable endpoint": fetch rejects and we never
 *                       see a response. Presenting the honest fallback here means
 *                       the deploy order cannot break the form — if the gateway
 *                       CORS change has not landed yet, the visitor sees the
 *                       honest pointer, never a fake success and never a bare
 *                       "try again" for a thing that cannot yet succeed.
 * - "error"           → show the master's error copy, keep the visitor's input.
 *                       This is for REAL server answers (400/429/500 and
 *                       client-side validation) where retrying is meaningful.
 * - "silent"          → render nothing actionable (honeypot / bot).
 */
export type Presentation =
  | { mode: "success"; id: string | null }
  | { mode: "honest_fallback" }
  | { mode: "error"; message: string }
  | { mode: "silent" };

export function presentResult(result: SubmitResult): Presentation {
  if (result.ok) return { mode: "success", id: result.id };
  switch (result.kind) {
    case "network": // fetch rejected — network down OR CORS-blocked preflight
    case "unconfigured": // no endpoint wired at build
      return { mode: "honest_fallback" };
    case "honeypot":
      return { mode: "silent" };
    case "validation":
      return { mode: "error", message: result.error.message };
    case "rate_limited":
    case "rejected":
    case "server":
      return { mode: "error", message: result.message };
  }
}
