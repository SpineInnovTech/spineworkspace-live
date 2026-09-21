/** @type {import('next').NextConfig} */
const nextConfig = {
  // Self-contained server for function-compute standalone deploys (zip: server.js at root).
  // Additive: does not affect Vercel/other deploy targets.
  output: "standalone",
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  transpilePackages: ["@integratewise/workbench-config", "@integratewise/workbenches"],
  images: {
    unoptimized: true,
  },
  async redirects() {
    return [
      // Single Surface Law (§11.2) — Collapse duplicate namespaces into the
      // canonical /workspace Workbench surface.
      { source: "/workbench", destination: "/workspace", permanent: true },
      { source: "/workbenches", destination: "/workspace", permanent: true },
      { source: "/work", destination: "/workspace", permanent: true },
      { source: "/work/:path*", destination: "/workspace/work/:path*", permanent: true },
      // Common Workbench routes live under /workspace/* — keep legacy
      // root-level paths landing on their relocated pages.
      { source: "/home", destination: "/workspace", permanent: true },
      { source: "/my-work", destination: "/workspace/my-work", permanent: true },
      { source: "/inbox", destination: "/workspace/inbox", permanent: true },
      { source: "/queue", destination: "/workspace/queue", permanent: true },
      { source: "/approvals", destination: "/workspace/approvals", permanent: true },
      { source: "/notifications", destination: "/workspace/notifications", permanent: true },
      { source: "/recent-work", destination: "/workspace/recent-work", permanent: true },
      { source: "/favorites", destination: "/workspace/favorites", permanent: true },
      {
        source: "/communications/:path*",
        destination: "/workspace/communications/:path*",
        permanent: true,
      },
      { source: "/personal", destination: "/workspace/personal", permanent: true },
      {
        source: "/personal/:path*",
        destination: "/workspace/personal/:path*",
        permanent: true,
      },
      {
        source: "/accounts/:path*",
        destination: "/workspace/accounts/:path*",
        permanent: true,
      },

      // Tranche 4 — Legacy route consolidation. Redirect duplicate/legacy
      // routes to their canonical equivalents. Legacy page files are NOT
      // deleted — only redirected. Deletion is a separate future tranche.
      { source: "/tenant-landing", destination: "/", permanent: true },
      { source: "/login", destination: "/sign-in", permanent: true },
      { source: "/auth/login", destination: "/sign-in", permanent: true },
      { source: "/app/work/dashboard", destination: "/workspace", permanent: true },
      { source: "/app/admin/connectors", destination: "/platform/integrations", permanent: true },

      // Domain-as-Route normalization (§8.5, §11.5) — Redirect hardcoded department paths to projection lenses
      { source: "/sales", destination: "/projections/sales", permanent: true },
      { source: "/finance", destination: "/projections/finance", permanent: true },
      { source: "/operations", destination: "/projections/operations", permanent: true },
      {
        source: "/customer-success",
        destination: "/projections/customer-success",
        permanent: true,
      },
      { source: "/founder", destination: "/projections/founder", permanent: true },
      { source: "/marketing", destination: "/projections/marketing", permanent: true },
      { source: "/content", destination: "/projections/content", permanent: true },
      { source: "/campaigns", destination: "/projections/campaigns", permanent: true },
      { source: "/deals", destination: "/projections/deals", permanent: true },
      { source: "/leads", destination: "/projections/leads", permanent: true },
      { source: "/clients", destination: "/projections/clients", permanent: true },
      { source: "/tasks", destination: "/projections/tasks", permanent: true },
      { source: "/pipeline", destination: "/projections/pipeline", permanent: true },
      { source: "/projects", destination: "/projections/projects", permanent: true },
      { source: "/metrics", destination: "/projections/metrics", permanent: true },
    ];
  },
};

export default nextConfig;
