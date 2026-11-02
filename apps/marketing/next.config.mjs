/** @type {import('next').NextConfig} */

// Public contact endpoint for the /get-started and /contact forms. This is a
// PUBLIC, build-time value (not a secret): the same endpoint the corporate site
// posts to. Resolution order:
//   1. an explicit NEXT_PUBLIC_CONTACT_FORM_ACTION (deploy/CI override);
//   2. derived from the gateway base (GATEWAY_URL / NEXT_PUBLIC_GATEWAY_URL)
//      + the public contact path;
//   3. the canonical production gateway path.
// It is inlined into the client bundle at build. The form still never fakes
// success, and on a network/CORS failure (fetch rejects, no response) it shows
// the honest fallback + company-contact pointer, so a not-yet-deployed gateway
// CORS change cannot break the form.
//
// NOTE: the production gateway's CORS allowlist does NOT yet include the
// marketing apex (services/gateway/wrangler.toml:587). Until that separate
// gateway change is deployed, a browser POST from spineworkspace.com is
// CORS-blocked and the form shows the honest fallback by design. See
// docs/evidence/2026-10-22/marketing-content-master-batch-5-forms.md.
const CONTACT_PATH = "/api/v1/public/contact";
const vercelServices = process.env.SPINE_VERCEL_SERVICES === "1" || process.env.VERCEL === "1";
function resolveContactFormAction() {
  if (vercelServices) return "/api/marketing/contact";
  const explicit = process.env.NEXT_PUBLIC_CONTACT_FORM_ACTION;
  if (explicit && explicit.trim()) return explicit.trim();
  const gatewayBase = process.env.GATEWAY_URL || process.env.NEXT_PUBLIC_GATEWAY_URL;
  if (gatewayBase && gatewayBase.trim()) {
    return `${gatewayBase.trim().replace(/\/$/, "")}${CONTACT_PATH}`;
  }
  return `https://gateway.spineworkspace.com${CONTACT_PATH}`;
}

const nextConfig = {
  ...(vercelServices ? { assetPrefix: "/_marketing" } : {}),
  transpilePackages: ["@spineworkspace/design-system"],
  images: {
    unoptimized: true,
  },
  env: {
    NEXT_PUBLIC_SPINE_VERCEL_PREVIEW: vercelServices && process.env.VERCEL_ENV !== "production" ? "1" : "0",
    NEXT_PUBLIC_CONTACT_FORM_ACTION: resolveContactFormAction(),
    SPINE_INNOVTECH_CANONICAL_LIVE: process.env.SPINE_INNOVTECH_CANONICAL_LIVE ?? "true",
  },
  webpack: (config) => {
    config.resolve.extensionAlias = {
      ".js": [".ts", ".tsx", ".js"],
    };
    return config;
  },
  async rewrites() {
    return vercelServices ? [{ source: "/_marketing/:path*", destination: "/:path*" }] : [];
  },
};

export default nextConfig;
