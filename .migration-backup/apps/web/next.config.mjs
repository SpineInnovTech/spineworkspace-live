/** @type {import('next').NextConfig} */
const vercelServices = process.env.SPINE_VERCEL_SERVICES === "1" || process.env.VERCEL === "1";
const nextConfig = {
  ...(process.env.REPL_ID
    ? {
        allowedDevOrigins: [
          "127.0.0.1",
          "localhost",
          ...(process.env.REPLIT_DEV_DOMAIN
            ? [process.env.REPLIT_DEV_DOMAIN]
            : []),
          ...(process.env.REPLIT_DOMAINS
            ? process.env.REPLIT_DOMAINS.split(",")
                .map((domain) => domain.trim())
                .filter(Boolean)
            : []),
        ],
      }
    : {}),
  ...(vercelServices ? { assetPrefix: "/_web" } : {}),
  env: {
    NEXT_PUBLIC_SPINE_VERCEL_PREVIEW: vercelServices && process.env.VERCEL_ENV !== "production" ? "1" : "0",
  },
  // Self-contained server for function-compute standalone deploys (zip: server.js at root).
  // Additive: does not affect Vercel/other deploy targets.
  output: "standalone",
  experimental: {
    optimizePackageImports: [
      "lucide-react",
      "recharts",
      "date-fns",
      "@radix-ui/react-icons",
    ],
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  transpilePackages: [
    "@spineworkspace/design-system",
    "@spineworkspace/workbench-config",
    "@spineworkspace/workbenches",
    "@spineworkspace/context-contracts",
    "@spineworkspace/contracts",
    "@spineworkspace/projection-engine",
  ],
  images: {
    unoptimized: true,
  },
  async redirects() {
    return [
      // Single Surface Law (§11.2) — Collapse duplicate namespaces into canonical /workspace
      { source: "/workbench", destination: "/workspace", permanent: true },
      { source: "/workbenches", destination: "/workspace", permanent: true },
      { source: "/app", destination: "/workspace", permanent: true },
      { source: "/app/:path*", destination: "/workspace", permanent: true },

      // Identity Plane (§4) — canonical auth entries are /login, /signup and
      // /auth/callback; every legacy auth path reconciles here.
      { source: "/sign-in", destination: "/login", permanent: true },
      { source: "/sign-up", destination: "/signup", permanent: true },
      { source: "/auth/login", destination: "/login", permanent: true },
      { source: "/auth/sign-up", destination: "/signup", permanent: true },

      // Workspace route consolidation — common Workbench surfaces moved from
      // root-level paths to /workspace/* (tranche after #199).
      { source: "/home", destination: "/workspace/home", permanent: true },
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

      // BlueprintProfileMenu & Profile/Personal redirects (Sidebar IA v3 §3.9, R5.5)
      { source: "/profile", destination: "/workspace/settings?tab=profile", permanent: true },
      { source: "/profile/preferences", destination: "/workspace/settings?tab=preferences", permanent: true },
      { source: "/profile/security", destination: "/workspace/settings?tab=security", permanent: true },
      { source: "/personal/notes", destination: "/workspace/personal?tab=notes", permanent: true },
      { source: "/personal/ai-memory", destination: "/workspace/settings?tab=ai-memory", permanent: true },
      { source: "/personal/connected-accounts", destination: "/workspace/settings?tab=connected-accounts", permanent: true },
      { source: "/work/notifications", destination: "/workspace/notifications", permanent: true },
      { source: "/support", destination: "/workspace/settings?tab=support", permanent: true },
      { source: "/logout", destination: "/api/auth/sign-out", permanent: false },

      {
        source: "/personal/:path*",
        destination: "/workspace/personal/:path*",
        permanent: true,
      },
      {
        source: "/accounts/:accountId",
        destination: "/workspace/accounts/:accountId",
        permanent: true,
      },
      {
        source: "/brainstorming",
        destination: "/workspace/personal/brainstorming",
        permanent: true,
      },
      { source: "/tasks", destination: "/workspace/tasks", permanent: true },
      { source: "/work", destination: "/workspace", permanent: true },
      { source: "/work/:path*", destination: "/workspace/work/:path*", permanent: true },

      // Department-route collapse — legacy top-level shells are Work
      // projections. Canonical form: /workspace/work/{projectionId}/{viewPath}
      // (HOST_TO_PROJECTION / projection-registry resolution).
      {
        source: "/founder",
        destination: "/workspace/work/founder/company-overview",
        permanent: true,
      },
      { source: "/sales", destination: "/workspace/work/sales/dashboard", permanent: true },
      {
        source: "/customer-success",
        destination: "/workspace/work/account-success/dashboard",
        permanent: true,
      },
      { source: "/marketing", destination: "/workspace/work/marketing/dashboard", permanent: true },
      { source: "/finance", destination: "/workspace/work/finance/dashboard", permanent: true },
      {
        source: "/operations",
        destination: "/workspace/work/operations/dashboard",
        permanent: true,
      },
      { source: "/content", destination: "/workspace/work/content/dashboard", permanent: true },
      { source: "/campaigns", destination: "/workspace/work/campaigns/dashboard", permanent: true },
      { source: "/products", destination: "/workspace/work/product/dashboard", permanent: true },
      { source: "/projects", destination: "/workspace/work/operations/projects", permanent: true },
      { source: "/leads", destination: "/workspace/work/sales/leads", permanent: true },
      { source: "/deals", destination: "/workspace/work/sales/deals", permanent: true },
      { source: "/clients", destination: "/workspace/work/sales/clients", permanent: true },
      {
        source: "/clients/:id",
        destination: "/workspace/work/sales/clients",
        permanent: true,
      },
      { source: "/pipeline", destination: "/workspace/work/sales/pipeline", permanent: true },
      {
        source: "/metrics",
        destination: "/workspace/work/business-intelligence/metrics",
        permanent: true,
      },
      {
        source: "/strategy",
        destination: "/workspace/work/founder/strategic-hub",
        permanent: true,
      },
      {
        source: "/technology",
        destination: "/workspace/work/productengineering/dashboard",
        permanent: true,
      },
      { source: "/website", destination: "/workspace/work/marketing/website", permanent: true },
      {
        source: "/evidence",
        destination: "/workspace/work/book-of-records/dashboard",
        permanent: true,
      },

      // Legacy standalone work shell — slugs were view paths; the SpineWorkspace
      // shell resolves them under /workspace/work/*.
      {
        source: "/projections/:slug",
        destination: "/workspace/work/:slug",
        permanent: true,
      },

      // Platform / administration duplicates — the canonical zones already live
      // under /platform/* and /admin/*.
      { source: "/integrations", destination: "/platform/integrations", permanent: true },
      { source: "/platform/connectors", destination: "/platform/integrations", permanent: true },
      { source: "/capabilities", destination: "/platform/capabilities", permanent: true },
      { source: "/knowledge", destination: "/platform/knowledge", permanent: true },
      { source: "/knowledge/:path*", destination: "/platform/knowledge", permanent: true },
      { source: "/mcp", destination: "/platform/mcp", permanent: true },
      { source: "/data-sources", destination: "/platform/integrations", permanent: true },
      { source: "/data-flow", destination: "/platform/observability", permanent: true },
      { source: "/services", destination: "/platform/observability", permanent: true },
      { source: "/sessions", destination: "/platform/observability", permanent: true },
      { source: "/architecture", destination: "/platform/observability", permanent: true },
      { source: "/agents", destination: "/platform/automation", permanent: true },
      { source: "/settings", destination: "/admin/organizations", permanent: true },
      { source: "/administration", destination: "/admin/organizations", permanent: true },
      { source: "/workspace/admin", destination: "/admin/organizations", permanent: true },
      { source: "/administration/:path*", destination: "/admin/:path*", permanent: true },

      // Tranche 4 — Legacy route consolidation leftovers.
      { source: "/tenant-landing", destination: "/", permanent: true },
    ];
  },
  async rewrites() {
    return [
      ...(vercelServices ? [{ source: "/_web/:path*", destination: "/:path*" }] : []),
      {
        source: "/_workbench/assembled-route",
        destination: "/api/workbench/assembled-route",
      },
    ];
  },
};

export default nextConfig;
