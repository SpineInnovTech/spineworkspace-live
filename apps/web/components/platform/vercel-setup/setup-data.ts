export type SetupStatus = "ready" | "action" | "excluded" | "unavailable" | "after-publish" | "unset";

export interface SetupRow {
  label: string;
  value?: string;
  detail?: string;
  status: SetupStatus;
}

export interface SetupStep {
  id: string;
  title: string;
  summary: string;
  rows: SetupRow[];
  note?: string;
}

export const APP_HOSTS = ["app", "onboarding", "platform", "marketplace", "connector"] as const;

export const SOLUTION_HOSTS = [
  "customer-success",
  "finance",
  "product-engineering",
  "memoryandknowledge",
  "customer-support",
  "individual",
  "saas",
  "services",
  "manufacturing",
  "retail",
  "professional-services",
  "founders",
  "revops",
  "operations",
  "finance-leaders",
] as const;

export const LEAVE_UNSET = [
  "Firewall",
  "Analytics",
  "Speed Insights",
  "Observability",
  "Flags",
  "Storage",
  "Agent",
  "Sandboxes",
  "Workflows",
  "Images",
  "Daemons",
  "CI",
] as const;

export const SETUP_STEPS: SetupStep[] = [
  {
    id: "team",
    title: "Team",
    summary: "Work in one active Pro team. Keep every other team out of the setup path.",
    rows: [
      { label: "SpineWorkspace", value: "spineinnovtech", detail: "Active Pro team. Use this team.", status: "ready" },
      { label: "IntegrateWise", detail: "Suspended, $0 credit. Do not select.", status: "excluded" },
      { label: "integratewise.ai", detail: "Retired host. Do not attach or reference.", status: "excluded" },
    ],
  },
  {
    id: "project",
    title: "Project",
    summary: "One project imported from GitHub. Do not create a second project for the same repo.",
    rows: [
      { label: "Repository", value: "SpineInnovTech/spineworkspace-live", status: "ready" },
      { label: "Production branch", value: "main", status: "ready" },
      { label: "Root directory", value: "./", detail: "Repository root", status: "ready" },
      {
        label: "Git auto-deploy",
        value: "git.deploymentEnabled",
        detail: "Off. Turn it on when you are ready to publish from Git.",
        status: "action",
      },
    ],
  },
  {
    id: "services",
    title: "Services",
    summary: "Three services, declared in vercel.json. The gateway is the entry point.",
    rows: [
      { label: "gateway", value: "apps/vercel-gateway", detail: "Hono. Entry point for every request.", status: "ready" },
      {
        label: "web",
        value: "apps/web",
        detail: "Workbench, login, signup, onboarding, platform, marketplace",
        status: "ready",
      },
      {
        label: "marketing",
        value: "apps/marketing",
        detail: "spineworkspace.com and the solution subdomains",
        status: "ready",
      },
    ],
  },
  {
    id: "connectors",
    title: "Managed connectors",
    summary: "SpineWorkspace supplies these through Vercel. Complete them in this order for each provider.",
    rows: [
      {
        label: "1. Integrations",
        detail: "Install the provider from the Vercel Marketplace into this project.",
        status: "action",
      },
      {
        label: "2. Connect",
        detail:
          "Authorize the provider account and scopes. This is the connector. The app and gateway request a short-lived credential at runtime.",
        status: "action",
      },
      {
        label: "3. Environment Variables",
        value: "GATEWAY_INTERNAL_URL",
        detail: "Keep the keys the installation wrote. Set GATEWAY_INTERNAL_URL for web and marketing.",
        status: "action",
      },
    ],
    note: "Spine stores the connection reference, capability, and health. The provider token stays in Vercel. Each /marketplace listing points at one of these connectors. If the customer already has the provider connected on their host, that connection is used instead.",
  },
  {
    id: "domains",
    title: "Domains",
    summary: "Attach the apex, the app hosts, and the solution subdomains to this project.",
    rows: [
      { label: "*.spineworkspace.com", detail: "Wildcard already points at Vercel.", status: "ready" },
      { label: "spineworkspace.com", detail: "Apex. Served by marketing.", status: "action" },
    ],
  },
  {
    id: "settings",
    title: "Settings",
    summary: "Keep previews private with what the Pro plan provides.",
    rows: [
      {
        label: "Deployment Protection",
        value: "Vercel Authentication or password",
        detail: "Use for private previews.",
        status: "action",
      },
      {
        label: "Passport",
        detail: "Enterprise only. Connection picker unavailable on Pro.",
        status: "unavailable",
      },
    ],
  },
];

export const AFTER_PUBLISH: SetupRow[] = [
  { label: "Deployments", status: "after-publish" },
  { label: "Logs", status: "after-publish" },
  { label: "CDN", status: "after-publish" },
];
