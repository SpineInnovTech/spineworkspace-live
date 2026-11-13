export type SetupStatus =
  | "ready"
  | "action"
  | "excluded"
  | "unavailable"
  | "after-publish"
  | "unset";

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

export const APP_HOSTS = [
  "app",
  "onboarding",
  "activation",
  "platform",
  "marketplace",
  "connector",
] as const;

export const SOLUTION_HOSTS = [
  "account-success",
  "technical-account-success",
  "sales",
  "revops",
  "marketing",
  "content",
  "service",
  "support",
  "productengineering",
  "finance",
  "humanresources",
  "legal",
  "founderops",
  "businessops",
  "personal",
  "ops",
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
    summary: "Reuse the existing project in its recorded team.",
    rows: [
      {
        label: "Team",
        value: "spineinnovtech-4270",
        detail: "Active Pro team in the November 2 inventory.",
        status: "ready",
      },
      {
        label: "Other teams and legacy projects",
        detail: "Outside this release. Leave their configuration unchanged.",
        status: "excluded",
      },
      {
        label: "integratewise.ai",
        detail: "Retired host. Do not attach or reference.",
        status: "excluded",
      },
    ],
  },
  {
    id: "project",
    title: "Project",
    summary:
      "Use spineworkspace-live at the repository root. An older deployment already exists; the new candidate still needs verification.",
    rows: [
      { label: "Repository", value: "SpineInnovTech/spineworkspace-live", status: "ready" },
      { label: "Production branch", value: "main", status: "ready" },
      { label: "Root directory", value: "./", detail: "Repository root", status: "ready" },
      {
        label: "Git auto-deploy",
        value: "git.deploymentEnabled",
        detail: "Enabled. Pushes deploy this project. Production follows main.",
        status: "ready",
      },
      {
        label: "Node.js",
        value: "22.x",
        detail: "Project setting aligned with the repository.",
        status: "ready",
      },
    ],
  },
  {
    id: "services",
    title: "Services",
    summary:
      "Two public frontends and one private transport. Cloudflare retains backend authority; Neon Auth remains the identity provider.",
    rows: [
      {
        label: "gateway",
        value: "apps/vercel-gateway",
        detail:
          "Private transport for frontend server calls to the Cloudflare Gateway. Not a public entry point.",
        status: "ready",
      },
      {
        label: "web",
        value: "apps/web",
        detail: "Workbench, login, signup, onboarding, platform, marketplace",
        status: "ready",
      },
      {
        label: "marketing",
        value: "spineworkspace-surfaces",
        detail: "Public site and solution doors live in the surfaces repository. This project does not build them.",
        status: "excluded",
      },
    ],
  },
  {
    id: "connectors",
    title: "Managed connectors",
    summary:
      "A provider registration and a user's authorization are separate. Notion is the initial configured provider.",
    rows: [
      {
        label: "Provider registration",
        detail:
          "A dedicated Notion registration is attached to this project's production environment. It does not grant access to a user's account.",
        status: "ready",
      },
      {
        label: "User consent",
        detail:
          "Verify each user's consent, callback and revocation after publication. Provider authorization alone does not enable workspace sync.",
        status: "action",
      },
      {
        label: "Private service binding",
        value: "GATEWAY_INTERNAL_URL",
        detail:
          "Vercel injects this automatically for web and marketing at runtime. Do not set it manually or expose it to the browser.",
        status: "ready",
      },
      {
        label: "Cloudflare origin",
        value: "CLOUDFLARE_GATEWAY_URL",
        detail:
          "The private transport uses the approved https://gateway.spineworkspace.com origin. Verify the selected deployment's setting.",
        status: "action",
      },
    ],
    note: "Vercel Connect keeps long-lived provider credentials. Web may receive a short-lived token in server memory; it is never stored in Spine or returned to the browser. Marketplace installation, user consent and approved execution are separate steps. Host access is reused only through a supported, authorized route.",
  },
  {
    id: "domains",
    title: "Domains",
    summary:
      "Verify the exact candidate and authenticated backend calls before moving the listed frontend hosts. Keep backend hosts on Cloudflare.",
    rows: [
      {
        label: "dev.spineworkspace.com",
        detail:
          "The only attached custom domain in the November 2 project inventory. This is not evidence of a production cutover.",
        status: "ready",
      },
      {
        label: "spineworkspace.com and www",
        detail: "Planned Marketing hosts. Verify existing ownership before cutover.",
        status: "action",
      },
      {
        label: "Wildcard",
        detail:
          "No wildcard cutover is verified. Do not move gateway, auth, mcp or other backend hosts into this project.",
        status: "excluded",
      },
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
        detail: "Enterprise feature; not required for product login or provider connections.",
        status: "unavailable",
      },
    ],
  },
];

export const AFTER_PUBLISH: SetupRow[] = [
  { label: "Exact source revision and deployment", status: "after-publish" },
  { label: "Authenticated requests and logs", status: "after-publish" },
  { label: "Public routes and asset delivery", status: "after-publish" },
];
