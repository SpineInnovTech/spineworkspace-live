import { describe, expect, it, vi } from "vitest";
import { handlePublicContactRequest } from "./public-contact";

const VALID_BODY = {
  name: "  Ada Lovelace  ",
  email: " ada@example.com ",
  message: "  Please contact me.  ",
  company: " Example Ltd ",
  request_kind: " demo ",
  type: "ignored fallback",
  source_surface: "website",
  priority: "normal",
  severity: "medium",
  owner: "sales",
  submitted_at: "2026-12-10T10:00:00Z",
  metadata: { source: "contact-form", score: 2, verified: true, nested: { ignored: true } },
  unapproved_identity: "must not be forwarded",
};

function request(
  body: unknown = VALID_BODY,
  headers: Record<string, string> = {
    "Content-Type": "application/json",
    "CF-Connecting-IP": "192.0.2.10",
  }
) {
  return new Request("https://gateway.spineworkspace.com/api/v1/public/contact", {
    method: "POST",
    headers,
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

function successResponse(
  body: unknown = {
    success: true,
    id: "receipt-1",
    external_system: "zendesk",
    external_ticket_id: null,
    external_status: "created",
    internal_debug: "must not be returned",
  }
) {
  return Response.json(body, { status: 201 });
}

function rateLimiter(success = true) {
  return { limit: vi.fn(async () => ({ success })) };
}

describe("canonical public contact ingress", () => {
  it("forwards only approved fields through the existing rate limit and preserves a valid 201", async () => {
    const limiter = rateLimiter();
    const forward = vi.fn(async (_request: Request) => successResponse());
    const incoming = request(VALID_BODY, {
      "Content-Type": "application/json; charset=utf-8",
      "CF-Connecting-IP": "192.0.2.10",
      Authorization: "Bearer caller-token",
      Cookie: "session=caller",
      "x-tenant-id": "caller-tenant",
      "x-user-id": "caller-user",
    });

    const response = await handlePublicContactRequest(incoming, { rateLimiter: limiter, forward });
    const sent = forward.mock.calls[0]?.[0] as Request;
    const payload = await sent.json();
    const result = await response.json();

    expect(response.status).toBe(201);
    expect(result).toEqual({
      success: true,
      id: "receipt-1",
      external_system: "zendesk",
      external_ticket_id: null,
      external_status: "created",
    });
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect(sent.url).toBe(incoming.url);
    expect(payload).toEqual({
      name: "Ada Lovelace",
      email: "ada@example.com",
      message: "Please contact me.",
      company: "Example Ltd",
      request_kind: "demo",
      type: "ignored fallback",
      source_surface: "website",
      priority: "normal",
      severity: "medium",
      owner: "sales",
      submitted_at: "2026-12-10T10:00:00Z",
      metadata: { source: "contact-form", score: 2, verified: true },
    });
    expect([...sent.headers.keys()].sort()).toEqual(["accept", "content-type"]);
    expect(limiter.limit).toHaveBeenCalledWith({
      key: JSON.stringify(["public-contact", "192.0.2.10"]),
    });
  });

  it("rejects wrong content types, malformed JSON, oversize bodies, and honeypot payloads before forwarding", async () => {
    const limiter = rateLimiter();
    const forward = vi.fn(async () => successResponse());

    const wrongType = await handlePublicContactRequest(
      request(VALID_BODY, { "Content-Type": "text/plain" }),
      { rateLimiter: limiter, forward }
    );
    const malformed = await handlePublicContactRequest(request("{invalid"), {
      rateLimiter: limiter,
      forward,
    });
    const tooLarge = await handlePublicContactRequest(
      request({ ...VALID_BODY, message: "x".repeat(70_000) }),
      { rateLimiter: limiter, forward }
    );
    const honeypot = await handlePublicContactRequest(
      request({ ...VALID_BODY, company_website: "filled" }),
      { rateLimiter: limiter, forward }
    );

    expect(wrongType.status).toBe(415);
    expect(malformed.status).toBe(400);
    expect(tooLarge.status).toBe(413);
    expect(honeypot.status).toBe(400);
    expect(forward).not.toHaveBeenCalled();
    expect(limiter.limit).not.toHaveBeenCalled();
  });

  it("uses the existing shared limiter and returns a retry delay when it denies a request", async () => {
    const limiter = rateLimiter(false);
    const forward = vi.fn(async () => successResponse());
    const response = await handlePublicContactRequest(request(), { rateLimiter: limiter, forward });

    expect(response.status).toBe(429);
    expect(response.headers.get("Retry-After")).toBe("60");
    expect(await response.json()).toEqual({ error: "rate_limited" });
    expect(forward).not.toHaveBeenCalled();
  });

  it("fails closed when the shared limiter is missing or unavailable", async () => {
    const forward = vi.fn(async () => successResponse());
    const missing = await handlePublicContactRequest(request(), { forward });
    const unavailable = await handlePublicContactRequest(request(), {
      rateLimiter: {
        limit: vi.fn(async () => {
          throw new Error("private limiter failure");
        }),
      },
      forward,
    });

    expect(missing.status).toBe(503);
    expect(unavailable.status).toBe(503);
    expect(forward).not.toHaveBeenCalled();
  });

  it.each([
    [429, 429, "rate_limited"],
    [400, 400, "invalid_request"],
    [422, 400, "invalid_request"],
    [500, 503, "contact_unavailable"],
    [302, 502, "contact_unavailable"],
    [200, 502, "contact_unavailable"],
  ])(
    "normalizes Admin status %i to %i without exposing its body",
    async (adminStatus, status, error) => {
      const limiter = rateLimiter();
      const headers: HeadersInit = adminStatus === 429 ? { "Retry-After": "25" } : {};
      const forward = vi.fn(
        async () => new Response("private downstream detail", { status: adminStatus, headers })
      );
      const response = await handlePublicContactRequest(request(), {
        rateLimiter: limiter,
        forward,
      });

      expect(response.status).toBe(status);
      const body = await response.json();
      expect(body).toEqual({ error });
      expect(JSON.stringify(body).toLowerCase()).not.toContain("private");
      if (adminStatus === 429) expect(response.headers.get("Retry-After")).toBe("25");
      else expect(response.headers.get("Retry-After")).toBeNull();
    }
  );

  it("maps thrown Admin failures and malformed 201 responses to a generic 503 or 502", async () => {
    const limiter = rateLimiter();
    const thrown = await handlePublicContactRequest(request(), {
      rateLimiter: limiter,
      forward: vi.fn(async () => {
        throw new Error("private downstream detail");
      }),
    });
    const malformed = await handlePublicContactRequest(request(), {
      rateLimiter: limiter,
      forward: vi.fn(
        async () =>
          new Response("not-json", { status: 201, headers: { "Content-Type": "application/json" } })
      ),
    });
    const missingId = await handlePublicContactRequest(request(), {
      rateLimiter: limiter,
      forward: vi.fn(async () => successResponse({ success: true, id: " " })),
    });

    expect(thrown.status).toBe(503);
    expect(malformed.status).toBe(502);
    expect(missingId.status).toBe(502);
    expect(await thrown.json()).toEqual({ error: "contact_unavailable" });
  });
});
