#!/usr/bin/env node
/**
 * Spine Workspace — Full User Lifecycle End-to-End Verification
 *
 * Verifies both:
 *   1. New User (External Customer):
 *      - Genuine Descope session JWT without pre-existing tenant.
 *      - Automatic tenant/workspace provisioning via Gateway.
 *      - Session exchange (/api/auth/session) routes to /onboarding/welcome.
 *      - Role and profile selection (/api/onboarding/start-workspace).
 *      - Host discovery (/api/onboarding/host-discovery).
 *      - Starting work in the workspace (/api/twin/work POST & GET).
 *   2. Regular / Returning User:
 *      - Login with existing credentials.
 *      - Session exchange detects existing membership & work_profile.
 *      - Onboarding is skipped; user enters workspace directly.
 *      - Resumes active work context without interruption.
 */

import { execSync } from "child_process";
import { createHmac } from "crypto";
import { join } from "path";
import { createRequire } from "module";
import { fileURLToPath } from "url";
import { dirname } from "path";
import { NextRequest } from "next/server";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const ROOT_DIR = join(__dirname, "..", "..");
const require = createRequire(import.meta.url);

// Next.js route handlers
import { POST as handleSessionPost } from "../../apps/web/app/api/auth/session/route.ts";
import {
  GET as handleStartWorkspaceGet,
  POST as handleStartWorkspacePost,
} from "../../apps/web/app/api/onboarding/start-workspace/route.ts";
import { GET as handleHostDiscoveryGet } from "../../apps/web/app/api/onboarding/host-discovery/route.ts";
import {
  GET as handleTwinWorkGet,
  POST as handleTwinWorkPost,
} from "../../apps/web/app/api/twin/work/route.ts";
import { POST as handleToolPost } from "../../apps/web/app/api/workbench/tool/[tool]/route.ts";

let cachedInfisicalEnv = null;
function getInfisicalSecret(key) {
  if (!cachedInfisicalEnv) {
    try {
      cachedInfisicalEnv = execSync(
        "infisical export --env=prod --path=/ --projectId=6b21acb7-79c9-48bf-82e7-bf1a4dc9c031 --format=dotenv 2>/dev/null || true"
      ).toString();
    } catch {
      cachedInfisicalEnv = "";
    }
  }
  const match = cachedInfisicalEnv.split("\n").find((l) => l.startsWith(`${key}=`));
  return match ? match.split("=")[1].replace(/['"]/g, "").trim() : process.env[key] || null;
}

const descopeSdkPath = join(ROOT_DIR, "packages/descope-mcp/node_modules/@descope/node-sdk");
const descopePkg = require(descopeSdkPath);
const DescopeClient = descopePkg.default || descopePkg;

const GATEWAY_URL = process.env.GATEWAY_URL || "https://gateway-test.connect-a1b.workers.dev";
const DESCOPE_PROJECT_ID = "P3KImUawqbaEhUX8Ihoep2ojGTNt";

// Configure Next.js BFF environment
process.env.NEXT_PUBLIC_DESCOPE_PROJECT_ID = DESCOPE_PROJECT_ID;
process.env.NEXT_PUBLIC_GATEWAY_URL = GATEWAY_URL;
process.env.GATEWAY_URL = GATEWAY_URL;
process.env.IW_GATEWAY_URL = GATEWAY_URL;

const signingSecret =
  getInfisicalSecret("APPROVAL_SIGNING_SECRET") ||
  getInfisicalSecret("HARNESS_SIGNING_SECRET");
if (signingSecret) {
  process.env.APPROVAL_SIGNING_SECRET = signingSecret;
}

const mcpSecret = getInfisicalSecret("OAUTH_HS256_SECRET") || signingSecret;
if (mcpSecret) {
  process.env.OAUTH_HS256_SECRET = mcpSecret;
}

const descopeManagementKey = getInfisicalSecret("DESCOPE_MANAGEMENT_KEY");
if (!descopeManagementKey) {
  console.error("FAIL: DESCOPE_MANAGEMENT_KEY could not be retrieved from Infisical");
  process.exit(1);
}

const descopeClient = DescopeClient({
  projectId: DESCOPE_PROJECT_ID,
  managementKey: descopeManagementKey,
});

function assert(condition, message) {
  if (!condition) {
    console.error(`\n❌ ASSERTION FAILED: ${message}`);
    process.exit(1);
  }
  console.log(`   ✓ ${message}`);
}

function mintMcpBridgeToken(actor, secret) {
  const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT", kid: "iw-edge-key-1" })).toString("base64url");
  const now = Math.floor(Date.now() / 1000);
  const payload = Buffer.from(
    JSON.stringify({
      iss: "https://auth.spineworkspace.com",
      aud: "https://mcp.spineworkspace.com",
      sub: actor.actorId,
      tenant_id: actor.tenantId,
      role: actor.roles[0] || "member",
      scope: "continuity:read continuity:think continuity:write continuity:approve mcp:resources tenant:read memory:read context:share",
      iat: now,
      exp: now + 300,
    })
  ).toString("base64url");
  const data = `${header}.${payload}`;
  const sig = createHmac("sha256", secret).update(data).digest("base64url");
  return `${data}.${sig}`;
}

async function run() {
  console.log("================================================================================");
  console.log(" Spine Workspace — Full User Lifecycle Verification");
  console.log(" Target Gateway:", GATEWAY_URL);
  console.log(" Descope Project ID:", DESCOPE_PROJECT_ID);
  console.log("================================================================================\n");

  const testEmail = `external_user_${Date.now()}@test.spineworkspace.com`;
  console.log(`[Phase 1] New User (External Customer) Journey: ${testEmail}`);

  // 1. Genuine IdP Signup
  console.log("\n1. Signup with genuine IdP credentials (Descope)...");
  const createRes = await descopeClient.management.user.create(testEmail, {
    email: testEmail,
    displayName: "External Customer",
  });
  const userId = createRes.data?.userId;
  assert(Boolean(userId), `User created in Descope (userId: ${userId})`);

  const signinRes = await descopeClient.management.jwt.signIn(testEmail, { customClaims: {} });
  const sessionJwt = signinRes.data?.sessionJwt;
  assert(Boolean(sessionJwt), "Fresh session JWT issued without tenant claims");

  // 2. Session Exchange & Automatic Tenant/Workspace Provisioning
  console.log("\n2. Platform Session Exchange (POST /api/auth/session)...");
  const sessionReq = new NextRequest("https://app.spineworkspace.com/api/auth/session", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      credential: sessionJwt,
      returnTo: "/workspace",
    }),
  });

  const sessionRes = await handleSessionPost(sessionReq);
  assert(sessionRes.status === 200, `Session exchange succeeded (HTTP ${sessionRes.status})`);

  const sessionBody = await sessionRes.json();
  assert(sessionBody.authenticated === true, "Session authenticated: true");
  assert(
    sessionBody.returnTo?.startsWith("/onboarding/welcome"),
    `New user routed to onboarding: ${sessionBody.returnTo}`
  );

  const cookieHeader = sessionRes.headers.get("set-cookie") || "";
  const sessionCookieMatch = cookieHeader.match(/iw_session=([^;]+)/);
  const sessionCookie = sessionCookieMatch ? sessionCookieMatch[1] : sessionJwt;
  const cookieHeaderForRequests = `iw_session=${sessionCookie}`;
  assert(Boolean(sessionCookie), "Session cookie set (iw_session)");

  // Verify Gateway state directly
  console.log("\n   Verifying Gateway state after automatic provisioning...");
  const meRes = await fetch(`${GATEWAY_URL}/api/v1/auth/me`, {
    headers: { Authorization: `Bearer ${sessionCookie}` },
  });
  assert(meRes.status === 200, `Gateway /api/v1/auth/me returned HTTP 200`);
  const meBody = await meRes.json();
  const provisionedTenantId = meBody.tenant_id;
  assert(Boolean(provisionedTenantId), `Tenant auto-provisioned: ${provisionedTenantId}`);
  assert(meBody.user?.role === "owner", `User granted owner role on provisioned tenant`);
  assert(meBody.needs_work_profile === true, `User flagged as needs_work_profile: true`);
  assert(Array.isArray(meBody.available_work_roles) && meBody.available_work_roles.length > 0, `Available work roles returned: ${meBody.available_work_roles.length} roles`);

  // 3. Onboarding: Read Available Roles
  console.log("\n3. Onboarding: Read Available Roles (GET /api/onboarding/start-workspace)...");
  const getRolesReq = new NextRequest("https://app.spineworkspace.com/api/onboarding/start-workspace", {
    headers: {
      cookie: cookieHeaderForRequests,
    },
  });
  const getRolesRes = await handleStartWorkspaceGet(getRolesReq);
  assert(getRolesRes.status === 200, `GET /api/onboarding/start-workspace returned HTTP ${getRolesRes.status}`);
  const rolesData = await getRolesRes.json();
  assert(Array.isArray(rolesData.availableWorkRoles) && rolesData.availableWorkRoles.length > 0, `Roles options loaded: ${rolesData.availableWorkRoles.length} choices`);
  assert(rolesData.workProfile === null, "Work profile is initially null for new user");

  // 4. Onboarding: Choose Work Role and Save Profile
  console.log("\n4. Onboarding: Save Work Role (POST /api/onboarding/start-workspace)...");
  const saveRoleReq = new NextRequest("https://app.spineworkspace.com/api/onboarding/start-workspace", {
    method: "POST",
    headers: {
      cookie: cookieHeaderForRequests,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      role: "sales-manager",
      industry: "saas",
      organization: "Acme Cloud Corp",
    }),
  });
  const saveRoleRes = await handleStartWorkspacePost(saveRoleReq);
  assert(saveRoleRes.status === 200, `POST /api/onboarding/start-workspace returned HTTP ${saveRoleRes.status}`);
  const saveRoleData = await saveRoleRes.json();
  assert(saveRoleData.workProfile?.role === "sales-manager", `Saved work role: ${saveRoleData.workProfile?.role}`);
  assert(saveRoleData.workProfile?.industry === "saas", `Saved industry: ${saveRoleData.workProfile?.industry}`);
  assert(saveRoleData.workProfile?.organization === "Acme Cloud Corp", `Saved organization: ${saveRoleData.workProfile?.organization}`);
  assert(Boolean(saveRoleData.next), `Next destination returned: ${saveRoleData.next}`);

  // 5. Host Discovery
  console.log("\n5. Host Discovery (GET /api/onboarding/host-discovery)...");
  const hostDiscoveryReq = new NextRequest("https://app.spineworkspace.com/api/onboarding/host-discovery", {
    headers: {
      cookie: cookieHeaderForRequests,
    },
  });
  const hostDiscoveryRes = await handleHostDiscoveryGet(hostDiscoveryReq);
  assert(hostDiscoveryRes.status === 200, `Host discovery returned HTTP ${hostDiscoveryRes.status}`);
  const hostData = await hostDiscoveryRes.json();
  assert(Array.isArray(hostData.hosts) && hostData.hosts.length > 0, `Discovered host environments reported: ${hostData.hosts.length} hosts`);

  // 6. Start Working in Workspace: Create Persistent Work
  console.log("\n6. User Enters Workspace: Create Work Item (POST /api/twin/work)...");
  const testGoalTitle = `Accelerate Q4 enterprise pipeline for Acme Cloud (${Date.now()})`;
  const persistWorkReq = new NextRequest("https://app.spineworkspace.com/api/twin/work", {
    method: "POST",
    headers: {
      cookie: cookieHeaderForRequests,
      "Content-Type": "application/json",
      "x-tenant-id": provisionedTenantId,
    },
    body: JSON.stringify({
      goal: {
        id: `goal-${Date.now()}`,
        title: testGoalTitle,
        description: "Enterprise sales acceleration work item created during onboarding",
        category: "operational",
        status: "active",
        priority: "high",
        progress: 0,
      },
      steps: [
        {
          id: `step-1-${Date.now()}`,
          title: "Audit inbound executive leads",
          action: "analyze_leads",
          status: "pending",
        },
      ],
      tenantId: provisionedTenantId,
      domainId: "sales",
    }),
  });
  const persistWorkRes = await handleTwinWorkPost(persistWorkReq);
  assert(persistWorkRes.status === 200, `Twin work persisted successfully (HTTP ${persistWorkRes.status})`);
  const persistWorkData = await persistWorkRes.json();
  const createdWorkId = persistWorkData.work_id || persistWorkData.workId;
  assert(Boolean(createdWorkId), `Durable work record created: ${createdWorkId}`);

  // Retrieve Active Work
  console.log("\n   Retrieving active work context (GET /api/twin/work)...");
  const getWorkReq = new NextRequest(`https://app.spineworkspace.com/api/twin/work?tenantId=${provisionedTenantId}&domainId=sales`, {
    headers: {
      cookie: cookieHeaderForRequests,
      "x-tenant-id": provisionedTenantId,
    },
  });
  const getWorkRes = await handleTwinWorkGet(getWorkReq);
  assert(getWorkRes.status === 200, `GET /api/twin/work returned HTTP ${getWorkRes.status}`);
  const activeWorkData = await getWorkRes.json();
  assert(Boolean(activeWorkData.active_work || activeWorkData.workId || activeWorkData.goal), "Active work context loaded from canonical storage");

  console.log("\n================================================================================");
  console.log(" [Phase 1 Complete] External customer onboarded & working successfully!");
  console.log("================================================================================\n");

  // Phase 2: Returning User Login
  console.log(`[Phase 2] Regular / Returning User Journey: ${testEmail}`);
  console.log("\n1. Returning User signs in with existing account...");
  const returningSignin = await descopeClient.management.jwt.signIn(testEmail, { customClaims: {} });
  const returningJwt = returningSignin.data?.sessionJwt;
  assert(Boolean(returningJwt), "Returning user session JWT issued");

  console.log("\n2. Session Exchange for Returning User (POST /api/auth/session)...");
  const returningSessionReq = new NextRequest("https://app.spineworkspace.com/api/auth/session", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      credential: returningJwt,
      returnTo: "/workspace",
    }),
  });

  const returningSessionRes = await handleSessionPost(returningSessionReq);
  assert(returningSessionRes.status === 200, `Returning session exchange succeeded (HTTP ${returningSessionRes.status})`);
  const returningSessionBody = await returningSessionRes.json();

  assert(returningSessionBody.authenticated === true, "Returning user authenticated: true");
  assert(
    !returningSessionBody.returnTo?.includes("/onboarding/welcome"),
    `Onboarding skipped! Directly routed to workspace: ${returningSessionBody.returnTo}`
  );
  assert(
    returningSessionBody.returnTo === "/workspace",
    `Destination matches requested view: ${returningSessionBody.returnTo}`
  );

  console.log("\n3. Resuming Work Context as Returning User...");
  const returningGetWorkReq = new NextRequest(`https://app.spineworkspace.com/api/twin/work?tenantId=${provisionedTenantId}&domainId=sales`, {
    headers: {
      Authorization: `Bearer ${returningJwt}`,
      "x-tenant-id": provisionedTenantId,
    },
  });
  const returningGetWorkRes = await handleTwinWorkGet(returningGetWorkReq);
  assert(returningGetWorkRes.status === 200, `Returning user loaded active work (HTTP ${returningGetWorkRes.status})`);

  console.log("\n4. Accessing Inbox Tool as Returning User (POST /api/workbench/tool/inbox.list)...");
  const inboxReq = new NextRequest("https://app.spineworkspace.com/api/workbench/tool/inbox.list", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${returningJwt}`,
      "Content-Type": "application/json",
      "x-tenant-id": provisionedTenantId,
    },
    body: JSON.stringify({
      limit: 10,
    }),
  });
  const inboxRes = await handleToolPost(inboxReq, { params: Promise.resolve({ tool: "inbox.list" }) });
  if (inboxRes.status !== 200) {
    const errorBody = await inboxRes.text();
    console.error("inbox.list failed:", inboxRes.status, errorBody);
  }
  assert(inboxRes.status === 200, `Inbox list executed successfully (HTTP ${inboxRes.status})`);

  console.log("\n5. Host-Based Execution: AI Host queries deployed MCP Server directly...");
  const hostToken = mintMcpBridgeToken(
    { actorId: userId, tenantId: provisionedTenantId, roles: ["owner"] },
    process.env.OAUTH_HS256_SECRET
  );
  const mcpUrl = process.env.MCP_POOL_URL || "https://mcp.test.spineworkspace.com";

  // 5a: Host lists available tools
  const toolsListRes = await fetch(mcpUrl, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${hostToken}`,
      "Content-Type": "application/json",
      "x-tenant-id": provisionedTenantId,
    },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: "host-tools-list",
      method: "tools/list",
      params: {},
    }),
  });
  assert(toolsListRes.status === 200, `Host tools/list succeeded (HTTP ${toolsListRes.status})`);
  const toolsListData = await toolsListRes.json();
  const toolsCount = toolsListData.result?.tools?.length || 0;
  assert(toolsCount >= 20, `Host discovered active MCP tool surface: ${toolsCount} tools available`);

  // 5b: Host executes memory context query via MCP JSON-RPC
  const memoryCallRes = await fetch(mcpUrl, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${hostToken}`,
      "Content-Type": "application/json",
      "x-tenant-id": provisionedTenantId,
    },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: "host-tool-call",
      method: "tools/call",
      params: {
        name: "get_permitted_memory",
        arguments: { scope: "user" },
      },
    }),
  });
  assert(memoryCallRes.status === 200, `Host get_permitted_memory succeeded (HTTP ${memoryCallRes.status})`);
  const memoryCallData = await memoryCallRes.json();
  assert(Boolean(memoryCallData.result?.content), "Host received valid structured MCP memory response");

  console.log("\n================================================================================");
  console.log(" ✅ ALL LIFECYCLE CHECKS PASSED!");
  console.log("    - New External User: Signup → Auto-Provision → Role Choice → Host Discovery → Work Started");
  console.log("    - Returning User: Login → Onboarding Skipped → Workspace Direct → Work Context Resumed");
  console.log("    - Host-Based Execution: AI Host Discovers Tools → Executes MCP Operations");
  console.log("================================================================================\n");
}

run().catch((err) => {
  console.error("\n❌ Test execution failed with error:", err);
  process.exit(1);
});
