/**
 * Spine Fabric (ADR-2026-12-02-02): the customer application for business context, data, knowledge, memory and
 * continuity over the canonical backend. It is an experience layer: sign-in comes from One Auth, every read goes
 * through the Gateway, and it holds no credentials, storage or backend of its own.
 */

/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ["@spineworkspace/app-shell", "@spineworkspace/config", "@spineworkspace/design-system", "@spineworkspace/spine-fabric-ui"],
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
