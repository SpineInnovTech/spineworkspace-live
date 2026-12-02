/**
 * Retired `/platform/*` urls open the catalog screen that owns that capability, and
 * retired Console pages that duplicated a canonical page open that page.
 * The table lives in `lib/legacy-platform-redirects.json` so the route manifest
 * and the section page use the same destinations.
 */
import redirects from "./lib/legacy-platform-redirects.json" with { type: "json" };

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

/** @type {import('next').NextConfig} */
const nextConfig = {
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
