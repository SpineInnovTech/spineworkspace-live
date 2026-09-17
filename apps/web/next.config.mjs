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
      // Single Surface Law (§11.2) — Collapse duplicate namespaces into canonical /work and /projections
      { source: "/workbench", destination: "/work", permanent: true },
      { source: "/workbenches", destination: "/work", permanent: true },
      { source: "/workspace", destination: "/home", permanent: true },
      // NOTE: /home is served by the canonical (workspace) group — do not
      // redirect it to the legacy /work surface.

      // Tranche 4 — Legacy route consolidation. Redirect duplicate/legacy
      // routes to their canonical equivalents. Legacy page files are NOT
      // deleted — only redirected. Deletion is a separate future tranche.
      { source: "/tenant-landing", destination: "/", permanent: true },
      { source: "/login", destination: "/sign-in", permanent: true },
      { source: "/auth/login", destination: "/sign-in", permanent: true },
      { source: "/app/work/dashboard", destination: "/home", permanent: true },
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
