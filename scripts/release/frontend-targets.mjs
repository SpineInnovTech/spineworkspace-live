// The seven frontend deployment targets.
//
// Each application is released, versioned and rolled back on its own: its own Worker, its own host, its own
// version tag. Nothing in here requires another target to be present in the same release — deploying Marketing
// must not touch Human Workbench, and rolling back one app must not move another's hostname.
//
// A target is deployable only when `appDir` exists AND carries a wrangler config; `missing` records the gap
// rather than silently omitting the target.
export const FRONTEND_TARGETS = {
  marketing: {
    app: "apps/marketing",
    worker: "spineworkspace-marketing",
    host: "spineworkspace.com",
    hosts: ["spineworkspace.com", "www.spineworkspace.com"],
    bindings: [["WEB_APP_URL", "plain_text"]],
  },
  web: {
    app: "apps/web",
    worker: "spineworkspace-web",
    // Human Workbench: not one of the seven product applications, but must stay deployable on its own while its
    // responsibilities move to domain repositories. Migration target, released independently like the rest.
    role: "human-workbench",
    migration: true,
    host: "app.spineworkspace.com",
    hosts: ["app.spineworkspace.com"],
    bindings: [
      ["GATEWAY", "service"],
      ["PIPELINE", "service"],
      ["PROJECTION_CANVAS", "service"],
      ["IW_ONBOARDING_SECRET", "secret_text"],
      ["NEON_AUTH_URL", "plain_text"],
      ["NEXT_PUBLIC_NEON_AUTH_URL", "plain_text"],
      ["AUTH_COOKIE_DOMAIN", "plain_text"],
      ["PLATFORM_CONSOLE_URL", "plain_text"],
    ],
  },
  "agentic-home": {
    app: "apps/agentic-home",
    worker: "spineworkspace-agentic-home",
    host: "ai.spineworkspace.com",
    hosts: ["ai.spineworkspace.com"],
    bindings: [
      ["GATEWAY", "service"],
      ["NEON_AUTH_URL", "plain_text"],
      ["NEXT_PUBLIC_NEON_AUTH_URL", "plain_text"],
      ["AUTH_COOKIE_DOMAIN", "plain_text"],
    ],
  },
  platform: {
    app: "apps/platform",
    worker: "spineworkspace-platform",
    host: "platform.spineworkspace.com",
    hosts: ["platform.spineworkspace.com"],
    bindings: [
      ["IW_ONBOARDING_SECRET", "secret_text"],
      ["NEON_AUTH_URL", "plain_text"],
      ["IW_GATEWAY_URL", "plain_text"],
      ["ONE_ACCESS_LOGIN_URL", "plain_text"],
      ["AUTH_COOKIE_DOMAIN", "plain_text"],
      ["ENVIRONMENT", "plain_text"],
      ["PLATFORM_BOARD_PERSISTENCE", "plain_text"],
    ],
  },
  admin: {
    app: "apps/admin",
    worker: "spineworkspace-admin",
    host: "admin.spineworkspace.com",
    hosts: ["admin.spineworkspace.com"],
    bindings: [
      ["GATEWAY", "service"],
      ["IW_ONBOARDING_SECRET", "secret_text"],
      ["NEON_AUTH_URL", "plain_text"],
      ["AUTH_COOKIE_DOMAIN", "plain_text"],
    ],
  },
  docs: {
    app: "apps/docs",
    worker: "spineworkspace-docs",
    host: "docs.spineworkspace.com",
    hosts: ["docs.spineworkspace.com"],
    bindings: [],
  },
  "spine-fabric": {
    app: "apps/spine-fabric",
    worker: "spineworkspace-fabric",
    host: "fabric.spineworkspace.com",
    hosts: ["fabric.spineworkspace.com"],
    bindings: [
      ["GATEWAY", "service"],
      ["NEON_AUTH_URL", "plain_text"],
      ["NEXT_PUBLIC_NEON_AUTH_URL", "plain_text"],
      ["AUTH_COOKIE_DOMAIN", "plain_text"],
    ],
  },
  "one-auth": {
    app: "apps/one-auth",
    worker: "spineworkspace-one-auth",
    host: "auth.spineworkspace.com",
    hosts: ["auth.spineworkspace.com"],
    bindings: [
      ["GATEWAY", "service"],
      ["NEON_AUTH_URL", "plain_text"],
      ["AUTH_COOKIE_DOMAIN", "plain_text"],
    ],
  },
};

/** Deterministic order for release plans and CI matrices. */
export const FRONTEND_ORDER = [
  "marketing",
  "web",
  "agentic-home",
  "platform",
  "admin",
  "spine-fabric",
  "docs",
  "one-auth",
];

/** The seven product applications: everything except the Human Workbench migration target. */
export const PRODUCT_TARGETS = FRONTEND_ORDER.filter((target) => !FRONTEND_TARGETS[target].migration);

/** The Worker that owns a hostname, per the registry. Independence means exactly one owner per host. */
export function ownerOf(host) {
  for (const target of FRONTEND_ORDER) {
    const entry = FRONTEND_TARGETS[target];
    if (entry.host === host || (entry.hosts || []).includes(host)) return entry.worker;
  }
  return null;
}

/** Hosts that a single target's release may touch — and only those. */
export function hostsFor(target) {
  const entry = FRONTEND_TARGETS[target];
  if (!entry) throw new Error(`Unknown frontend target: ${target}`);
  return entry.hosts || [entry.host];
}

export function targetsPresent(fs, root) {
  return FRONTEND_ORDER.filter(target => {
    const dir = `${root}/${FRONTEND_TARGETS[target].app}`;
    return fs.existsSync(dir);
  });
}

export function missingTargets(fs, root) {
  return FRONTEND_ORDER.filter(target => {
    const dir = `${root}/${FRONTEND_TARGETS[target].app}`;
    const hasConfig = fs.existsSync(`${dir}/wrangler.jsonc`) || fs.existsSync(`${dir}/wrangler.toml`);
    return !fs.existsSync(dir) || !hasConfig;
  });
}
