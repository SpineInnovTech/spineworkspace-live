/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: [
    "@spineworkspace/contracts",
    "@spineworkspace/spine-schema",
    "@spineworkspace/kernel",
  ],
  experimental: {
    esmExternals: "loose",
  },
};

export default nextConfig;
