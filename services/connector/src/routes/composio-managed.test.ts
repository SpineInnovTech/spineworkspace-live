import { afterEach, describe, expect, it, vi } from "vitest";
import worker from "../index";

const env = {
  GATEWAY_CONNECTOR_AUTH_SECRET: "gateway-test",
  COMPOSIO_API_KEY: "ak_composio_test",
  COMPOSIO_BASE_URL: "https://composio.test/api/v3.1",
  COMPOSIO_CALLBACK_URL: "https://platform.spineworkspace.com/integrate?broker=composio",
  MANAGED_CONNECTION_ENVIRONMENT: "development",
} as unknown as Parameters<typeof worker.fetch>[1];
const user = `sw1_${"a".repeat(40)}`;

function send(action: string, body: unknown, overrides: Record<string, unknown> = {}, secret = "gateway-test") {
  return worker.fetch(
    new Request(`https://connector.test/internal/composio/managed/${action}`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-iw-gateway-auth": secret },
      body: JSON.stringify(body),
    }),
    { ...env, ...overrides } as typeof env,
    {} as ExecutionContext
  );
}

function fixture() {
  let configs = [{ id: "ac_github1", status: "ENABLED", auth_scheme: "OAUTH2", toolkit: { slug: "github" } }];
  let accounts: unknown[] = [];
  let onLink = () => {};
  const linkBodies: unknown[] = [];
  const deletes: string[] = [];
  const revokeFlags: (string | null)[] = [];
  const keepAfterDelete = new Set<string>();
  const noRevokeJob = new Set<string>();
  const fetcher = vi.fn(async (input: string | Request, init?: RequestInit) => {
    expect(init?.redirect).toBe("manual");
    expect(new Headers(init?.headers).get("x-api-key")).toBe("ak_composio_test");
    const url = new URL(typeof input === "string" ? input : input.url);
    if (url.pathname === "/api/v3.1/auth_configs") {
      const wanted = new Set((url.searchParams.get("toolkit_slug") ?? "").split(","));
      return Response.json({ items: configs.filter((item) => wanted.has(item.toolkit.slug)) });
    }
    if (url.pathname === "/api/v3.1/connected_accounts") {
      expect(url.searchParams.get("user_ids")).toBe(user);
      const statuses = url.searchParams.get("statuses");
      // Newest-first, one page of 20, like the live API.
      const filtered = (accounts as { status: string }[]).filter((item) => !statuses || item.status === statuses);
      return Response.json({ items: filtered.slice(0, 20) });
    }
    const deleting = /^\/api\/v3\.1\/connected_accounts\/([A-Za-z0-9_-]+)$/.exec(url.pathname);
    if (deleting && init?.method === "DELETE") {
      deletes.push(deleting[1]);
      revokeFlags.push(url.searchParams.get("revoke_on_delete"));
      if (!keepAfterDelete.has(deleting[1]))
        accounts = (accounts as { id: string }[]).filter((item) => item.id !== deleting[1]);
      return Response.json(noRevokeJob.has(deleting[1]) ? { success: true } : { success: true, revoke_job_id: `rj_${deleting[1]}` });
    }
    if (url.pathname === "/api/v3.1/connected_accounts/link") {
      linkBodies.push(JSON.parse(String(init?.body)));
      onLink();
      return Response.json(
        {
          link_token: "lt_secret",
          redirect_url: "https://connect.composio.dev/link/lt_secret",
          expires_at: "2099-01-01T00:00:00Z",
          connected_account_id: "ca_private",
        },
        { status: 201 }
      );
    }
    return new Response("not found", { status: 404 });
  });
  vi.stubGlobal("fetch", fetcher);
  return {
    fetcher,
    linkBodies,
    deletes,
    revokeFlags,
    keepAfterDelete,
    noRevokeJob,
    setConfigs: (next: typeof configs) => (configs = next),
    setAccounts: (next: unknown[]) => (accounts = next),
    onLink: (fn: () => void) => (onLink = fn),
  };
}

async function revision(slug = "github") {
  const response = await send("catalog", { providers: [slug], environment: "development" });
  return ((await response.json()) as { providers: { configurationVersion?: string }[] }).providers[0]
    .configurationVersion!;
}

afterEach(() => vi.unstubAllGlobals());

describe("Composio managed broker", () => {
  it("refuses callers without the Gateway secret and unconfigured runtimes", async () => {
    fixture();
    expect((await send("catalog", {}, {}, "wrong")).status).toBe(403);
    expect((await send("catalog", {}, { COMPOSIO_API_KEY: "" })).status).toBe(503);
    expect((await send("nope", {})).status).toBe(404);
  });

  it("publishes a configuration revision only for exactly one enabled auth config", async () => {
    const f = fixture();
    const first = await revision();
    expect(first).toMatch(/^composio-personal-v1:[a-f0-9]{64}$/);
    f.setConfigs([
      { id: "ac_github1", status: "ENABLED", auth_scheme: "OAUTH2", toolkit: { slug: "github" } },
      { id: "ac_github2", status: "ENABLED", auth_scheme: "OAUTH2", toolkit: { slug: "github" } },
    ]);
    const body = (await (await send("catalog", { providers: ["github", "slack"], environment: "development" })).json()) as {
      providers: { id: string; configurationVersion?: string }[];
    };
    expect(body.providers).toEqual([{ id: "github" }, { id: "slack" }]);
    f.setConfigs([{ id: "ac_github3", status: "ENABLED", auth_scheme: "OAUTH2", toolkit: { slug: "github" } }]);
    expect(await revision()).not.toBe(first);
  });

  it("returns a Connect Link for the pseudonymous user and never the link token", async () => {
    const f = fixture();
    const configurationVersion = await revision();
    const response = await send("authorize", { providerId: "github", environment: "development", user, version: 1, configurationVersion });
    expect(response.status).toBe(200);
    const body = (await response.json()) as Record<string, string>;
    expect(body).toEqual({
      redirectUrl: "https://connect.composio.dev/link/lt_secret",
      expiresAt: "2099-01-01T00:00:00.000Z",
      configurationVersion,
    });
    expect(JSON.stringify(body)).not.toContain("ca_private");
    expect(f.linkBodies).toEqual([
      { auth_config_id: "ac_github1", user_id: user, callback_url: env.COMPOSIO_CALLBACK_URL },
    ]);
  });

  it("rejects a stale revision, a replaced config mid-flight and a non-HTTPS callback", async () => {
    const f = fixture();
    const configurationVersion = await revision();
    const stale = `composio-personal-v1:${"0".repeat(64)}`;
    expect((await send("authorize", { providerId: "github", environment: "development", user, version: 1, configurationVersion: stale })).status).toBe(409);
    f.onLink(() => f.setConfigs([{ id: "ac_other", status: "ENABLED", auth_scheme: "OAUTH2", toolkit: { slug: "github" } }]));
    expect((await send("authorize", { providerId: "github", environment: "development", user, version: 1, configurationVersion })).status).toBe(409);
    f.setConfigs([{ id: "ac_github1", status: "ENABLED", auth_scheme: "OAUTH2", toolkit: { slug: "github" } }]);
    f.onLink(() => {});
    const insecure = await send(
      "authorize",
      { providerId: "github", environment: "development", user, version: 1, configurationVersion },
      { COMPOSIO_CALLBACK_URL: "http://platform.test/integrate" }
    );
    expect(insecure.status).toBe(503);
  });

  it("maps connected-account status to the managed-connection states", async () => {
    const f = fixture();
    const configurationVersion = await revision();
    const state = async () =>
      ((await (await send("status", { providerId: "github", environment: "development", user, version: 1, configurationVersion })).json()) as { state: string }).state;
    expect(await state()).toBe("not_connected");
    f.setAccounts([{ id: "ca_1", status: "INITIATED", toolkit: { slug: "github" }, auth_config: { id: "ac_github1" } }]);
    expect(await state()).toBe("not_connected");
    f.setAccounts([{ id: "ca_1", status: "ACTIVE", is_disabled: false, toolkit: { slug: "github" }, auth_config: { id: "ac_github1" } }]);
    expect(await state()).toBe("authorized");
    f.setAccounts([{ id: "ca_1", status: "EXPIRED", toolkit: { slug: "github" }, auth_config: { id: "ac_github1" } }]);
    expect(await state()).toBe("reauthorization_required");
    f.setAccounts([{ id: "ca_1", status: "ACTIVE", is_disabled: true, toolkit: { slug: "github" }, auth_config: { id: "ac_github1" } }]);
    expect(await state()).toBe("reauthorization_required");
    // An older active account behind 25 newer abandoned attempts is still authorized.
    f.setAccounts([
      ...Array.from({ length: 25 }, (_, index) => ({ id: `ca_new${index}`, status: index % 2 ? "INITIATED" : "EXPIRED", toolkit: { slug: "github" }, auth_config: { id: "ac_github1" } })),
      { id: "ca_old", status: "ACTIVE", is_disabled: false, toolkit: { slug: "github" }, auth_config: { id: "ac_github1" } },
    ]);
    expect(await state()).toBe("authorized");
  });

  it("revokes every account the person holds for the toolkit and confirms none stays active", async () => {
    const f = fixture();
    const configurationVersion = await revision();
    f.setAccounts([
      { id: "ca_active", status: "ACTIVE", is_disabled: false, toolkit: { slug: "github" }, auth_config: { id: "ac_github1" } },
      { id: "ca_expired", status: "EXPIRED", toolkit: { slug: "github" }, auth_config: { id: "ac_github1" } },
      // A grant made under a replaced auth config is revoked too.
      { id: "ca_oldconfig", status: "ACTIVE", is_disabled: false, toolkit: { slug: "github" }, auth_config: { id: "ac_retired" } },
    ]);
    const response = await send("revoke", { providerId: "github", environment: "development", user, version: 3, configurationVersion });
    expect(response.status).toBe(200);
    const body = (await response.json()) as Record<string, unknown>;
    expect(body).toMatchObject({ state: "not_connected", revoked: 3, upstreamRevocation: "requested", configurationVersion });
    expect((body.revokeJobIds as string[]).sort()).toEqual(["rj_ca_active", "rj_ca_expired", "rj_ca_oldconfig"]);
    expect(f.deletes.sort()).toEqual(["ca_active", "ca_expired", "ca_oldconfig"]);
    // Every deletion asks Composio to revoke the upstream provider credentials too.
    expect(f.revokeFlags).toEqual(["true", "true", "true"]);
    expect(JSON.stringify({ ...body, revokeJobIds: [] })).not.toContain("ca_");
    const state = (await (await send("status", { providerId: "github", environment: "development", user, version: 3, configurationVersion })).json()) as { state: string };
    expect(state.state).toBe("not_connected");
  });

  it("still revokes after the auth config was replaced, and is a no-op with nothing to revoke", async () => {
    const f = fixture();
    const configurationVersion = await revision();
    f.setConfigs([{ id: "ac_github9", status: "ENABLED", auth_scheme: "OAUTH2", toolkit: { slug: "github" } }]);
    f.setAccounts([{ id: "ca_1", status: "ACTIVE", is_disabled: false, toolkit: { slug: "github" }, auth_config: { id: "ac_github1" } }]);
    const revoked = await send("revoke", { providerId: "github", environment: "development", user, version: 1, configurationVersion });
    expect(revoked.status).toBe(200);
    expect(f.deletes).toEqual(["ca_1"]);
    const empty = await send("revoke", { providerId: "github", environment: "development", user, version: 1, configurationVersion });
    expect(((await empty.json()) as { revoked: number }).revoked).toBe(0);
  });

  it("reports an unconfirmed revocation when an active account survives deletion", async () => {
    const f = fixture();
    const configurationVersion = await revision();
    f.setAccounts([{ id: "ca_sticky", status: "ACTIVE", is_disabled: false, toolkit: { slug: "github" }, auth_config: { id: "ac_github1" } }]);
    f.keepAfterDelete.add("ca_sticky");
    const response = await send("revoke", { providerId: "github", environment: "development", user, version: 1, configurationVersion });
    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({ error: "revocation_unconfirmed" });
  });

  it("treats a deletion that starts no upstream revoke job as unconfirmed", async () => {
    const f = fixture();
    const configurationVersion = await revision();
    f.setAccounts([{ id: "ca_nojob", status: "ACTIVE", is_disabled: false, toolkit: { slug: "github" }, auth_config: { id: "ac_github1" } }]);
    f.noRevokeJob.add("ca_nojob");
    const response = await send("revoke", { providerId: "github", environment: "development", user, version: 1, configurationVersion });
    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({ error: "revocation_unconfirmed" });
  });

  it("refuses to put an unexpected account id into a deletion path", async () => {
    const f = fixture();
    const configurationVersion = await revision();
    f.setAccounts([{ id: "../auth_configs/ac_github1", status: "ACTIVE", is_disabled: false, toolkit: { slug: "github" } }]);
    const response = await send("revoke", { providerId: "github", environment: "development", user, version: 1, configurationVersion });
    expect(response.status).toBe(502);
    expect(f.deletes).toEqual([]);
  });

  it("validates inputs and hides broker failures behind one error code", async () => {
    const f = fixture();
    expect((await send("authorize", { providerId: "github", environment: "development", user: "person-a", version: 1, configurationVersion: `composio-personal-v1:${"0".repeat(64)}` })).status).toBe(400);
    expect((await send("catalog", { providers: ["github"], environment: "production" })).status).toBe(409);
    f.fetcher.mockImplementationOnce(async () => new Response("boom ak_composio_test", { status: 500 }));
    const failed = await send("catalog", { providers: ["github"], environment: "development" });
    expect(failed.status).toBe(502);
    expect(await failed.text()).toBe(JSON.stringify({ error: "personal_provider_unavailable" }));
  });
});
