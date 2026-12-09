import assert from "node:assert/strict";
import crypto from "node:crypto";
import http, { type IncomingMessage, type ServerResponse } from "node:http";
import type { AddressInfo } from "node:net";
import { after, before, beforeEach, describe, it } from "node:test";
import { db, pool, sessionsTable, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import app from "../app";
import { resetOidcConfig } from "../lib/auth";

interface RecordedGatewayRequest {
  method: string;
  path: string;
  headers: http.IncomingHttpHeaders;
  body: unknown;
}

type GatewayResponder = (
  req: RecordedGatewayRequest,
) => { status: number; body?: unknown; rawBody?: string } | "destroy";

function base64UrlEncode(input: Buffer | string): string {
  return Buffer.from(input)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function readRequestBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on("data", (chunk: Buffer) => chunks.push(chunk));
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

function startHttpServer(
  handler: (req: IncomingMessage, res: ServerResponse) => void | Promise<void>,
): Promise<{ server: http.Server; baseUrl: string }> {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      Promise.resolve(handler(req, res)).catch((err) => {
        if (!res.headersSent) {
          res.statusCode = 500;
          res.setHeader("content-type", "application/json");
          res.end(JSON.stringify({ error: String(err) }));
        }
      });
    });
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const address = server.address() as AddressInfo;
      resolve({ server, baseUrl: `http://127.0.0.1:${address.port}` });
    });
  });
}

function closeHttpServer(server: http.Server): Promise<void> {
  server.closeAllConnections?.();
  return new Promise((resolve, reject) => {
    server.close((err) => (err ? reject(err) : resolve()));
  });
}

describe("Signed-in mobile OIDC & Spine Gateway integration flows", () => {
  const testRunId = crypto.randomUUID().slice(0, 8);
  const testUserSub = `mobile-e2e-${testRunId}`;
  const testUserEmail = `mobile-e2e-${testRunId}@spineworkspace.test`;
  const testClientId = `repl-test-${testRunId}`;
  const expectedRedirectUri = "spine-mobile://auth/callback";
  const webApiHost = "api.spine.test";
  const webCallbackUri = `https://${webApiHost}/api/callback`;
  const expoWebHost = "expo.spine.test";
  const expectedCode = `auth-code-${testRunId}`;
  const expectedNonce = `nonce-${testRunId}`;
  const expectedState = `state-${testRunId}`;
  const validCodeVerifier = base64UrlEncode(crypto.randomBytes(32));
  const expectedCodeChallenge = base64UrlEncode(
    crypto.createHash("sha256").update(validCodeVerifier).digest(),
  );

  const createdSessionIds = new Set<string>();
  let apiServer: http.Server;
  let apiBaseUrl: string;
  let oidcServer: http.Server;
  let oidcBaseUrl: string;
  let gatewayServer: http.Server;
  let gatewayBaseUrl: string;

  let oidcTokenRequests: URLSearchParams[] = [];
  let gatewayRequests: RecordedGatewayRequest[] = [];
  let gatewayResponder: GatewayResponder = () => ({
    status: 200,
    body: { status: "ok" },
  });

  const savedEnv = {
    NODE_ENV: process.env.NODE_ENV,
    ISSUER_URL: process.env.ISSUER_URL,
    REPL_ID: process.env.REPL_ID,
    IW_GATEWAY_URL: process.env.IW_GATEWAY_URL,
    GATEWAY_URL: process.env.GATEWAY_URL,
    NEXT_PUBLIC_GATEWAY_URL: process.env.NEXT_PUBLIC_GATEWAY_URL,
    NEXT_PUBLIC_IW_API_URL: process.env.NEXT_PUBLIC_IW_API_URL,
    REPLIT_EXPO_DEV_DOMAIN: process.env.REPLIT_EXPO_DEV_DOMAIN,
  };

  let signedInToken: string;

  function setGatewayEnv(url: string | null) {
    if (url === null) {
      delete process.env.IW_GATEWAY_URL;
      delete process.env.GATEWAY_URL;
      delete process.env.NEXT_PUBLIC_GATEWAY_URL;
      delete process.env.NEXT_PUBLIC_IW_API_URL;
      return;
    }
    process.env.IW_GATEWAY_URL = url;
    delete process.env.GATEWAY_URL;
    delete process.env.NEXT_PUBLIC_GATEWAY_URL;
    delete process.env.NEXT_PUBLIC_IW_API_URL;
  }

  before(async () => {
    process.env.NODE_ENV = "test";
    process.env.REPL_ID = testClientId;
    process.env.REPLIT_EXPO_DEV_DOMAIN = expoWebHost;

    // 1. Start local OIDC server with real RS256 signing & PKCE S256 verification
    const { privateKey, publicKey } = crypto.generateKeyPairSync("rsa", {
      modulusLength: 2048,
    });
    const publicJwk = {
      ...(publicKey.export({ format: "jwk" }) as Record<string, unknown>),
      kid: `test-key-${testRunId}`,
      use: "sig",
      alg: "RS256",
    };

    const signIdToken = (claims: Record<string, unknown>): string => {
      const header = base64UrlEncode(
        JSON.stringify({ alg: "RS256", typ: "JWT", kid: publicJwk.kid }),
      );
      const payload = base64UrlEncode(JSON.stringify(claims));
      const signingInput = `${header}.${payload}`;
      const signature = crypto.sign("RSA-SHA256", Buffer.from(signingInput), privateKey);
      return `${signingInput}.${base64UrlEncode(signature)}`;
    };

    const oidcStarted = await startHttpServer(async (req, res) => {
      const url = new URL(req.url ?? "/", oidcBaseUrl);
      if (url.pathname === "/.well-known/openid-configuration") {
        res.setHeader("content-type", "application/json");
        res.end(
          JSON.stringify({
            issuer: oidcBaseUrl,
            authorization_endpoint: `${oidcBaseUrl}/auth`,
            token_endpoint: `${oidcBaseUrl}/token`,
            jwks_uri: `${oidcBaseUrl}/jwks`,
            response_types_supported: ["code"],
            subject_types_supported: ["public"],
            id_token_signing_alg_values_supported: ["RS256"],
            code_challenge_methods_supported: ["S256"],
            token_endpoint_auth_methods_supported: [
              "client_secret_basic",
              "client_secret_post",
              "none",
            ],
          }),
        );
        return;
      }

      if (url.pathname === "/jwks") {
        res.setHeader("content-type", "application/json");
        res.end(JSON.stringify({ keys: [publicJwk] }));
        return;
      }

      if (url.pathname === "/token" && req.method === "POST") {
        const raw = await readRequestBody(req);
        const params = new URLSearchParams(raw);
        oidcTokenRequests.push(params);

        const code = params.get("code");
        const verifier = params.get("code_verifier") ?? "";
        const redirectUri = params.get("redirect_uri");
        const computedChallenge = base64UrlEncode(
          crypto.createHash("sha256").update(verifier).digest(),
        );

        if (
          code !== expectedCode ||
          (redirectUri !== expectedRedirectUri &&
            redirectUri !== webCallbackUri) ||
          computedChallenge !== expectedCodeChallenge
        ) {
          res.statusCode = 400;
          res.setHeader("content-type", "application/json");
          res.end(
            JSON.stringify({
              error: "invalid_grant",
              error_description: "Authorization code or PKCE verifier invalid",
            }),
          );
          return;
        }

        const now = Math.floor(Date.now() / 1000);
        const idToken = signIdToken({
          iss: oidcBaseUrl,
          sub: testUserSub,
          aud: testClientId,
          iat: now,
          exp: now + 3600,
          nonce: expectedNonce,
          email: testUserEmail,
          first_name: "Spine",
          last_name: "Operator",
          profile_image_url: "https://example.test/avatar.png",
        });

        res.setHeader("content-type", "application/json");
        res.end(
          JSON.stringify({
            access_token: `oidc-access-${testRunId}`,
            refresh_token: `oidc-refresh-${testRunId}`,
            token_type: "Bearer",
            expires_in: 3600,
            id_token: idToken,
          }),
        );
        return;
      }

      res.statusCode = 404;
      res.end("Not found");
    });
    oidcServer = oidcStarted.server;
    oidcBaseUrl = oidcStarted.baseUrl;
    process.env.ISSUER_URL = oidcBaseUrl;
    resetOidcConfig();

    // 2. Start local mock Spine Gateway server
    const gwStarted = await startHttpServer(async (req, res) => {
      const raw = await readRequestBody(req);
      let parsedBody: unknown = undefined;
      if (raw.trim().length > 0) {
        try {
          parsedBody = JSON.parse(raw);
        } catch {
          parsedBody = raw;
        }
      }
      const recorded: RecordedGatewayRequest = {
        method: req.method ?? "GET",
        path: req.url ?? "/",
        headers: req.headers,
        body: parsedBody,
      };
      gatewayRequests.push(recorded);

      const outcome = gatewayResponder(recorded);
      if (outcome === "destroy") {
        req.socket.destroy();
        return;
      }
      res.statusCode = outcome.status;
      res.setHeader("content-type", "application/json");
      if (outcome.rawBody !== undefined) {
        res.end(outcome.rawBody);
      } else if (outcome.body !== undefined) {
        res.end(JSON.stringify(outcome.body));
      } else {
        res.end();
      }
    });
    gatewayServer = gwStarted.server;
    gatewayBaseUrl = gwStarted.baseUrl;
    setGatewayEnv(gatewayBaseUrl);

    // 3. Start Express API server
    const apiStarted = await startHttpServer(app);
    apiServer = apiStarted.server;
    apiBaseUrl = apiStarted.baseUrl;
  });

  beforeEach(() => {
    gatewayRequests = [];
    setGatewayEnv(gatewayBaseUrl);
  });

  after(async () => {
    for (const sid of createdSessionIds) {
      await db.delete(sessionsTable).where(eq(sessionsTable.sid, sid));
    }
    await db.delete(usersTable).where(eq(usersTable.id, testUserSub));

    if (apiServer) await closeHttpServer(apiServer);
    if (gatewayServer) await closeHttpServer(gatewayServer);
    if (oidcServer) await closeHttpServer(oidcServer);

    for (const [key, value] of Object.entries(savedEnv)) {
      if (value === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = value;
      }
    }
    resetOidcConfig();
    await pool.end();
  });

  describe("Unauthenticated access boundaries", () => {
    it("returns null user and rejects all mobile Gateway routes with 401 and no-store headers", async () => {
      const userRes = await fetch(`${apiBaseUrl}/api/auth/user`);
      assert.equal(userRes.status, 200);
      assert.deepEqual(await userRes.json(), { user: null });

      const protectedRoutes: Array<{ method: string; path: string; body?: unknown }> = [
        { method: "GET", path: "/api/mobile/workspace/summary" },
        { method: "GET", path: "/api/mobile/connections" },
        { method: "GET", path: "/api/mobile/governed-work" },
        { method: "GET", path: "/api/mobile/governed-work/approvals/xpl_plan_01" },
        {
          method: "POST",
          path: "/api/mobile/governed-work/approvals/xpl_plan_01/approve",
          body: {},
        },
      ];

      for (const route of protectedRoutes) {
        const res = await fetch(`${apiBaseUrl}${route.path}`, {
          method: route.method,
          headers: route.body ? { "content-type": "application/json" } : undefined,
          body: route.body ? JSON.stringify(route.body) : undefined,
        });
        assert.equal(res.status, 401, `${route.method} ${route.path} should return 401`);
        assert.equal(res.headers.get("cache-control"), "private, no-store");
        assert.equal(res.headers.get("vary"), "Authorization, Cookie");
        assert.ok(res.headers.get("x-correlation-id"));
        const payload = (await res.json()) as { code?: string };
        assert.equal(payload.code, "authentication_required");
      }
    });
  });

  describe("POST /api/mobile-auth/token-exchange", () => {
    it("returns 400 when required PKCE/OIDC fields are missing or invalid", async () => {
      const res = await fetch(`${apiBaseUrl}/api/mobile-auth/token-exchange`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ code: "only-code" }),
      });
      assert.equal(res.status, 400);
      const body = (await res.json()) as { error: string };
      assert.match(body.error, /Missing or invalid/i);
    });

    it("returns 500 when the OIDC provider rejects a bad PKCE code_verifier", async () => {
      const res = await fetch(`${apiBaseUrl}/api/mobile-auth/token-exchange`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          code: expectedCode,
          code_verifier: "wrong-verifier-value-that-fails-s256",
          redirect_uri: expectedRedirectUri,
          state: expectedState,
          nonce: expectedNonce,
        }),
      });
      assert.equal(res.status, 500);
      const body = (await res.json()) as { error: string };
      assert.equal(body.error, "Token exchange failed");
    });

    it("exchanges a valid OIDC code + PKCE verifier for a bearer session token and authenticates the user", async () => {
      oidcTokenRequests = [];
      const res = await fetch(`${apiBaseUrl}/api/mobile-auth/token-exchange`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          code: expectedCode,
          code_verifier: validCodeVerifier,
          redirect_uri: expectedRedirectUri,
          state: expectedState,
          nonce: expectedNonce,
        }),
      });

      assert.equal(res.status, 200);
      const body = (await res.json()) as { token: string };
      assert.equal(typeof body.token, "string");
      assert.ok(body.token.length >= 32);
      signedInToken = body.token;
      createdSessionIds.add(signedInToken);

      assert.equal(oidcTokenRequests.length, 1);
      assert.equal(oidcTokenRequests[0].get("code"), expectedCode);
      assert.equal(oidcTokenRequests[0].get("code_verifier"), validCodeVerifier);
      assert.equal(oidcTokenRequests[0].get("redirect_uri"), expectedRedirectUri);

      const userRes = await fetch(`${apiBaseUrl}/api/auth/user`, {
        headers: { Authorization: `Bearer ${signedInToken}` },
      });
      assert.equal(userRes.status, 200);
      const userBody = (await userRes.json()) as {
        user: {
          id: string;
          email: string | null;
          firstName: string | null;
          lastName: string | null;
        } | null;
      };
      assert.deepEqual(userBody.user, {
        id: testUserSub,
        email: testUserEmail,
        firstName: "Spine",
        lastName: "Operator",
        profileImageUrl: "https://example.test/avatar.png",
      });
    });
  });

  describe("GET /api/mobile/connections", () => {
    it("projects paired-workspace ok connections, actor ownership (yours), sources, and forwarded headers", async () => {
      const correlationId = `corr-conn-${testRunId}`;
      const gatewayGrant = "Bearer gw-workspace-jwt-connections";
      gatewayResponder = (req) => {
        if (req.path === "/api/v1/integration-manager/connection-registry") {
          return {
            status: 200,
            body: {
              sources: {
                organization_installation: "available",
                managed_intent: "available",
                tenant_connection: "available",
                mcp_server: "unavailable",
              },
              connections: [
                {
                  id: "conn_github_personal",
                  source: "tenant_connection",
                  ownershipMode: "platform_managed",
                  subject: "user",
                  actorId: testUserSub,
                  broker: "composio",
                  providerKey: "github",
                  grantedScopes: ["repo:read", "pull_requests:write"],
                  status: "active",
                  verification: "readback",
                  lastVerifiedAt: "2026-12-09T12:00:00.000Z",
                  updatedAt: "2026-12-09T12:05:00.000Z",
                },
                {
                  id: "conn_slack_org",
                  source: "organization_installation",
                  ownershipMode: "host_managed",
                  subject: "organization",
                  actorId: "other-actor",
                  broker: "host",
                  providerKey: "slack",
                  grantedScopes: ["channels:read"],
                  status: "degraded",
                  verification: "runtime",
                  lastVerifiedAt: null,
                  updatedAt: "2026-12-09T11:30:00.000Z",
                },
              ],
            },
          };
        }
        return { status: 404, body: { error: "not_found" } };
      };

      const res = await fetch(`${apiBaseUrl}/api/mobile/connections`, {
        headers: {
          Authorization: `Bearer ${signedInToken}`,
          "x-gateway-authorization": gatewayGrant,
          "x-correlation-id": correlationId,
        },
      });

      assert.equal(res.status, 200);
      assert.equal(res.headers.get("cache-control"), "private, no-store");
      assert.equal(res.headers.get("x-correlation-id"), correlationId);

      const data = (await res.json()) as {
        state: string;
        source: string;
        gatewayBase: string | null;
        connections: Array<{
          id: string;
          providerKey: string;
          yours: boolean;
          status: string;
          grantedScopes: string[] | null;
        }>;
        sources: Record<string, string>;
      };

      assert.equal(data.state, "ok");
      assert.equal(data.source, "gateway");
      assert.equal(data.gatewayBase, gatewayBaseUrl);
      assert.equal(data.connections.length, 2);
      assert.equal(data.connections[0].id, "conn_github_personal");
      assert.equal(data.connections[0].yours, true);
      assert.deepEqual(data.connections[0].grantedScopes, [
        "repo:read",
        "pull_requests:write",
      ]);
      assert.equal(data.connections[1].id, "conn_slack_org");
      assert.equal(data.connections[1].yours, false);
      assert.equal(data.sources.organization_installation, "available");
      assert.equal(data.sources.mcp_server, "unavailable");

      assert.equal(gatewayRequests.length, 1);
      assert.equal(
        gatewayRequests[0].path,
        "/api/v1/integration-manager/connection-registry",
      );
      assert.equal(gatewayRequests[0].headers["authorization"], gatewayGrant);
      assert.equal(gatewayRequests[0].headers["x-correlation-id"], correlationId);
    });

    it("returns zero state when paired Gateway workspace has no registered connections", async () => {
      gatewayResponder = () => ({
        status: 200,
        body: {
          sources: {
            organization_installation: "available",
            managed_intent: "available",
            tenant_connection: "available",
            mcp_server: "available",
          },
          connections: [],
        },
      });

      const res = await fetch(`${apiBaseUrl}/api/mobile/connections`, {
        headers: {
          Authorization: `Bearer ${signedInToken}`,
          "x-gateway-authorization": "Bearer gw-empty",
        },
      });
      assert.equal(res.status, 200);
      const data = (await res.json()) as { state: string; connections: unknown[] };
      assert.equal(data.state, "zero");
      assert.deepEqual(data.connections, []);
    });

    it("maps Gateway 401/409 to unbound, 403 to denied, and 503/malformed/unreachable/unconfigured to unavailable", async () => {
      const cases: Array<{
        label: string;
        setup: () => void;
        expectedState: string;
      }> = [
        {
          label: "401 -> unbound",
          setup: () => {
            gatewayResponder = () => ({
              status: 401,
              body: { error: "Missing Gateway JWT" },
            });
          },
          expectedState: "unbound",
        },
        {
          label: "409 -> unbound",
          setup: () => {
            gatewayResponder = () => ({
              status: 409,
              body: { error: "Workspace scope changed" },
            });
          },
          expectedState: "unbound",
        },
        {
          label: "403 -> denied",
          setup: () => {
            gatewayResponder = () => ({
              status: 403,
              body: { error: "Insufficient role" },
            });
          },
          expectedState: "denied",
        },
        {
          label: "503 -> unavailable",
          setup: () => {
            gatewayResponder = () => ({
              status: 503,
              body: { error: "Gateway unavailable" },
            });
          },
          expectedState: "unavailable",
        },
        {
          label: "malformed payload -> unavailable",
          setup: () => {
            gatewayResponder = () => ({
              status: 200,
              body: { unexpected: true },
            });
          },
          expectedState: "unavailable",
        },
        {
          label: "network drop -> unavailable",
          setup: () => {
            gatewayResponder = () => "destroy";
          },
          expectedState: "unavailable",
        },
        {
          label: "unconfigured Gateway -> unavailable",
          setup: () => {
            setGatewayEnv(null);
          },
          expectedState: "unavailable",
        },
      ];

      for (const tc of cases) {
        setGatewayEnv(gatewayBaseUrl);
        tc.setup();
        const res = await fetch(`${apiBaseUrl}/api/mobile/connections`, {
          headers: { Authorization: `Bearer ${signedInToken}` },
        });
        assert.equal(res.status, 200, tc.label);
        const data = (await res.json()) as { state: string; connections: unknown[] };
        assert.equal(data.state, tc.expectedState, tc.label);
        assert.deepEqual(data.connections, [], tc.label);
      }
    });
  });

  describe("GET /api/mobile/governed-work and workspace summary", () => {
    it("projects paired-workspace ok work items, approvals, and summary counts", async () => {
      const gatewayGrant = "Bearer gw-workspace-jwt-work";
      gatewayResponder = (req) => {
        if (req.path === "/health") {
          return { status: 200, body: { status: "ok" } };
        }
        if (req.path === "/api/v1/integration-manager/connection-registry") {
          return {
            status: 200,
            body: {
              sources: {
                organization_installation: "available",
                managed_intent: "available",
                tenant_connection: "available",
                mcp_server: "available",
              },
              connections: [
                {
                  id: "conn_1",
                  source: "tenant_connection",
                  ownershipMode: "platform_managed",
                  subject: "user",
                  actorId: testUserSub,
                  broker: "composio",
                  providerKey: "linear",
                  grantedScopes: ["issues:write"],
                  status: "active",
                  verification: "readback",
                  updatedAt: "2026-12-09T12:00:00.000Z",
                },
              ],
            },
          };
        }
        if (req.path === "/api/v1/spine/work") {
          return {
            status: 200,
            body: {
              items: [
                {
                  work_id: "wrk_q4_audit",
                  title: "Q4 SOC2 evidence collection",
                  objective: "Gather readback proofs from all production connectors",
                  ui_status: "awaiting_approval",
                  priority: "high",
                  department: "Security",
                  allocation: "twin",
                  evidence: [{ id: "ev_1" }, { id: "ev_2" }],
                  updated_at: "2026-12-09T12:15:00.000Z",
                },
              ],
            },
          };
        }
        if (req.path === "/api/v1/govern/approvals") {
          return {
            status: 200,
            body: {
              approvals: [
                {
                  plan_id: "xpl_plan_01",
                  plan_hash: "sha256:abc123",
                  capability_id: "linear.issue.transition",
                  tool_capability_id: "composio.linear.update_issue",
                  risk: "high",
                  reversibility: "reversible",
                  status: "pending",
                  created_at: "2026-12-09T12:20:00.000Z",
                  effects: [
                    {
                      operation: "update",
                      target_type: "linear_issue",
                      target_id: "ENG-412",
                      description: "Move issue ENG-412 to Ready for Release",
                    },
                  ],
                },
              ],
            },
          };
        }
        return { status: 404, body: { error: "not_found" } };
      };

      const workRes = await fetch(`${apiBaseUrl}/api/mobile/governed-work`, {
        headers: {
          Authorization: `Bearer ${signedInToken}`,
          "x-gateway-authorization": gatewayGrant,
        },
      });
      assert.equal(workRes.status, 200);
      const workData = (await workRes.json()) as {
        state: string;
        workItems: Array<{ id: string; title: string; evidenceCount: number }>;
        approvals: Array<{
          planId: string;
          risk: string;
          effects: Array<{ targetId: string | null }>;
        }>;
      };
      assert.equal(workData.state, "ok");
      assert.equal(workData.workItems.length, 1);
      assert.equal(workData.workItems[0].id, "wrk_q4_audit");
      assert.equal(workData.workItems[0].evidenceCount, 2);
      assert.equal(workData.approvals.length, 1);
      assert.equal(workData.approvals[0].planId, "xpl_plan_01");
      assert.equal(workData.approvals[0].risk, "high");
      assert.equal(workData.approvals[0].effects[0].targetId, "ENG-412");

      const summaryRes = await fetch(`${apiBaseUrl}/api/mobile/workspace/summary`, {
        headers: {
          Authorization: `Bearer ${signedInToken}`,
          "x-gateway-authorization": gatewayGrant,
        },
      });
      assert.equal(summaryRes.status, 200);
      const summaryData = (await summaryRes.json()) as {
        state: string;
        gateway: { reachable: boolean; configured: boolean };
        authority: { workspaceBound: boolean; userId: string };
        counts: {
          connections: number | null;
          activeConnections: number | null;
          workItems: number | null;
          pendingApprovals: number | null;
        };
      };
      assert.equal(summaryData.state, "ok");
      assert.equal(summaryData.gateway.configured, true);
      assert.equal(summaryData.gateway.reachable, true);
      assert.equal(summaryData.authority.workspaceBound, true);
      assert.equal(summaryData.authority.userId, testUserSub);
      assert.deepEqual(summaryData.counts, {
        connections: 1,
        activeConnections: 1,
        workItems: 1,
        pendingApprovals: 1,
      });
    });

    it("returns zero state when paired workspace has no work items or approvals", async () => {
      gatewayResponder = () => ({ status: 200, body: { items: [], approvals: [] } });
      const res = await fetch(`${apiBaseUrl}/api/mobile/governed-work`, {
        headers: {
          Authorization: `Bearer ${signedInToken}`,
          "x-gateway-authorization": "Bearer gw-empty",
        },
      });
      assert.equal(res.status, 200);
      const data = (await res.json()) as {
        state: string;
        workItems: unknown[];
        approvals: unknown[];
      };
      assert.equal(data.state, "zero");
      assert.deepEqual(data.workItems, []);
      assert.deepEqual(data.approvals, []);
    });

    it("maps Gateway refusals (unbound, denied, unavailable) for governed-work and summary", async () => {
      const refusalCases: Array<{
        status: number | "destroy" | "unconfigured";
        expectedState: string;
      }> = [
        { status: 401, expectedState: "unbound" },
        { status: 403, expectedState: "denied" },
        { status: 502, expectedState: "unavailable" },
        { status: "destroy", expectedState: "unavailable" },
        { status: "unconfigured", expectedState: "unavailable" },
      ];

      for (const rc of refusalCases) {
        if (rc.status === "unconfigured") {
          setGatewayEnv(null);
        } else {
          const upstreamStatus = rc.status;
          setGatewayEnv(gatewayBaseUrl);
          gatewayResponder = (req) => {
            if (upstreamStatus === "destroy") return "destroy";
            if (req.path === "/health") {
              return { status: 200, body: { status: "ok" } };
            }
            return { status: upstreamStatus, body: { error: "refused" } };
          };
        }

        const workRes = await fetch(`${apiBaseUrl}/api/mobile/governed-work`, {
          headers: { Authorization: `Bearer ${signedInToken}` },
        });
        assert.equal(workRes.status, 200);
        const workBody = (await workRes.json()) as { state: string };
        assert.equal(workBody.state, rc.expectedState, `work ${String(rc.status)}`);

        const summaryRes = await fetch(`${apiBaseUrl}/api/mobile/workspace/summary`, {
          headers: { Authorization: `Bearer ${signedInToken}` },
        });
        assert.equal(summaryRes.status, 200);
        const summaryBody = (await summaryRes.json()) as {
          state: string;
          authority: { workspaceBound: boolean };
        };
        assert.equal(
          summaryBody.state,
          rc.expectedState,
          `summary ${String(rc.status)}`,
        );
        assert.equal(summaryBody.authority.workspaceBound, false);
      }
    });
  });

  describe("Approval detail and POST /api/mobile/governed-work/approvals/:planId/:action", () => {
    it("reads an approval plan detail and rejects malformed plan IDs", async () => {
      const badRes = await fetch(
        `${apiBaseUrl}/api/mobile/governed-work/approvals/not-a-valid-plan`,
        { headers: { Authorization: `Bearer ${signedInToken}` } },
      );
      assert.equal(badRes.status, 400);

      gatewayResponder = (req) => {
        if (req.path === "/api/v1/govern/approvals/xpl_plan_01") {
          return {
            status: 200,
            body: {
              review: {
                planId: "xpl_plan_01",
                capabilityId: "github.pr.merge",
                risk: "high",
                reversibility: "irreversible",
                effects: [
                  {
                    operation: "merge",
                    targetType: "pull_request",
                    targetId: "PR-88",
                    description: "Merge PR-88 into main",
                  },
                ],
              },
            },
          };
        }
        return { status: 404, body: { error: "not_found" } };
      };

      const okRes = await fetch(
        `${apiBaseUrl}/api/mobile/governed-work/approvals/xpl_plan_01`,
        {
          headers: {
            Authorization: `Bearer ${signedInToken}`,
            "x-gateway-authorization": "Bearer gw-review",
          },
        },
      );
      assert.equal(okRes.status, 200);
      const okData = (await okRes.json()) as {
        state: string;
        review: { planId: string; capabilityId: string } | null;
      };
      assert.equal(okData.state, "ok");
      assert.equal(okData.review?.planId, "xpl_plan_01");
      assert.equal(okData.review?.capabilityId, "github.pr.merge");
    });

    it("rejects invalid planId, action, or request body with 400 before calling Gateway", async () => {
      const badCalls = [
        { path: "/api/mobile/governed-work/approvals/bad_id/approve", body: {} },
        { path: "/api/mobile/governed-work/approvals/xpl_plan_01/delete", body: {} },
        {
          path: "/api/mobile/governed-work/approvals/xpl_plan_01/approve",
          body: { reason: 12345 },
        },
      ];

      for (const call of badCalls) {
        const res = await fetch(`${apiBaseUrl}${call.path}`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${signedInToken}`,
            "content-type": "application/json",
          },
          body: JSON.stringify(call.body),
        });
        assert.equal(res.status, 400, call.path);
      }
      assert.equal(gatewayRequests.length, 0);
    });

    it("forwards live approve and reject mutations to the paired Gateway", async () => {
      const gatewayGrant = "Bearer gw-workspace-jwt-approver";
      const correlationId = `corr-approve-${testRunId}`;
      gatewayResponder = () => ({ status: 200, body: { ok: true } });

      const approveRes = await fetch(
        `${apiBaseUrl}/api/mobile/governed-work/approvals/xpl_plan_01/approve`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${signedInToken}`,
            "x-gateway-authorization": gatewayGrant,
            "x-correlation-id": correlationId,
            "content-type": "application/json",
          },
          body: JSON.stringify({ reason: "Verified reversible effects on mobile" }),
        },
      );
      assert.equal(approveRes.status, 200);
      const approveBody = (await approveRes.json()) as {
        ok: boolean;
        planId: string;
        action: string;
        message: string;
      };
      assert.equal(approveBody.ok, true);
      assert.equal(approveBody.planId, "xpl_plan_01");
      assert.equal(approveBody.action, "approve");
      assert.match(approveBody.message, /approve decision for xpl_plan_01/);

      assert.equal(gatewayRequests.length, 1);
      assert.equal(gatewayRequests[0].method, "POST");
      assert.equal(
        gatewayRequests[0].path,
        "/api/v1/govern/approvals/xpl_plan_01/approve",
      );
      assert.equal(gatewayRequests[0].headers["authorization"], gatewayGrant);
      assert.equal(gatewayRequests[0].headers["x-correlation-id"], correlationId);
      assert.deepEqual(gatewayRequests[0].body, {
        reason: "Verified reversible effects on mobile",
      });

      const rejectRes = await fetch(
        `${apiBaseUrl}/api/mobile/governed-work/approvals/xpl_plan_02/reject`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${signedInToken}`,
            "x-gateway-authorization": gatewayGrant,
            "content-type": "application/json",
          },
          body: JSON.stringify({ reason: "Requires desktop audit" }),
        },
      );
      assert.equal(rejectRes.status, 200);
      const rejectBody = (await rejectRes.json()) as {
        ok: boolean;
        planId: string;
        action: string;
      };
      assert.equal(rejectBody.ok, true);
      assert.equal(rejectBody.planId, "xpl_plan_02");
      assert.equal(rejectBody.action, "reject");
      assert.equal(
        gatewayRequests[1].path,
        "/api/v1/govern/approvals/xpl_plan_02/reject",
      );
      assert.deepEqual(gatewayRequests[1].body, {
        reason: "Requires desktop audit",
      });
    });

    it("surfaces Gateway refusal codes (unbound/denied/unavailable/gateway_unconfigured) on approval mutations", async () => {
      const cases: Array<{
        label: string;
        setup: () => void;
        expectedHttp: number;
        expectedCode: string;
      }> = [
        {
          label: "401 -> 401 unbound",
          setup: () => {
            gatewayResponder = () => ({ status: 401, body: { error: "unbound" } });
          },
          expectedHttp: 401,
          expectedCode: "unbound",
        },
        {
          label: "403 -> 403 denied",
          setup: () => {
            gatewayResponder = () => ({ status: 403, body: { error: "denied" } });
          },
          expectedHttp: 403,
          expectedCode: "denied",
        },
        {
          label: "503 -> 502 unavailable",
          setup: () => {
            gatewayResponder = () => ({ status: 503, body: { error: "down" } });
          },
          expectedHttp: 502,
          expectedCode: "unavailable",
        },
        {
          label: "unconfigured -> 502 gateway_unconfigured",
          setup: () => {
            setGatewayEnv(null);
          },
          expectedHttp: 502,
          expectedCode: "gateway_unconfigured",
        },
      ];

      for (const tc of cases) {
        setGatewayEnv(gatewayBaseUrl);
        tc.setup();
        const res = await fetch(
          `${apiBaseUrl}/api/mobile/governed-work/approvals/xpl_plan_01/approve`,
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${signedInToken}`,
              "content-type": "application/json",
            },
            body: JSON.stringify({}),
          },
        );
        assert.equal(res.status, tc.expectedHttp, tc.label);
        const body = (await res.json()) as { code: string };
        assert.equal(body.code, tc.expectedCode, tc.label);
      }
    });

    it("returns the read-only test preview for GET /api/mobile/governed-work/approvals/xpl_test_* without calling Gateway", async () => {
      gatewayResponder = () => {
        throw new Error("Gateway must not be called for xpl_test_* previews");
      };

      const testPlanIds = ["xpl_test_alert_m9z123", "xpl_test"];

      for (const gatewayConfigured of [true, false]) {
        setGatewayEnv(gatewayConfigured ? gatewayBaseUrl : null);

        for (const planId of testPlanIds) {
          const res = await fetch(
            `${apiBaseUrl}/api/mobile/governed-work/approvals/${planId}`,
            {
              headers: {
                Authorization: `Bearer ${signedInToken}`,
                "x-gateway-authorization": "Bearer gw-should-not-be-called",
              },
            },
          );
          assert.equal(
            res.status,
            200,
            `${planId} (gatewayConfigured=${String(gatewayConfigured)})`,
          );
          assert.equal(res.headers.get("cache-control"), "private, no-store");

          const body = (await res.json()) as {
            state: string;
            source: string;
            message: string;
            review: {
              planId: string;
              planHash: string | null;
              capabilityId: string;
              toolCapabilityId: string;
              risk: string;
              reversibility: string;
              status: string;
              effects: Array<{
                operation: string;
                targetType: string;
                targetId: string | null;
                description: string;
              }>;
            } | null;
          };

          assert.equal(body.state, "ok");
          assert.equal(body.source, "test_alert");
          assert.match(body.message, /Test approval alert verified/i);
          assert.ok(body.review);
          assert.equal(body.review.planId, planId);
          assert.equal(body.review.planHash, null);
          assert.equal(
            body.review.capabilityId,
            "spine.notifications.test_alert",
          );
          assert.equal(
            body.review.toolCapabilityId,
            "spine.notifications.verify_delivery",
          );
          assert.equal(body.review.risk, "high");
          assert.equal(body.review.reversibility, "reversible");
          assert.equal(body.review.status, "test");
          assert.equal(body.review.effects.length, 1);
          assert.equal(body.review.effects[0].operation, "verify");
          assert.equal(
            body.review.effects[0].targetType,
            "mobile_notification",
          );
          assert.equal(body.review.effects[0].targetId, testUserSub);
        }
      }

      assert.equal(gatewayRequests.length, 0);
    });

    it("blocks approve and reject mutations on xpl_test_* plans with 400 test_plan_read_only without calling Gateway", async () => {
      gatewayResponder = () => {
        throw new Error("Gateway must not be called for xpl_test_* mutations");
      };

      const mutationCases = [
        { planId: "xpl_test_alert_m9z123", action: "approve" },
        { planId: "xpl_test_alert_m9z123", action: "reject" },
        { planId: "xpl_test", action: "approve" },
      ];

      for (const tc of mutationCases) {
        const res = await fetch(
          `${apiBaseUrl}/api/mobile/governed-work/approvals/${tc.planId}/${tc.action}`,
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${signedInToken}`,
              "x-gateway-authorization": "Bearer gw-should-not-be-called",
              "content-type": "application/json",
            },
            body: JSON.stringify({ reason: "Attempting decision on test alert" }),
          },
        );
        assert.equal(res.status, 400, `${tc.planId}/${tc.action}`);
        assert.equal(res.headers.get("cache-control"), "private, no-store");
        const body = (await res.json()) as { code: string; error: string };
        assert.equal(body.code, "test_plan_read_only");
        assert.match(body.error, /read-only/i);
      }

      assert.equal(gatewayRequests.length, 0);
    });
  });

  describe("Expo web sign-in redirect (GET /api/login + /api/callback)", () => {
    const webHeaders = {
      "x-forwarded-host": webApiHost,
      "x-forwarded-proto": "https",
    };

    function getCookie(res: Response, name: string): string | undefined {
      for (const header of res.headers.getSetCookie()) {
        const [pair] = header.split(";");
        const idx = pair.indexOf("=");
        if (pair.slice(0, idx) === name) {
          return decodeURIComponent(pair.slice(idx + 1));
        }
      }
      return undefined;
    }

    it("keeps an allowlisted absolute returnTo and falls back to / for foreign hosts", async () => {
      const allowed = `https://${expoWebHost}/mobile/`;
      const okRes = await fetch(
        `${apiBaseUrl}/api/login?returnTo=${encodeURIComponent(allowed)}`,
        { headers: webHeaders, redirect: "manual" },
      );
      assert.equal(okRes.status, 302);
      assert.equal(getCookie(okRes, "return_to"), allowed);

      for (const bad of [
        "https://evil.example/mobile/",
        `http://${expoWebHost}/mobile/`,
        "//evil.example/",
      ]) {
        const badRes = await fetch(
          `${apiBaseUrl}/api/login?returnTo=${encodeURIComponent(bad)}`,
          { headers: webHeaders, redirect: "manual" },
        );
        assert.equal(badRes.status, 302);
        assert.equal(getCookie(badRes, "return_to"), "/", bad);
      }
    });

    it("returns to the Expo web origin with a session token usable as a bearer", async () => {
      const returnTo = `https://${expoWebHost}/mobile/`;
      const cookie = [
        `code_verifier=${validCodeVerifier}`,
        `nonce=${expectedNonce}`,
        `state=${expectedState}`,
        `return_to=${encodeURIComponent(returnTo)}`,
      ].join("; ");

      const res = await fetch(
        `${apiBaseUrl}/api/callback?code=${expectedCode}&state=${expectedState}`,
        { headers: { ...webHeaders, cookie }, redirect: "manual" },
      );
      assert.equal(res.status, 302);
      const location = new URL(res.headers.get("location") ?? "");
      assert.equal(location.origin, `https://${expoWebHost}`);
      assert.equal(location.pathname, "/mobile/");
      const token = new URLSearchParams(location.hash.slice(1)).get(
        "session_token",
      );
      assert.ok(token && token.length >= 32);
      createdSessionIds.add(token);

      const userRes = await fetch(`${apiBaseUrl}/api/auth/user`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const userBody = (await userRes.json()) as { user: { id: string } | null };
      assert.equal(userBody.user?.id, testUserSub);

      const connRes = await fetch(`${apiBaseUrl}/api/mobile/connections`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      assert.notEqual(connRes.status, 401);
    });

    it("keeps relative returnTo redirects on the API origin without a token", async () => {
      const cookie = [
        `code_verifier=${validCodeVerifier}`,
        `nonce=${expectedNonce}`,
        `state=${expectedState}`,
        `return_to=${encodeURIComponent("/workspace")}`,
      ].join("; ");
      const res = await fetch(
        `${apiBaseUrl}/api/callback?code=${expectedCode}&state=${expectedState}`,
        { headers: { ...webHeaders, cookie }, redirect: "manual" },
      );
      assert.equal(res.status, 302);
      assert.equal(res.headers.get("location"), "/workspace");
      const sid = getCookie(res, "sid");
      if (sid) createdSessionIds.add(sid);
    });
  });

  describe("POST /api/mobile-auth/logout", () => {
    it("revokes the mobile bearer session so subsequent Gateway calls return 401", async () => {
      const logoutRes = await fetch(`${apiBaseUrl}/api/mobile-auth/logout`, {
        method: "POST",
        headers: { Authorization: `Bearer ${signedInToken}` },
      });
      assert.equal(logoutRes.status, 200);
      assert.deepEqual(await logoutRes.json(), { success: true });

      const userRes = await fetch(`${apiBaseUrl}/api/auth/user`, {
        headers: { Authorization: `Bearer ${signedInToken}` },
      });
      assert.equal(userRes.status, 200);
      assert.deepEqual(await userRes.json(), { user: null });

      const connRes = await fetch(`${apiBaseUrl}/api/mobile/connections`, {
        headers: { Authorization: `Bearer ${signedInToken}` },
      });
      assert.equal(connRes.status, 401);
    });
  });
});
