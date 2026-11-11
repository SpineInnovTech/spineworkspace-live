/** Loopback-only browser fixture: real invitation/provisioning owners and SQLite; synthetic identity transport. */
import { createServer } from "node:http";
import { createServer as createHttpsServer } from "node:https";
import { readFileSync } from "node:fs";
import { generateKeyPairSync, sign } from "node:crypto";
import { DatabaseSync, type SQLInputValue } from "node:sqlite";
import { handleInvitationEntry as gatewayInvite } from "../../../../services/gateway/src/invitation-entry";
import { handleInvitationEntry as tenantInvite } from "../../../../services/tenants/src/invitation-entry";
import {
  provisionExternalWorkspace,
  type WorkspaceDb,
} from "../../../../services/gateway/src/external-workspace";
import { workProfileFromMetadata } from "../../../../packages/workbench-config/src/work-profile";
import { verifyNeonAuthJwt } from "../../../../packages/types/src/neon-auth";
import { buildMeResponse, routeAuthRequest } from "../../../../services/gateway/src/auth";
import type { Env } from "../../../../services/gateway/src/index";
const web = process.env.FIXTURE_WEB_ORIGIN!,
  gateway = process.env.FIXTURE_GATEWAY_ORIGIN!,
  issuer = process.env.NEON_AUTH_URL!;
for (const origin of [web, gateway, issuer])
  if (!["127.0.0.1", "localhost"].includes(new URL(origin).hostname))
    throw new Error("Loopback required");
const raw = new DatabaseSync(":memory:");
raw.exec(`CREATE TABLE tenants(id TEXT PRIMARY KEY,name TEXT NOT NULL,slug TEXT NOT NULL,plan TEXT DEFAULT 'free',status TEXT DEFAULT 'active',settings TEXT DEFAULT '{}',metadata TEXT DEFAULT '{}',created_at TEXT,updated_at TEXT,tenant_id TEXT);
CREATE TABLE tenant_users(id TEXT PRIMARY KEY,tenant_id TEXT,principal_id TEXT,email TEXT,name TEXT,role TEXT,status TEXT,metadata TEXT DEFAULT '{}',created_at TEXT,updated_at TEXT,UNIQUE(tenant_id,principal_id),UNIQUE(tenant_id,email));
CREATE TABLE workspaces(id TEXT PRIMARY KEY,tenant_id TEXT,name TEXT,type TEXT,settings TEXT,created_at TEXT,updated_at TEXT);
CREATE TABLE tenant_spine_config(tenant_id TEXT PRIMARY KEY,domains TEXT,industry TEXT,schema_version TEXT,subscription_tier TEXT,created_at TEXT,updated_at TEXT);
CREATE TABLE membership_audit(id TEXT PRIMARY KEY,tenant_id TEXT,principal_id TEXT,actor_id TEXT,action TEXT,subject_id TEXT,decision TEXT,reason TEXT,policy_version TEXT,correlation_id TEXT,evidence_json TEXT,created_at TEXT);`);
function statement(sql: string, values: SQLInputValue[] = []) {
  return {
    bind: (...args: SQLInputValue[]) => statement(sql, args),
    async first() {
      return raw.prepare(sql).get(...values) ?? null;
    },
    async all() {
      return { success: true, results: raw.prepare(sql).all(...values) };
    },
    async run() {
      const result = raw.prepare(sql).run(...values);
      return { success: true, meta: { changes: Number(result.changes) } };
    },
  };
}
const db = {
  prepare: statement,
  async batch(statements: ReturnType<typeof statement>[]) {
    raw.exec("BEGIN");
    try {
      const results = [];
      for (const item of statements) results.push(await item.run());
      raw.exec("COMMIT");
      return results;
    } catch (error) {
      raw.exec("ROLLBACK");
      throw error;
    }
  },
};
const tenantEnv = { DB: db as unknown as D1Database, NEON_AUTH_URL: issuer };
const gatewayEnv = {
  NEON_AUTH_URL: issuer,
  TENANTS: { fetch: (req: Request) => tenantInvite(req, tenantEnv) },
};
const keys = generateKeyPairSync("rsa", { modulusLength: 2048 }),
  jwk = {
    ...keys.publicKey.export({ format: "jwk" }),
    kid: "invitation-browser-fixture",
    alg: "RS256",
  };
let current: { id: string; email: string; name: string; emailVerified: boolean } | null = null;
const state = {
  denyMembership: false,
  provisions: 0,
  accepts: 0,
  signouts: 0,
  signups: 0,
  loginCalls: 0,
  tokens: 0,
  lifetime: 900,
};
function user(email: string) {
  return {
    id: email.startsWith("invited")
      ? "invited-user"
      : email.startsWith("new")
        ? "new-user"
        : "other-user",
    email,
    name: "Fixture person",
    emailVerified: true,
  };
}
function token() {
  if (!current) throw new Error("Signed out");
  const header = Buffer.from(JSON.stringify({ alg: "RS256", kid: jwk.kid })).toString("base64url"),
    payload = Buffer.from(
      JSON.stringify({
        ...current,
        sub: current.id,
        iss: issuer,
        aud: issuer,
        iat: Math.floor(Date.now() / 1000),
        exp: Math.floor(Date.now() / 1000) + state.lifetime,
      })
    ).toString("base64url");
  return `${header}.${payload}.${sign("RSA-SHA256", Buffer.from(`${header}.${payload}`), keys.privateKey).toString("base64url")}`;
}
function session() {
  return current
    ? {
        user: {
          ...current,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        session: {
          id: "fixture-session",
          userId: current.id,
          token: "opaque-fixture-session",
          expiresAt: new Date(Date.now() + 900000).toISOString(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      }
    : null;
}
function reply(res: import("node:http").ServerResponse, status: number, data: unknown) {
  res.writeHead(status, { "content-type": "application/json", "cache-control": "no-store" });
  res.end(JSON.stringify(data));
}
async function body(req: import("node:http").IncomingMessage) {
  let value = "";
  for await (const chunk of req) {
    value += chunk;
    if (value.length > 8192) throw new Error("Fixture input too large");
  }
  return value;
}
function seed() {
  raw.exec(
    "DELETE FROM membership_audit;DELETE FROM tenant_users;DELETE FROM workspaces;DELETE FROM tenant_spine_config;DELETE FROM tenants;"
  );
  const now = new Date().toISOString();
  raw
    .prepare(
      "INSERT INTO tenants(id,name,slug,created_at,updated_at) VALUES('invited-tenant','Invited fixture organization','invited',?,?)"
    )
    .run(now, now);
  raw
    .prepare(
      "INSERT INTO tenant_users VALUES('invited-membership','invited-tenant','placeholder','invited@example.test','Invitee','member','invited',?,?,?)"
    )
    .run(
      JSON.stringify({
        invitation_token: "fixture-invitation",
        invitation_expires_at: new Date(Date.now() + 3600000).toISOString(),
      }),
      now,
      now
    );
  raw
    .prepare(
      "INSERT INTO workspaces VALUES('invited-workspace','invited-tenant','Primary','production','{}',?,?)"
    )
    .run(now, now);
  Object.assign(state, {
    denyMembership: false,
    provisions: 0,
    accepts: 0,
    signouts: 0,
    signups: 0,
    loginCalls: 0,
    tokens: 0,
    lifetime: 900,
  });
  current = null;
}
seed();
createHttpsServer(
  {
    cert: readFileSync(process.env.FIXTURE_CERT!),
    key: readFileSync(process.env.FIXTURE_CERT_KEY!),
  },
  async (req, res) => {
    try {
      res.setHeader("access-control-allow-origin", web);
      res.setHeader("access-control-allow-credentials", "true");
      res.setHeader("access-control-allow-headers", "content-type,authorization,x-requested-with");
      res.setHeader("access-control-allow-methods", "GET,POST,OPTIONS");
      if (req.method === "OPTIONS") {
        res.writeHead(204);
        res.end();
        return;
      }
      const path = new URL(req.url!, issuer).pathname;
      if (path === "/auth/.well-known/jwks.json") return reply(res, 200, { keys: [jwk] });
      if (path === "/auth/token") {
        state.tokens++;
        return reply(
          res,
          current ? 200 : 401,
          current ? { token: token() } : { error: "fixture_signed_out" }
        );
      }
      if (path === "/auth/get-session") return reply(res, 200, session());
      if (path === "/auth/sign-out") {
        state.signouts++;
        current = null;
        return reply(res, 200, { success: true });
      }
      if (path === "/auth/sign-up/email") {
        state.signups++;
        const data = JSON.parse(await body(req));
        current = { ...user(data.email), emailVerified: false };
        return reply(res, 200, { user: current, token: null });
      }
      if (path === "/auth/email-otp/verify-email") {
        const data = JSON.parse(await body(req));
        if (!current || data.email !== current.email || data.otp !== "123456")
          return reply(res, 400, { code: "INVALID_OTP" });
        current.emailVerified = true;
        return reply(res, 200, { status: true });
      }
      if (path === "/auth/sign-in/email") {
        state.loginCalls++;
        const data = JSON.parse(await body(req));
        current = user(data.email);
        return reply(res, 200, { ...session(), token: "opaque-fixture-session", redirect: false });
      }
      return reply(res, 404, { error: "fixture_identity_route_unknown", path });
    } catch {
      return reply(res, 500, { error: "fixture_identity_failed" });
    }
  }
).listen(Number(new URL(issuer).port), "127.0.0.1");
createServer(async (req, res) => {
  try {
    const url = new URL(req.url!, gateway);
    if (url.pathname === "/fixture-ready") return reply(res, 200, { fixture: true });
    if (url.pathname === "/fixture/state")
      return reply(res, 200, {
        ...state,
        current: current?.email ?? null,
        rows: raw
          .prepare("SELECT tenant_id,principal_id,status,role,metadata FROM tenant_users")
          .all()
          .map(({ metadata, ...row }) => ({
            ...row,
            work_profile: workProfileFromMetadata(metadata),
          })),
        audits: raw.prepare("SELECT action FROM membership_audit").all(),
      });
    if (url.pathname === "/fixture/control") {
      const data = JSON.parse(await body(req));
      if (data.reset) seed();
      if (data.identity) current = user(data.identity);
      if (data.unverified && current) current.emailVerified = false;
      if (data.role)
        raw.prepare("UPDATE tenant_users SET role=? WHERE id='invited-membership'").run(data.role);
      if (data.expired)
        raw.prepare("UPDATE tenant_users SET metadata=? WHERE id='invited-membership'").run(
          JSON.stringify({
            invitation_token: "fixture-invitation",
            invitation_expires_at: new Date(Date.now() - 1000).toISOString(),
          })
        );
      if (typeof data.denyMembership === "boolean") state.denyMembership = data.denyMembership;
      if (data.lifetime) state.lifetime = data.lifetime;
      return reply(res, 200, { fixture: true });
    }
    const request = new Request(url, {
      method: req.method,
      headers: req.headers as HeadersInit,
      ...(req.method !== "GET" && req.method !== "HEAD" ? { body: await body(req) } : {}),
    });
    if (url.pathname.startsWith("/api/v1/invitations/")) {
      if (url.pathname.endsWith("accept")) state.accepts++;
      const response = await gatewayInvite(request, gatewayEnv);
      res.writeHead(response.status, Object.fromEntries(response.headers));
      res.end(await response.text());
      return;
    }
    const claims = await verifyNeonAuthJwt(
      request.headers.get("authorization")?.replace(/^Bearer /, "") ?? "",
      issuer
    );
    if (!claims) return reply(res, 401, { error: "identity_required" });
    if (url.pathname === "/api/v1/onboarding/workspace" && req.method === "POST") {
      state.provisions++;
      const result = await provisionExternalWorkspace(db as unknown as WorkspaceDb, {
        userId: claims.sub,
        email: claims.email!,
        name: claims.name,
      });
      return reply(res, 200, { tenant_id: result.tenantId, workspace_id: result.workspaceId });
    }
    if (state.denyMembership)
      return reply(res, 403, { error: "fixture_current_membership_denied" });
    if (url.pathname === "/api/v1/auth/update" && req.method === "PATCH") {
      const response = await routeAuthRequest(request, {
        DB: db,
        NEON_AUTH_URL: issuer,
      } as unknown as Env);
      res.writeHead(response.status, Object.fromEntries(response.headers));
      res.end(await response.text());
      return;
    }
    const memberships = raw
      .prepare(
        "SELECT m.tenant_id,m.role,m.metadata,t.name FROM tenant_users m JOIN tenants t ON t.id=m.tenant_id WHERE m.principal_id=? AND m.status='active' AND t.status='active'"
      )
      .all(claims.sub);
    const requested = request.headers.get("x-tenant-id");
    const row = requested
      ? memberships.find((m) => m.tenant_id === requested)
      : memberships.length === 1
        ? memberships[0]
        : null;
    if (requested && !row) return reply(res, 403, { error: "membership_required" });
    if (url.pathname === "/api/v1/auth/me") {
      const workspace = row
        ? raw.prepare("SELECT id FROM workspaces WHERE tenant_id=?").get(row.tenant_id)
        : null;
      return reply(res, 200, {
        ...buildMeResponse({
          user: {
            id: claims.sub,
            email: claims.email,
            name: "Fixture person",
            role: typeof row?.role === "string" ? row.role : undefined,
          },
          tenantId: typeof row?.tenant_id === "string" ? row.tenant_id : null,
          tenant: row ? { id: String(row.tenant_id), name: String(row.name) } : null,
          membershipMetadata: row?.metadata,
          needsTenantSelection: memberships.length > 1 && !requested,
          tenants: memberships.map((m) => ({ id: String(m.tenant_id), name: String(m.name) })),
        }),
        workspace_id: workspace?.id ?? null,
      });
    }
    if (url.pathname === "/api/v1/workbench/actor") {
      if (!row) return reply(res, 403, {});
      const workspace = raw
        .prepare("SELECT id FROM workspaces WHERE tenant_id=?")
        .get(row.tenant_id);
      return reply(res, 200, {
        actor_type: "human",
        actor_id: claims.sub,
        tenant_id: row.tenant_id,
        workspace_id: workspace?.id,
        roles: [row.role],
      });
    }
    return reply(res, 503, { error: "fixture_owner_not_bound" });
  } catch {
    return reply(res, 500, { error: "fixture_transport_failed" });
  }
}).listen(Number(new URL(gateway).port), "127.0.0.1");
