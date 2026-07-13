import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  transpilePackages: [
    "@integratewise/ui",
    "@integratewise/types",
    "@integratewise/core",
  ],
  experimental: {
    optimizePackageImports: ["lucide-react", "framer-motion", "@radix-ui/react-icons"],
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**.descope.com" },
      { protocol: "https", hostname: "**.gravatar.com" },
      { protocol: "https", hostname: "images.unsplash.com" },
    ],
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
}

export default nextConfig
