/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ["@spineworkspace/design-system"],
  async rewrites() {
    const platformUrl =
      process.env.PLATFORM_API_URL ||
      process.env.NEXT_PUBLIC_PLATFORM_URL ||
      "http://localhost:3002";
    const gatewayUrl =
      process.env.IW_GATEWAY_URL ||
      process.env.NEXT_PUBLIC_GATEWAY_URL ||
      "http://localhost:8787";
    return [
      {
        source: "/api/platform/:path*",
        destination: `${platformUrl}/api/v1/:path*`,
      },
      {
        source: "/api/gateway/:path*",
        destination: `${gatewayUrl}/:path*`,
      },
    ];
  },
};

export default nextConfig;
