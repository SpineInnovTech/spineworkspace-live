/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: [
    "@integratewise/contracts",
    "@integratewise/spine-schema",
    "@integratewise/kernel",
  ],
  experimental: {
    esmExternals: "loose",
  },
};

module.exports = nextConfig;