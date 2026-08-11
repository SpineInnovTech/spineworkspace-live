/** @type {import('next').NextConfig} */
const nextConfig = {
  // Removed output: "export" to enable middleware for subdomain routing
  // Static export doesn't support middleware; server-side rendering is required
  images: {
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
