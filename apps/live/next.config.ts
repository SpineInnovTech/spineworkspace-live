import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  transpilePackages: ["@integratewise/ui", "@integratewise/types", "@integratewise/core"],
  experimental: {
    optimizePackageImports: ["lucide-react", "framer-motion"],
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**.clerk.com" },
      { protocol: "https", hostname: "**.gravatar.com" },
    ],
  },
}

export default nextConfig
