/**
 * Retired `/platform/*` urls open the catalog screen that owns that capability.
 * The table lives in `lib/legacy-platform-redirects.json` so the route manifest
 * and the section page use the same destinations.
 */
import redirects from "./lib/legacy-platform-redirects.json" with { type: "json" };

function legacyPlatformRedirects() {
  return [
    redirects.root,
    redirects.apiKeys,
    ...Object.entries(redirects.sections).map(([section, destination]) => [
      `/platform/${section}`,
      destination,
    ]),
  ];
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  ...(process.env.REPL_ID
    ? {
        allowedDevOrigins: [
          "127.0.0.1",
          "localhost",
          ...(process.env.REPLIT_DEV_DOMAIN
            ? [process.env.REPLIT_DEV_DOMAIN]
            : []),
          ...(process.env.REPLIT_DOMAINS
            ? process.env.REPLIT_DOMAINS.split(",")
                .map((domain) => domain.trim())
                .filter(Boolean)
            : []),
        ],
      }
    : {}),
  ...(process.env.NEXT_BASE_PATH
    ? { basePath: process.env.NEXT_BASE_PATH.replace(/\/+$/, "") }
    : {}),
  async redirects() {
    return legacyPlatformRedirects().map(([source, destination]) => ({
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
