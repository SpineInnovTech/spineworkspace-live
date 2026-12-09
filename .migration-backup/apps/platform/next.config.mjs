/**
 * Retired `/platform/*` urls open the catalog screen that owns that capability, and
 * retired Console pages that duplicated a canonical page open that page.
 * The table lives in `lib/legacy-platform-redirects.json` so the route manifest
 * and the section page use the same destinations.
 */
import redirects from "./lib/legacy-platform-redirects.json" with { type: "json" };
import { fileURLToPath } from "node:url";

function legacyPlatformRedirects() {
  return [
    redirects.root,
    redirects.apiKeys,
    ...Object.entries(redirects.retired),
    ...Object.entries(redirects.sections).map(([section, destination]) => [
      `/platform/${section}`,
      destination,
    ]),
  ];
}

const replitDevOrigins = [
  "*.replit.dev",
  "*.sisko.replit.dev",
  "*.replit.app",
  ...(process.env.REPLIT_DEV_DOMAIN ? [process.env.REPLIT_DEV_DOMAIN] : []),
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  basePath: process.env.NEXT_BASE_PATH || "",
  allowedDevOrigins: replitDevOrigins,
  env: {
    NEXT_PUBLIC_CONSOLE_BASE_PATH: process.env.NEXT_BASE_PATH || "",
  },
  experimental: {
    agentUpgrade: "security",
  },
  transpilePackages: ["@spineworkspace/spine-fabric-ui"],
  // `next dev` uses Turbopack; the webpack aliases below apply to `next build --webpack`.
  turbopack: {},
  // Compile workspace ESM exports rather than externalizing them from the
  // isolated pnpm package during server page-data collection.
  webpack(config) {
    config.resolve.alias = {
      ...config.resolve.alias,
      "@spineworkspace/sdk$": fileURLToPath(new URL("../../packages/sdk/dist/index.js", import.meta.url)),
      "@spineworkspace/spine-schema$": fileURLToPath(new URL("../../packages/spine-schema/dist/index.js", import.meta.url)),
    };
    return config;
  },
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
