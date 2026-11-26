/**
 * Monitor (ADR-2026-11-26-04): read-only architecture, wiring and runtime evidence for SpineWorkspace operators.
 * Operator authority comes from @spineworkspace/operator-auth, shared with apps/admin. Monitor never mutates the
 * control plane; privileged changes go through Admin.
 */

/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ["@spineworkspace/config", "@spineworkspace/design-system", "@spineworkspace/operator-auth"],
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
