/**
 * Composio Platform provisioning — shared, side-effect-free logic.
 *
 * Composio is a tier-2 managed capability provider (AGENTS.md: Host-controlled →
 * Managed provider → IW-native). It holds provider credentials; Spine holds the
 * connection intent and binding. This module decides, per Composio toolkit, the
 * single project-wide auth config every SpineWorkspace user connects through.
 *
 * REST: Composio API v3.1 (https://docs.composio.dev/reference.md), `x-api-key`.
 */

export const COMPOSIO_API_BASE = "https://backend.composio.dev/api/v3.1";

/** Schemes a user completes alone in the Connect Link (no developer credentials). */
export const USER_SUPPLIED_SCHEMES = Object.freeze(["API_KEY", "BEARER_TOKEN", "BASIC"]);

/**
 * Provisioning tier for one toolkit.
 * - managed: Composio-managed auth; one-click connect for every user.
 * - user-credential: the user enters their own key/token/password at connect time.
 * - no-auth: usable without a connected account; nothing to provision.
 * - developer-credential: needs an OAuth app / client credentials owned by SpineWorkspace.
 */
export function classifyToolkit(toolkit) {
  const managed = Array.isArray(toolkit.composio_managed_auth_schemes)
    ? toolkit.composio_managed_auth_schemes
    : [];
  const schemes = Array.isArray(toolkit.auth_schemes) ? toolkit.auth_schemes : [];
  if (toolkit.no_auth === true) return { tier: "no-auth", scheme: null };
  if (managed.length > 0) return { tier: "managed", scheme: managed[0] };
  const userScheme = USER_SUPPLIED_SCHEMES.find((scheme) => schemes.includes(scheme));
  if (userScheme) return { tier: "user-credential", scheme: userScheme };
  return { tier: "developer-credential", scheme: schemes[0] ?? null };
}

/** Request body for POST /auth_configs, or null when the tier needs no config. */
export function authConfigBody(toolkit, classification) {
  const name = `SpineWorkspace · ${toolkit.name}`.slice(0, 120);
  if (classification.tier === "managed") {
    return {
      toolkit: { slug: toolkit.slug },
      auth_config: { type: "use_composio_managed_auth", name },
    };
  }
  if (classification.tier === "user-credential") {
    return {
      toolkit: { slug: toolkit.slug },
      auth_config: {
        type: "use_custom_auth",
        authScheme: classification.scheme,
        name,
        credentials: {},
      },
    };
  }
  return null;
}

/**
 * Reviewed aliases where the SpineWorkspace id and the Composio slug differ but the
 * Composio toolkit name is the same product. Add entries only after checking the name.
 */
export const CATALOG_ALIASES = Object.freeze({ "power-bi": "microsoft_power_bi" });

const normal = (value) => String(value).toLowerCase().replace(/[^a-z0-9]/g, "");

/**
 * Map SpineWorkspace catalog ids onto real Composio toolkit slugs. Only exact or
 * separator-insensitive matches count; anything else stays unmapped rather than
 * guessed (Composio skill rule: never invent toolkit slugs).
 */
export function mapCatalog(catalogIds, toolkits) {
  const bySlug = new Map(toolkits.map((toolkit) => [toolkit.slug, toolkit]));
  const byNormal = new Map();
  for (const toolkit of toolkits) {
    const key = normal(toolkit.slug);
    byNormal.set(key, byNormal.has(key) ? null : toolkit); // ambiguous → null
  }
  const mapped = [];
  const unmapped = [];
  for (const id of catalogIds) {
    const hit =
      bySlug.get(id) ?? byNormal.get(normal(id)) ?? bySlug.get(CATALOG_ALIASES[id]) ?? null;
    if (hit) mapped.push({ catalogId: id, toolkit: hit.slug });
    else unmapped.push(id);
  }
  return { mapped, unmapped };
}

/**
 * Plan one auth config per toolkit. An enabled config that already exists for a
 * toolkit is kept (idempotent re-runs); disabled configs are not reused.
 */
export function planProvisioning(toolkits, existingConfigs) {
  const existing = new Map();
  for (const config of existingConfigs) {
    const slug = config?.toolkit?.slug;
    if (!slug || config.status !== "ENABLED" || existing.has(slug)) continue;
    existing.set(slug, config);
  }
  return toolkits
    // The list call omits deprecated toolkits (include_deprecated is not sent).
    .filter((toolkit) => toolkit.type === "native")
    .map((toolkit) => {
      const classification = classifyToolkit(toolkit);
      const current = existing.get(toolkit.slug) ?? null;
      const body = current ? null : authConfigBody(toolkit, classification);
      return {
        slug: toolkit.slug,
        name: toolkit.name,
        toolkitType: toolkit.toolkit_type ?? null,
        tier: classification.tier,
        scheme: current?.auth_scheme ?? classification.scheme,
        toolsCount: toolkit.meta?.tools_count ?? null,
        categories: (toolkit.meta?.categories ?? [])
          .map((category) => category?.slug ?? category?.id ?? category?.name)
          .filter(Boolean),
        authConfigId: current?.id ?? null,
        action: current ? "keep" : body ? "create" : "none",
        body,
      };
    });
}

/** Minimal REST client. The key is read once and never logged or returned. */
export function composioClient({ apiKey, base = COMPOSIO_API_BASE, fetchImpl = fetch } = {}) {
  if (!apiKey || !String(apiKey).trim()) throw new Error("COMPOSIO_API_KEY is not set");
  async function request(method, path, body, attempt = 0) {
    const response = await fetchImpl(`${base}${path}`, {
      method,
      headers: {
        "x-api-key": apiKey,
        accept: "application/json",
        ...(body ? { "content-type": "application/json" } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(60_000),
    });
    if ((response.status === 429 || response.status >= 500) && attempt < 4) {
      await new Promise((resolve) => setTimeout(resolve, 500 * 2 ** attempt));
      return request(method, path, body, attempt + 1);
    }
    const text = await response.text();
    let json = null;
    try {
      json = text ? JSON.parse(text) : null;
    } catch {
      json = null;
    }
    if (!response.ok) {
      const error = new Error(
        `composio_http_${response.status}${json?.error?.slug ? `:${json.error.slug}` : ""}`
      );
      error.status = response.status;
      error.detail = json?.error?.message ?? null;
      error.requestId = json?.error?.request_id ?? null;
      throw error;
    }
    return json;
  }
  async function paginate(path, limit) {
    const items = [];
    let cursor = "";
    for (let page = 0; page < 100; page += 1) {
      const separator = path.includes("?") ? "&" : "?";
      const result = await request(
        "GET",
        `${path}${separator}limit=${limit}${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ""}`
      );
      items.push(...(result?.items ?? []));
      cursor = result?.next_cursor ?? "";
      if (!cursor) return items;
    }
    throw new Error("composio_pagination_runaway");
  }
  return {
    request,
    listToolkits: () => paginate("/toolkits?type=native&sort_by=alphabetically", 1000),
    listAuthConfigs: () => paginate("/auth_configs?show_disabled=true", 200),
    createAuthConfig: (body) => request("POST", "/auth_configs", body),
  };
}
