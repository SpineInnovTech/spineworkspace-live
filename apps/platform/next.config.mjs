/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return {
      beforeFiles: [
        // Network zone — iw-spine-network-mcp
        {
          source: '/network',
          destination: 'https://iw-spine-network-mcp.vercel.app/network',
        },
        {
          source: '/network/:path*',
          destination: 'https://iw-spine-network-mcp.vercel.app/network/:path*',
        },
        // Auth zone — iw-one-auth-ecosystem
        {
          source: '/auth',
          destination: 'https://iw-one-auth-ecosystem.vercel.app/auth',
        },
        {
          source: '/auth/:path*',
          destination: 'https://iw-one-auth-ecosystem.vercel.app/auth/:path*',
        },
      ],
    }
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
        ],
      },
    ]
  },
}

export default nextConfig
