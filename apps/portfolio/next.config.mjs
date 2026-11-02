/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ["@spineworkspace/design-system"],
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
