import { afterEach, describe, expect, it, vi } from "vitest";

import {
  FORM_COPY,
  buildContactPayload,
  contactFormEndpoint,
  isValidEmail,
  presentResult,
  submitInquiry,
  validateInquiry,
  type InquiryInput,
} from "./inquiry-submit.ts";

function evalInput(overrides: Partial<InquiryInput> = {}): InquiryInput {
  return {
    variant: "evaluation",
    name: "Dana Reviewer",
    email: "dana@example.com",
    organization: "Acme Co",
    responsibility: "Account lead",
    selection: "Account Success",
    environment: "Salesforce, Zendesk",
    message: "Improve the quarterly account review handoff.",
    ...overrides,
  };
}

function contactInput(overrides: Partial<InquiryInput> = {}): InquiryInput {
  return {
    variant: "contact",
    name: "Sam Visitor",
    email: "sam@example.com",
    organization: "",
    selection: "Security & governance",
    message: "What governance controls are available?",
    ...overrides,
  };
}

function jsonResponse(status: number, body: unknown): Response {
  return new Response(body === undefined ? null : JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

afterEach(() => {
  vi.restoreAllMocks();
  delete process.env.NEXT_PUBLIC_CONTACT_FORM_ACTION;
});

describe("isValidEmail", () => {
  it("accepts a normal address and rejects malformed ones", () => {
    expect(isValidEmail("a@b.co")).toBe(true);
    expect(isValidEmail("no-at.example.com")).toBe(false);
    expect(isValidEmail("a@b")).toBe(false);
    expect(isValidEmail("a @b.co")).toBe(false);
    expect(isValidEmail("")).toBe(false);
  });
});

describe("contactFormEndpoint", () => {
  it("is null when unset or blank (honest-notice mode)", () => {
    expect(contactFormEndpoint()).toBeNull();
    process.env.NEXT_PUBLIC_CONTACT_FORM_ACTION = "   ";
    expect(contactFormEndpoint()).toBeNull();
  });
  it("returns the trimmed configured URL", () => {
    process.env.NEXT_PUBLIC_CONTACT_FORM_ACTION = " https://gateway.spineworkspace.com/api/v1/public/contact ";
    expect(contactFormEndpoint()).toBe("https://gateway.spineworkspace.com/api/v1/public/contact");
  });
});

describe("validateInquiry (master section 25 copy)", () => {
  it("passes a complete evaluation and contact input", () => {
    expect(validateInquiry(evalInput())).toBeNull();
    expect(validateInquiry(contactInput())).toBeNull();
  });
  it("flags missing / invalid fields with the master copy", () => {
    expect(validateInquiry(evalInput({ name: " " }))).toEqual({
      field: "name",
      message: FORM_COPY.nameMissing,
    });
    expect(validateInquiry(evalInput({ email: "" }))).toEqual({
      field: "email",
      message: FORM_COPY.emailMissing,
    });
    expect(validateInquiry(evalInput({ email: "bad" }))).toEqual({
      field: "email",
      message: FORM_COPY.emailInvalid,
    });
    expect(validateInquiry(evalInput({ organization: "" }))).toEqual({
      field: "organization",
      message: FORM_COPY.organizationMissing,
    });
    expect(validateInquiry(evalInput({ selection: "" }))).toEqual({
      field: "selection",
      message: FORM_COPY.workflowMissing,
    });
    expect(validateInquiry(evalInput({ message: "" }))).toEqual({
      field: "message",
      message: FORM_COPY.goalMissing,
    });
    expect(validateInquiry(contactInput({ message: "" }))).toEqual({
      field: "message",
      message: FORM_COPY.messageMissing,
    });
  });
  it("does not require organization on the contact variant", () => {
    expect(validateInquiry(contactInput({ organization: "" }))).toBeNull();
  });
});

describe("buildContactPayload (contract: services/admin/src/index.ts:1211-1319)", () => {
  it("maps to exactly the handler's required + read fields", () => {
    const p = buildContactPayload(evalInput());
    // required by the handler
    expect(p.name).toBe("Dana Reviewer");
    expect(p.email).toBe("dana@example.com");
    expect(typeof p.message).toBe("string");
    expect(p.message.length).toBeGreaterThan(0);
    // read by the handler
    expect(p.company).toBe("Acme Co");
    expect(p.request_kind).toBe("product_evaluation");
    expect(p.source_surface).toBe("marketing_get_started");
    expect(p.metadata).toEqual({
      form: "get_started_evaluation",
      workflow: "Account Success",
      responsibility: "Account lead",
      environment: "Salesforce, Zendesk",
    });
    // payload keys are a SUBSET of what the handler reads (no silently-dropped surprises)
    const handlerReads = new Set([
      "name",
      "email",
      "message",
      "company",
      "request_kind",
      "type",
      "source_surface",
      "priority",
      "severity",
      "owner",
      "submitted_at",
      "metadata",
    ]);
    for (const key of Object.keys(p)) expect(handlerReads.has(key)).toBe(true);
  });

  it("never drops the visitor's extra input: preselection + role + env survive in message and metadata", () => {
    const p = buildContactPayload(evalInput());
    expect(p.message).toContain("Account Success");
    expect(p.message).toContain("Account lead");
    expect(p.message).toContain("Salesforce, Zendesk");
    expect(p.message).toContain("Improve the quarterly account review handoff.");
  });

  it("omits company when organization is blank (contact variant)", () => {
    const p = buildContactPayload(contactInput({ organization: "" }));
    expect(p).not.toHaveProperty("company");
    expect(p.request_kind).toBe("general_contact");
    expect(p.source_surface).toBe("marketing_contact");
    expect(p.metadata.topic).toBe("Security & governance");
  });
});

describe("submitInquiry (never fakes success)", () => {
  const endpoint = "https://gateway.example/api/v1/public/contact";

  it("2xx with success+id => ok and returns /thank-you id", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(jsonResponse(201, { success: true, id: "abc-123" }));
    const r = await submitInquiry(evalInput(), { endpoint, fetchImpl });
    expect(r).toEqual({ ok: true, id: "abc-123" });
    // sanity: exactly one POST of JSON to the endpoint
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    const [url, init] = fetchImpl.mock.calls[0];
    expect(url).toBe(endpoint);
    expect(init.method).toBe("POST");
    expect(JSON.parse(init.body).name).toBe("Dana Reviewer");
    // Narrow route-scoped CORS allow (no credentials): the request must not ask
    // for credentials and must send only Content-Type, so the simple preflight
    // matches the gateway's allow for the marketing apex.
    expect(init.credentials).toBe("omit");
    expect(init.headers).toEqual({ "Content-Type": "application/json" });
  });

  it("2xx with an unreadable body does not claim acceptance", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(new Response("not-json", { status: 200 }));
    const r = await submitInquiry(contactInput(), { endpoint, fetchImpl });
    expect(r).toEqual({ ok: false, kind: "rejected", message: FORM_COPY.submissionFailure });
  });

  it.each([{}, null, { success: false }])("2xx without explicit acceptance fails: %j", async (body) => {
    const fetchImpl = vi.fn().mockResolvedValue(jsonResponse(200, body));
    expect(await submitInquiry(contactInput(), { endpoint, fetchImpl })).toEqual({ ok: false, kind: "rejected", message: FORM_COPY.submissionFailure });
  });

  it("400 => rejected, submission-failure copy, no success", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(jsonResponse(400, { error: "bad" }));
    const r = await submitInquiry(contactInput(), { endpoint, fetchImpl });
    expect(r).toEqual({ ok: false, kind: "rejected", message: FORM_COPY.submissionFailure });
  });

  it("429 => rate-limit copy", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(jsonResponse(429, { error: "slow down" }));
    const r = await submitInquiry(contactInput(), { endpoint, fetchImpl });
    expect(r).toEqual({ ok: false, kind: "rate_limited", message: FORM_COPY.rateLimit });
  });

  it("500 => server failure copy, no success", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(jsonResponse(500, { error: "boom" }));
    const r = await submitInquiry(contactInput(), { endpoint, fetchImpl });
    expect(r).toEqual({ ok: false, kind: "server", message: FORM_COPY.submissionFailure });
  });

  it("network error (fetch throws) => connection-failure copy", async () => {
    const fetchImpl = vi.fn().mockRejectedValue(new TypeError("Failed to fetch"));
    const r = await submitInquiry(contactInput(), { endpoint, fetchImpl });
    expect(r).toEqual({ ok: false, kind: "network", message: FORM_COPY.connectionFailure });
  });

  it("filled honeypot => sends NOTHING and is silently blocked", async () => {
    const fetchImpl = vi.fn();
    const r = await submitInquiry(contactInput({ honeypot: "i am a bot" }), { endpoint, fetchImpl });
    expect(r).toEqual({ ok: false, kind: "honeypot" });
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("missing endpoint => unconfigured (honest notice), sends nothing", async () => {
    const fetchImpl = vi.fn();
    const r = await submitInquiry(contactInput(), { endpoint: null, fetchImpl });
    expect(r).toEqual({ ok: false, kind: "unconfigured" });
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("invalid input => validation failure, sends nothing", async () => {
    const fetchImpl = vi.fn();
    const r = await submitInquiry(evalInput({ email: "bad" }), { endpoint, fetchImpl });
    expect(r).toEqual({
      ok: false,
      kind: "validation",
      error: { field: "email", message: FORM_COPY.emailInvalid },
    });
    expect(fetchImpl).not.toHaveBeenCalled();
  });
});


describe("network / CORS failure fallback", () => {
  const endpoint = "https://gateway.spineworkspace.com/api/v1/public/contact";

  it("a CORS-blocked preflight (fetch rejects with TypeError) => network, which presents as the honest fallback", async () => {
    // To a browser, a CORS block rejects the fetch with a TypeError exactly
    // like a connection failure — no Response is ever seen. This is the case
    // that would happen today, before the gateway allowlist includes the
    // marketing apex.
    const fetchImpl = vi.fn().mockRejectedValue(new TypeError("Failed to fetch"));
    const r = await submitInquiry(evalInput(), { endpoint, fetchImpl });
    expect(r).toEqual({ ok: false, kind: "network", message: FORM_COPY.connectionFailure });
    // The UI must treat this as the honest fallback, NOT a bare error line,
    // so a not-yet-deployed CORS change cannot strand the visitor.
    expect(presentResult(r)).toEqual({ mode: "honest_fallback" });
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });
});

describe("presentResult (UI presentation mapping)", () => {
  it("success => navigate to /thank-you", () => {
    expect(presentResult({ ok: true, id: "x" })).toEqual({ mode: "success", id: "x" });
  });
  it("network and unconfigured => honest fallback (deploy order cannot break the form)", () => {
    expect(presentResult({ ok: false, kind: "network", message: FORM_COPY.connectionFailure })).toEqual({
      mode: "honest_fallback",
    });
    expect(presentResult({ ok: false, kind: "unconfigured" })).toEqual({ mode: "honest_fallback" });
  });
  it("real 4xx/5xx/429 and validation => master error copy", () => {
    expect(presentResult({ ok: false, kind: "rejected", message: FORM_COPY.submissionFailure })).toEqual({
      mode: "error",
      message: FORM_COPY.submissionFailure,
    });
    expect(presentResult({ ok: false, kind: "server", message: FORM_COPY.submissionFailure })).toEqual({
      mode: "error",
      message: FORM_COPY.submissionFailure,
    });
    expect(presentResult({ ok: false, kind: "rate_limited", message: FORM_COPY.rateLimit })).toEqual({
      mode: "error",
      message: FORM_COPY.rateLimit,
    });
    expect(
      presentResult({ ok: false, kind: "validation", error: { field: "email", message: FORM_COPY.emailInvalid } })
    ).toEqual({ mode: "error", message: FORM_COPY.emailInvalid });
  });
  it("honeypot => silent", () => {
    expect(presentResult({ ok: false, kind: "honeypot" })).toEqual({ mode: "silent" });
  });
});
