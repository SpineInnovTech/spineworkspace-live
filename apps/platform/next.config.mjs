/**
 * Legacy `/platform/*` control-plane routes are retired in favour of the
 * Board's own paths. Each one is redirected rather than deleted so existing
 * links and bookmarks keep resolving to the surface that replaced it.
 */
const legacyPlatformRedirects = [
  ["/platform", "/overview"],
  ["/platform/integration-manager", "/connections"],
  ["/platform/connector-marketplace", "/marketplace"],
  ["/platform/activation-hub", "/activation"],
  ["/platform/capability-manager", "/capabilities"],
  ["/platform/mcp-pool", "/extensions"],
  ["/platform/ai-models", "/capabilities"],
  ["/platform/knowledge", "/knowledge"],
  ["/platform/memory-continuity", "/memory"],
  ["/platform/context-assembly", "/context"],
  ["/platform/automation", "/automations"],
  ["/platform/pipelines", "/pipelines"],
  ["/platform/governance", "/governance"],
  ["/platform/observability", "/health"],
  ["/platform/audit", "/audit"],
  ["/platform/policies", "/governance"],
  ["/platform/organizations", "/organization"],
  ["/platform/users", "/members"],
  ["/platform/roles", "/roles"],
  ["/platform/billing", "/billing"],
  ["/platform/deployments", "/health"],
  ["/platform/api-keys", "/developer"],
  ["/platform/security", "/security"],
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return legacyPlatformRedirects.map(([source, destination]) => ({
      source,
      destination,
      permanent: false,
    }));
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
