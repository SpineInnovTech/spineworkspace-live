/** @type {import("next").NextConfig} */
const publicEnvironment = [
  "API_BASE_URL",
  "APP_ORIGIN",
  "AUTH_URL",
  "DEMO_CALENDLY_URL",
  "DESCOPE_BASE_URL",
  "DESCOPE_PROJECT_ID",
  "GA_MEASUREMENT_ID",
  "GOOGLE_ADS_ID",
  "GOOGLE_TAG_ID",
  "SPINE_ANON_KEY",
  "SPINE_PROVIDER",
  "SPINE_URL",
  "WORKFLOW_URL",
].reduce((environment, key) => {
  environment[`NEXT_PUBLIC_${key}`] =
    process.env[`NEXT_PUBLIC_${key}`] ?? process.env[`VITE_${key}`] ?? "";
  return environment;
}, /** @type {Record<string, string>} */ ({}));

const nextConfig = {
  // Server mode enabled: all authenticated routes (marketplace, onboarding, domains, settings)
  // require Route Handlers and dynamic RSC support. Next.js server rendering is the source of truth.
  // For static export (e.g. Cloudflare Pages public-only), set STATIC_EXPORT=1 at build time.
  // Production: no static export; Vercel runs Next.js server or Cloudflare Workers with Pages Functions.
  ...(process.env.STATIC_EXPORT === "1" ? { output: "export" } : {}),
  images: { unoptimized: true },
  transpilePackages: [
    "@integratewise/config",
    "@integratewise/connectors",
    "@integratewise/core",
    "@integratewise/rbac",
    "@integratewise/types",
    "@integratewise/workbench-config",
  ],
  env: publicEnvironment,
  webpack(config) {
    // Workspace packages use Node-compatible `.js` specifiers from TypeScript
    // source. Vite resolved these to source files; retain that behaviour while
    // Next transpiles the same packages for the browser.
    config.resolve.extensionAlias = {
      ...(config.resolve.extensionAlias || {}),
      ".js": [".ts", ".tsx", ".js"],
    };
    return config;
  },
};

export default nextConfig;
