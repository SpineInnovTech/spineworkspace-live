/**
 * Composio managed-provider client (REST v3.1, https://docs.composio.dev/reference.md).
 *
 * Composio is the per-user platform-managed broker (ADR-2026-11-15-01). It holds
 * the provider credential; Spine holds the connection intent. This module never
 * reads, returns or logs a provider credential, and the project key stays in the
 * `x-api-key` header of server-side requests only.
 */

import { z } from "zod";

export const COMPOSIO_API_BASE = "https://backend.composio.dev/api/v3.1";

export interface ComposioEnv {
  COMPOSIO_API_KEY?: string;
  COMPOSIO_BASE_URL?: string;
}

/** Composio toolkit slugs are lower-case with underscores (e.g. google_calendar). */
export const composioToolkit = z.string().regex(/^[a-z0-9_]{1,64}$/);
/** Pseudonymous per tenant + workspace + person; derived by the Gateway. */
export const composioUser = z.string().regex(/^sw1_[a-f0-9]{40}$/);

const authConfigs = z.object({
  items: z
    .array(
      z.object({
        id: z.string().regex(/^ac_[A-Za-z0-9_-]{4,64}$/),
        status: z.string(),
        auth_scheme: z.string().optional().nullable(),
        toolkit: z.object({ slug: z.string() }),
      })
    )
    .max(1000),
});
const accounts = z.object({
  items: z
    .array(
      z.object({
        id: z.string(),
        status: z.string(),
        is_disabled: z.boolean().optional(),
        toolkit: z.object({ slug: z.string() }).optional(),
        auth_config: z.object({ id: z.string() }).optional(),
      })
    )
    .max(100),
});
const link = z.object({
  redirect_url: z.string().url(),
  expires_at: z.string(),
  connected_account_id: z.string(),
});

export interface ToolkitConfig {
  authConfigId: string;
  scheme: string;
}

export type ConnectionState = "authorized" | "not_connected" | "reauthorization_required";

export async function composio(
  env: ComposioEnv,
  method: "GET" | "POST" | "DELETE",
  path: string,
  body?: unknown,
  timeoutMs = 8_000
) {
  const base = (env.COMPOSIO_BASE_URL || COMPOSIO_API_BASE).replace(/\/+$/, "");
  const response = await fetch(`${base}${path}`, {
    method,
    headers: {
      "x-api-key": env.COMPOSIO_API_KEY!,
      accept: "application/json",
      ...(body === undefined ? {} : { "content-type": "application/json" }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
    redirect: "manual",
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!response.ok) throw new Error(`metadata_http_${response.status}`);
  return response.json();
}

/**
 * The single enabled auth config per toolkit. A toolkit with none, or with more
 * than one enabled config, has no configuration: never guess between them.
 */
export async function toolkitConfigs(
  env: ComposioEnv,
  slugs: readonly string[]
): Promise<Map<string, ToolkitConfig>> {
  const result = new Map<string, ToolkitConfig>();
  if (slugs.length === 0) return result;
  const query = new URLSearchParams({ toolkit_slug: slugs.join(","), limit: "200" });
  const items = authConfigs.parse(await composio(env, "GET", `/auth_configs?${query}`)).items;
  const wanted = new Set(slugs);
  const enabled = new Map<string, (typeof items)[number][]>();
  for (const item of items) {
    if (item.status !== "ENABLED" || !wanted.has(item.toolkit.slug)) continue;
    enabled.set(item.toolkit.slug, [...(enabled.get(item.toolkit.slug) ?? []), item]);
  }
  for (const [slug, configs] of enabled) {
    if (configs.length === 1)
      result.set(slug, { authConfigId: configs[0].id, scheme: configs[0].auth_scheme || "UNKNOWN" });
  }
  return result;
}

/** Revision that changes whenever the toolkit's auth config is replaced or re-scoped. */
export async function configurationVersion(
  environment: string,
  slug: string,
  config: ToolkitConfig
): Promise<string> {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(
      JSON.stringify(["composio-personal-v1", environment, slug, config.authConfigId, config.scheme])
    )
  );
  return `composio-personal-v1:${Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("")}`;
}

export async function connectionState(
  env: ComposioEnv,
  input: { user: string; toolkit: string; authConfigId: string }
): Promise<ConnectionState> {
  const read = async (statuses?: string) => {
    const query = new URLSearchParams({
      user_ids: input.user,
      toolkit_slugs: input.toolkit,
      auth_config_ids: input.authConfigId,
      limit: "20",
      ...(statuses ? { statuses } : {}),
    });
    return accounts
      .parse(await composio(env, "GET", `/connected_accounts?${query}`))
      .items.filter(
        (item) =>
          (!item.toolkit || item.toolkit.slug === input.toolkit) &&
          (!item.auth_config || item.auth_config.id === input.authConfigId)
      );
  };
  // Ask for active accounts first: repeated Connect attempts create newer
  // INITIATED/EXPIRED records that would otherwise push an older active
  // account off the first newest-first page.
  if ((await read("ACTIVE")).some((item) => item.status === "ACTIVE" && item.is_disabled !== true))
    return "authorized";
  const mine = await read();
  if (mine.length === 0 || mine.every((item) => ["INITIALIZING", "INITIATED"].includes(item.status)))
    return "not_connected";
  return "reauthorization_required";
}

/** A Composio Connect Link: the user authorizes at the provider, then returns to callbackUrl. */
export async function createConnectLink(
  env: ComposioEnv,
  input: { user: string; authConfigId: string; callbackUrl: string }
): Promise<{ redirectUrl: string; expiresAt: string }> {
  const result = link.parse(
    await composio(env, "POST", "/connected_accounts/link", {
      auth_config_id: input.authConfigId,
      user_id: input.user,
      callback_url: input.callbackUrl,
    })
  );
  if (new URL(result.redirect_url).protocol !== "https:") throw new Error("invalid_broker_session");
  if (!(Date.parse(result.expires_at) > Date.now())) throw new Error("invalid_broker_session");
  return { redirectUrl: result.redirect_url, expiresAt: new Date(Date.parse(result.expires_at)).toISOString() };
}

/** Composio connected-account ids are opaque nanoids; anything else never reaches a URL path. */
const accountId = z.string().regex(/^[A-Za-z0-9_-]{1,64}$/);

const deletion = z.object({
  success: z.literal(true),
  revoke_job_id: z.string().regex(/^[A-Za-z0-9_-]{1,128}$/),
});

/**
 * Revoke every connected account this pseudonymous person holds for one toolkit, then confirm
 * with an independent readback that none is still active. Accounts of a replaced auth config
 * are revoked too: a configuration change must never strand a live grant.
 *
 * Each account is deleted with `revoke_on_delete=true`, which also starts Composio's background
 * job that revokes the upstream provider credentials (the deletion alone leaves them valid). A
 * deletion that does not return a revoke job counts as unconfirmed. Composio offers no API to
 * read the job's outcome yet, so upstream revocation is reported as requested, with its job ids,
 * never as confirmed. Throws `revocation_unconfirmed` when a deletion starts no revoke job or an
 * active account remains afterwards.
 */
export async function revokeConnections(
  env: ComposioEnv,
  input: { user: string; toolkit: string }
): Promise<{ revoked: number; revokeJobIds: string[] }> {
  const list = async (statuses?: string) => {
    const query = new URLSearchParams({
      user_ids: input.user,
      toolkit_slugs: input.toolkit,
      limit: "100",
      ...(statuses ? { statuses } : {}),
    });
    return accounts
      .parse(await composio(env, "GET", `/connected_accounts?${query}`))
      .items.filter((item) => !item.toolkit || item.toolkit.slug === input.toolkit);
  };
  const deleted = new Set<string>();
  const revokeJobIds: string[] = [];
  // A page holds at most 100 accounts; a person rarely has more than a few per toolkit.
  for (let round = 0; round < 3; round += 1) {
    const pending = (await list()).filter((item) => !deleted.has(item.id));
    if (pending.length === 0) break;
    for (const item of pending) {
      const id = accountId.parse(item.id);
      const result = deletion.safeParse(
        await composio(env, "DELETE", `/connected_accounts/${id}?revoke_on_delete=true`)
      );
      if (!result.success) throw new Error("revocation_unconfirmed");
      deleted.add(id);
      revokeJobIds.push(result.data.revoke_job_id);
    }
  }
  const stillActive = (await list("ACTIVE")).some(
    (item) => item.status === "ACTIVE" && item.is_disabled !== true
  );
  if (stillActive) throw new Error("revocation_unconfirmed");
  return { revoked: deleted.size, revokeJobIds };
}
