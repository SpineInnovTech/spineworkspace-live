// Verification runner: mint a short-lived HS256 MCP access token from the
// platform's own signing secret and perform a real, read-only MCP handshake.
// Prints statuses and tool names only. Never prints the token or tool output
// content (it may contain tenant data).
const { createHmac } = require("node:crypto");

const ENDPOINT = "https://mcp.spineworkspace.com/mcp";
const UA =
  "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";

const b64 = (buf) =>
  Buffer.from(buf).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/u, "");
function mint(secret, { issuer, resource, tenant, scope, ttl = 600 }) {
  const now = Math.floor(Date.now() / 1000);
  const header = b64(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payload = b64(
    JSON.stringify({
      iss: issuer,
      aud: [resource, resource.replace(/\/$/u, "") + "/mcp"],
      sub: "spine-verification-runner",
      tenant_id: tenant,
      scope,
      iat: now,
      exp: now + ttl,
    })
  );
  const signature = b64(createHmac("sha256", secret).update(`${header}.${payload}`).digest());
  return `${header}.${payload}.${signature}`;
}

async function rpc(token, session, body) {
  const headers = {
    "Content-Type": "application/json",
    Accept: "application/json, text/event-stream",
    "User-Agent": UA,
    Authorization: `Bearer ${token}`,
  };
  if (session) headers["Mcp-Session-Id"] = session;
  const res = await fetch(ENDPOINT, { method: "POST", headers, body: JSON.stringify(body) });
  const text = await res.text();
  let parsed = null;
  const ct = res.headers.get("content-type") || "";
  try {
    if (ct.includes("text/event-stream")) {
      const line = text
        .split(/\r?\n/u)
        .filter((l) => l.startsWith("data:"))
        .map((l) => l.slice(5).trim())
        .pop();
      parsed = line ? JSON.parse(line) : null;
    } else {
      parsed = text ? JSON.parse(text) : null;
    }
  } catch {
    parsed = null;
  }
  return {
    status: res.status,
    session: res.headers.get("mcp-session-id"),
    body: parsed,
    snippet: text.slice(0, 160),
  };
}

(async () => {
  const secret = process.env.OAUTH_HS256_SECRET;
  const issuer = (process.env.OAUTH_ISSUER || "https://auth.spineworkspace.com").trim();
  const resource = (process.env.OAUTH_RESOURCE || "https://mcp.spineworkspace.com").trim();
  if (!secret) throw new Error("OAUTH_HS256_SECRET missing");

  const token = mint(secret, {
    issuer,
    resource,
    tenant: process.env.SPINE_TENANT_ID || "iw-customer-zero",
    scope: "mcp:tools",
  });

  const init = await rpc(token, null, {
    jsonrpc: "2.0",
    id: 1,
    method: "initialize",
    params: {
      protocolVersion: "2025-06-18",
      capabilities: {},
      clientInfo: { name: "spine-verification-runner", version: "0.1.0" },
    },
  });
  console.log(
    `initialize      -> ${init.status}${init.session ? " session=" + String(init.session).slice(0, 8) + "…" : ""}`
  );
  if (!init.body?.result) {
    console.log("  body:", init.snippet.replace(/\s+/gu, " "));
    process.exit(0);
  }
  console.log(
    `  server: ${init.body.result.serverInfo?.name ?? "?"} v${init.body.result.serverInfo?.version ?? "?"} protocol=${init.body.result.protocolVersion ?? "?"}`
  );

  await rpc(token, init.session, { jsonrpc: "2.0", method: "notifications/initialized" });

  const list = await rpc(token, init.session, { jsonrpc: "2.0", id: 2, method: "tools/list" });
  const tools = list.body?.result?.tools ?? null;
  console.log(
    `tools/list      -> ${list.status}${tools ? " tools=" + tools.length : " (no tools)"}`
  );
  if (tools)
    console.log(
      "  names:",
      tools
        .map((t) => t.name)
        .sort()
        .join(", ")
    );

  if (tools?.length) {
    const target =
      tools.find((t) => t.name === "get_context") || tools.find((t) => /read|get/u.test(t.name));
    if (target) {
      const call = await rpc(token, init.session, {
        jsonrpc: "2.0",
        id: 3,
        method: "tools/call",
        params: { name: target.name, arguments: {} },
      });
      const result = call.body?.result;
      console.log(
        `tools/call ${target.name} -> ${call.status} isError=${result?.isError ?? "?"} blocks=${Array.isArray(result?.content) ? result.content.length : 0}`
      );
      if (result?.isError)
        console.log("  reason:", JSON.stringify(result.content?.[0]?.text ?? "").slice(0, 300));
      else if (call.body?.error)
        console.log("  error:", JSON.stringify(call.body.error).slice(0, 200));
    }
  }
})();
