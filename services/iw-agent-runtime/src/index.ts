import { Hono } from "hono";
import { cors } from "hono/cors";
import type { Env } from "./types";
import { TwinAgent } from "./twin-agent";
import { TenantBrainDO } from "./tenant-brain-do";

// Export Durable Object classes for Cloudflare registration
export { TwinAgent, TenantBrainDO };

const app = new Hono<{ Bindings: Env; Variables: { tenantId: string } }>();

app.use("*", cors());

// ============================================================================
// Authentication & Verification Middleware (Tenant Isolation)
// ============================================================================

app.use("*", async (c, next) => {
  const path = c.req.path;
  if (path === "/health" || path === "/") {
    return await next();
  }

  // 1. Enforce presence of x-tenant-id header
  const tenantId = c.req.header("x-tenant-id");
  if (!tenantId) {
    return c.json({ error: "Unauthorized: Missing x-tenant-id header" }, 400);
  }

  c.set("tenantId", tenantId);

  // 2. Validate token or signature (JWT / HMAC / X-IW-Agent-Key)
  const authHeader = c.req.header("Authorization");
  const agentKey = c.req.header("X-IW-Agent-Key");

  if (c.env.JWT_SECRET) {
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return c.json({ error: "Unauthorized: Missing or invalid Authorization header" }, 401);
    }
    const token = authHeader.split(" ")[1];
    const isValid = await verifySignature(token, c.env.JWT_SECRET);
    if (!isValid) {
      return c.json({ error: "Unauthorized: Signature validation failed" }, 401);
    }

    // Decode and verify tenant_id claim in JWT matches path/header tenantId
    try {
      const parts = token.split(".");
      const payload = JSON.parse(atob(parts[1].replace(/-/g, "+").replace(/_/g, "/")));
      const jwtTenant = payload.tenantId || payload.tenant_id;
      if (jwtTenant && jwtTenant !== tenantId) {
        return c.json({ error: "Unauthorized: Tenant ID mismatch in JWT" }, 403);
      }
    } catch {
      return c.json({ error: "Unauthorized: Invalid JWT payload structure" }, 401);
    }
  } else if (agentKey) {
    // Fallback to shared API key verification if JWT_SECRET is not configured
    const expectedKey = c.env.DEFAULT_TENANT_ID || "iw-customer-zero";
    if (agentKey !== expectedKey && agentKey !== c.env.ENVIRONMENT) {
      return c.json({ error: "Unauthorized: Invalid agent key" }, 401);
    }
  }

  await next();
});

// Helper: HMAC SHA-256 signature verification for JWT/Simple tokens
async function verifySignature(token: string, secret: string): Promise<boolean> {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return false; // Not a JWT

    const [headerB64, payloadB64, signatureB64] = parts;
    const encoder = new TextEncoder();
    const data = encoder.encode(`${headerB64}.${payloadB64}`);
    const keyData = encoder.encode(secret);

    const cryptoKey = await crypto.subtle.importKey(
      "raw",
      keyData,
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["verify"]
    );

    const signature = byteDecode(signatureB64.replace(/-/g, "+").replace(/_/g, "/"));
    return await crypto.subtle.verify("HMAC", cryptoKey, signature as any, data);
  } catch {
    return false;
  }
}

function byteDecode(b64: string): Uint8Array {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

// ============================================================================
// HEALTH CHECK (Startup Connectivity Verification)
// ============================================================================

app.get("/health", async (c) => {
  const status: Record<string, string> = {
    service: "iw-agent-runtime",
    status: "ok",
    environment: c.env.ENVIRONMENT || "development",
  };

  const services = [
    { name: "INTELLIGENCE", binding: c.env.INTELLIGENCE },
    { name: "PIPELINE", binding: c.env.PIPELINE },
    { name: "CONTINUITY", binding: c.env.CONTINUITY },
    { name: "CONNECTOR", binding: c.env.CONNECTOR },
    { name: "KNOWLEDGE", binding: c.env.KNOWLEDGE },
    { name: "HERMES", binding: c.env.HERMES },
  ];

  const checkPromises = services.map(async (s) => {
    if (!s.binding) {
      status[s.name] = "missing_binding";
      return;
    }
    try {
      const res = await s.binding.fetch(new Request("http://internal/health")).catch(() => null);
      status[s.name] = res && res.ok ? "connected" : "degraded";
    } catch {
      status[s.name] = "unreachable";
    }
  });

  await Promise.all(checkPromises);

  // Check database connections
  status["D1"] = c.env.D1 ? "available" : "missing";
  status["CACHE"] = c.env.CACHE ? "available" : "missing";

  const isDegraded = Object.values(status).some(
    (v) => v === "degraded" || v === "unreachable" || v === "missing_binding"
  );

  return c.json(status, isDegraded ? 503 : 200);
});

app.get("/", (c) => {
  return c.json({
    service: "iw-agent-runtime",
    role: "user-facing-twin-agent-runtime",
    version: "1.0.0",
    docs: "/health"
  });
});

// ============================================================================
// TenantBrainDO Routes (/do/brain/:tenant_id/*)
// ============================================================================

app.all("/do/brain/:tenant_id/*", async (c) => {
  const jwtTenant = c.get("tenantId");
  const pathTenant = c.req.param("tenant_id");

  if (jwtTenant !== pathTenant) {
    return c.json({ error: "Tenant mismatch" }, 403);
  }

  const id = c.env.TENANT_BRAIN.idFromName(pathTenant);
  const brain = c.env.TENANT_BRAIN.get(id);

  // Rewrite request URL to strip the prefix for DO local routing if needed,
  // or pass directly so the DO can parse it
  return await brain.fetch(c.req.raw);
});

// ============================================================================
// TwinAgent Dynamic Routes (/v1/twin/:userId/*)
// ============================================================================

app.all("/v1/twin/:userId/*", async (c) => {
  const tenantId = c.get("tenantId");
  const userId = c.req.param("userId");

  // Route deterministically using a composite key of tenant + user
  const id = c.env.TWIN_AGENT.idFromName(`${tenantId}_${userId}`);
  const twin = c.env.TWIN_AGENT.get(id);

  return await twin.fetch(c.req.raw);
});

// ============================================================================
// Default Export (Cloudflare Worker)
// ============================================================================

export default app;
