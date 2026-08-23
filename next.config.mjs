/**
 * Root Next.js config for monorepo with Turbopack.
 * This is a minimal config that delegates to app-level configs.
 * Individual apps (apps/web, apps/live, etc.) have their own next.config files.
 */

/** @type {import('next').NextConfig} */
const nextConfig = {
  turbopack: {
    // Configure turbopack to work with monorepo structure
    // Individual apps will have their own configs that override this
  },
};

export default nextConfig;
