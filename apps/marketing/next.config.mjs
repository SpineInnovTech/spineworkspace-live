/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  images: {
    // A static export has no image optimizer, so /_next/image URLs would 404 on the host.
    unoptimized: true,
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  },
  typescript: {
    ignoreBuildErrors: false,
  },
  allowedDevOrigins: ["*.replit.dev", "*.worf.replit.dev"],
};

export default nextConfig;
