/**
 * Webhook door: signature verification and the store-access decision must both
 * pass before a request reaches ingress.
 *
 * The default authorizer is NOT mocked: with nothing bound the door must fail
 * closed. Other cases bind a test authorizer through the resolver.
 */

import { createHmac } from "node:crypto";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const bound = vi.hoisted(() => ({
  impl: null as null | ((input: { provider: string; request: Request }) => Promise<unknown>),
}));

vi.mock("./webhook-store-access", async (importOriginal) => {
  const actual = await importOriginal<typeof import("./webhook-store-access")>();
  return {
    ...actual,
    resolveWebhookCaptureAuthorizer: (env: unknown) =>
      bound.impl ?? actual.resolveWebhookCaptureAuthorizer(env),
  };
});

import gateway from "./index";

const SECRET = "github-test-secret";
const PAYLOAD = JSON.stringify({ installation: { id: 99 }, action: "opened" });

function signedGithub(body = PAYLOAD): Request {
  const digest = createHmac("sha256", SECRET).update(body).digest("hex");
  return new Request("https://gateway.spineworkspace.com/webhooks/github", {
    method: "POST",
    headers: {
      "x-github-event": "pull_request",
      "x-github-delivery": "delivery-1",
      "x-hub-signature-256": `sha256=${digest}`,
    },
    body,
  });
}

function makeEnv() {
  const ingress = vi.fn(async (_req: Request) => new Response("ingress ok", { status: 200 }));
  const env = {
    DB: { prepare: vi.fn(() => ({ bind: vi.fn().mockReturnThis(), first: vi.fn(async () => null) })) },
    WEBHOOK_INGRESS: { fetch: ingress },
    CONNECTOR: { fetch: vi.fn(async () => new Response("connector ok")) },
    RATE_LIMITS: { get: vi.fn(async () => "0"), put: vi.fn(async () => undefined) },
    SESSIONS: { get: vi.fn(async () => null), put: vi.fn(async () => undefined) },
    ALLOWED_ORIGINS: "https://spineworkspace.com",
    GITHUB_WEBHOOK_SECRET: SECRET,
  } as any;
  return { env, ingress };
}

const ctx = () => ({ waitUntil: vi.fn(), passThroughOnException: vi.fn() }) as any;

beforeAll(() => {
  vi.spyOn(console, "log").mockImplementation(() => undefined);
});

beforeEach(() => {
  bound.impl = null;
});

describe("webhook door store-access gate", () => {
  it("fails closed when no authorizer is bound, even with a valid signature", async () => {
    const { env, ingress } = makeEnv();

    const res = await gateway.fetch(signedGithub(), env, ctx());

    expect(res.status).toBe(503);
    expect(((await res.json()) as any).code).toBe("STORE_ACCESS_UNAVAILABLE");
    expect(ingress).not.toHaveBeenCalled();
  });

  it("rejects before forwarding when the decision is deny", async () => {
    const { env, ingress } = makeEnv();
    bound.impl = async () => ({
      allowed: false,
      code: "STORE_ACCESS_DENIED",
      reason: "internal detail that must not leak",
    });

    const res = await gateway.fetch(signedGithub(), env, ctx());
    const body = (await res.json()) as any;

    expect(res.status).toBe(403);
    expect(body.code).toBe("STORE_ACCESS_DENIED");
    expect(JSON.stringify(body)).not.toContain("internal detail");
    expect(ingress).not.toHaveBeenCalled();
  });

  it("rejects before forwarding when the principal cannot be resolved", async () => {
    const { env, ingress } = makeEnv();
    bound.impl = async () => ({ allowed: false, code: "PRINCIPAL_UNRESOLVED" });

    const res = await gateway.fetch(signedGithub(), env, ctx());

    expect(res.status).toBe(403);
    expect(((await res.json()) as any).code).toBe("PRINCIPAL_UNRESOLVED");
    expect(ingress).not.toHaveBeenCalled();
  });

  it("treats an authorizer that throws as unavailable, not allowed", async () => {
    const { env, ingress } = makeEnv();
    bound.impl = async () => {
      throw new Error("grant store down");
    };

    const res = await gateway.fetch(signedGithub(), env, ctx());

    expect(res.status).toBe(503);
    expect(ingress).not.toHaveBeenCalled();
  });

  it.each([
    ["an empty object", {}],
    ["a truthy non-boolean allow", { allowed: "yes" }],
    ["null", null],
    ["a denial with an unknown code", { allowed: false, code: "SOMETHING_ELSE" }],
  ])("treats %s as unavailable, not allowed", async (_label, result) => {
    const { env, ingress } = makeEnv();
    bound.impl = async () => result;

    const res = await gateway.fetch(signedGithub(), env, ctx());

    expect(res.status).toBe(503);
    expect(ingress).not.toHaveBeenCalled();
  });

  it("forwards only when both the signature and the decision pass", async () => {
    const { env, ingress } = makeEnv();
    const seen: Array<{ provider: string; body: string }> = [];
    bound.impl = async ({ provider, request }) => {
      seen.push({ provider, body: await request.text() });
      return { allowed: true };
    };

    const res = await gateway.fetch(signedGithub(), env, ctx());

    expect(res.status).toBe(200);
    expect(seen).toEqual([{ provider: "github", body: PAYLOAD }]);
    expect(ingress).toHaveBeenCalledTimes(1);
    const forwarded = ingress.mock.calls[0]![0] as Request;
    expect(await forwarded.text()).toBe(PAYLOAD);
  });

  it("does not consult the authorizer when the signature is invalid", async () => {
    const { env, ingress } = makeEnv();
    const authorizer = vi.fn(async () => ({ allowed: true }));
    bound.impl = authorizer;
    const req = new Request("https://gateway.spineworkspace.com/webhooks/github", {
      method: "POST",
      headers: { "x-hub-signature-256": "sha256=deadbeef" },
      body: PAYLOAD,
    });

    const res = await gateway.fetch(req, env, ctx());

    expect(res.status).toBe(401);
    expect(authorizer).not.toHaveBeenCalled();
    expect(ingress).not.toHaveBeenCalled();
  });

  it("does not consult the authorizer for an unknown provider", async () => {
    const { env, ingress } = makeEnv();
    const authorizer = vi.fn(async () => ({ allowed: true }));
    bound.impl = authorizer;

    const res = await gateway.fetch(
      new Request("https://gateway.spineworkspace.com/webhooks/not-a-provider", {
        method: "POST",
        body: "{}",
      }),
      env,
      ctx()
    );

    expect(res.status).toBe(401);
    expect(authorizer).not.toHaveBeenCalled();
    expect(ingress).not.toHaveBeenCalled();
  });
});
