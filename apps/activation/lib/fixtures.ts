import type { AccessContext, CrossAppUrls } from "@integratewise/one-access-ui";
import { HOST_CLIENTS } from "@integratewise/one-access-ui";

export const APP_URLS: CrossAppUrls = {
  auth: process.env.NEXT_PUBLIC_ONE_ACCESS_AUTH_URL ?? "http://localhost:3010",
  activation: process.env.NEXT_PUBLIC_ONE_ACCESS_ACTIVATION_URL ?? "http://localhost:3011",
  connector: process.env.NEXT_PUBLIC_ONE_ACCESS_CONNECTOR_URL ?? "http://localhost:3012",
};

export const DEFAULT_CONTEXT: AccessContext = {
  tenant: { id: "tnt_acme", name: "Acme Corp", slug: "acme" },
  workspace: {
    id: "wks_prod",
    tenantId: "tnt_acme",
    name: "Production",
    environment: "production",
  },
  host: HOST_CLIENTS["chatgpt"],
  environment: "production",
};

export interface ActivationStep {
  id: string;
  index: number;
  title: string;
  description: string;
  optional?: boolean;
}

export const ACTIVATION_STEPS: ActivationStep[] = [
  {
    id: "welcome",
    index: 1,
    title: "Welcome",
    description: "Activation overview and what to expect.",
  },
  {
    id: "identity",
    index: 2,
    title: "Identity & organization",
    description: "Confirm your identity and select the organization.",
  },
  {
    id: "org-dna",
    index: 3,
    title: "Org DNA",
    description: "Industry, size, products, departments, and terminology.",
  },
  {
    id: "goals",
    index: 4,
    title: "Goals & KPIs",
    description: "Business objectives, KPIs, and Twin preferences.",
  },
  {
    id: "workspace",
    index: 5,
    title: "Workspace setup",
    description: "Workspace, roles, and environment.",
  },
  {
    id: "discovery",
    index: 6,
    title: "Host & source discovery",
    description: "Detect connected hosts and available sources.",
  },
  {
    id: "connectors",
    index: 7,
    title: "Connector selection",
    description: "Choose connectors or inherit shared access.",
    optional: true,
  },
  {
    id: "readiness",
    index: 8,
    title: "Readiness",
    description: "Validate authentication, binding, schema, and sync.",
  },
  {
    id: "invite",
    index: 9,
    title: "Invite teammates",
    description: "Assign initial access to your team.",
    optional: true,
  },
  {
    id: "complete",
    index: 10,
    title: "Complete",
    description: "Summary and launch.",
  },
];

export interface ReadinessStage {
  id: string;
  label: string;
  status: "complete" | "in-progress" | "blocked" | "pending";
  detail: string;
}

export const READINESS_STAGES: ReadinessStage[] = [
  {
    id: "authentication",
    label: "Authentication",
    status: "complete",
    detail: "Hosted sign-in verified via One Access Auth.",
  },
  {
    id: "provider-workspace",
    label: "Provider Workspace",
    status: "complete",
    detail: "Stripe and OpenAI provider workspaces reachable.",
  },
  {
    id: "spine-binding",
    label: "Spine Binding",
    status: "in-progress",
    detail: "Binding workspace to Spine canonical model.",
  },
  {
    id: "schema-validation",
    label: "Schema Validation",
    status: "pending",
    detail: "Validate source and tenant schemas.",
  },
  {
    id: "initial-sync",
    label: "Initial Sync",
    status: "pending",
    detail: "Run first hydration sync.",
  },
  {
    id: "operational",
    label: "Operational",
    status: "pending",
    detail: "Workspace ready for production use.",
  },
];

export interface DiscoveredSource {
  id: string;
  name: string;
  kind: string;
  via: string;
  status: "inherited" | "available" | "requires-auth";
}

export const DISCOVERED_SOURCES: DiscoveredSource[] = [
  {
    id: "src_stripe",
    name: "Stripe",
    kind: "Payments",
    via: "ChatGPT (canonical)",
    status: "inherited",
  },
  {
    id: "src_openai",
    name: "OpenAI",
    kind: "AI",
    via: "ChatGPT (canonical)",
    status: "inherited",
  },
  {
    id: "src_hubspot",
    name: "HubSpot",
    kind: "CRM",
    via: "Workspace",
    status: "available",
  },
  {
    id: "src_salesforce",
    name: "Salesforce",
    kind: "CRM",
    via: "Claude",
    status: "requires-auth",
  },
];
