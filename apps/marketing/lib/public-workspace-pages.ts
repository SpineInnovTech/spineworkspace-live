import type { Metadata } from "next";
import type { RouteHero } from "./route-content";

export const WORKSPACE_EXPERIENCES = [
  ["Application Mode", "/workspace/application-mode"],
  ["Canvas Mode", "/workspace/canvas-mode"],
  ["Custom Experiences", "/workspace/custom"],
  ["Domain Experiences", "/workspace/domains"],
] as const;

export const PUBLIC_WORKSPACE_PATHS = [...WORKSPACE_EXPERIENCES.map(([, href]) => href), "/proof"] as const;
export type PublicWorkspacePath = (typeof PUBLIC_WORKSPACE_PATHS)[number];

export const DOMAIN_EXPERIENCES = [
  ["Executive & Strategy", "Connect objectives, strategic initiatives, risks, and decisions.", "/solutions/founderops"],
  ["Sales & Pipeline", "Review opportunities and commitments with related account and stakeholder context.", "/solutions/sales"],
  ["Revenue Operations", "Trace movements in pipeline and revenue back to their sources.", "/solutions/revops"],
  ["Account Success", "Bring adoption, renewals, support history, and commitments into an account review.", "/solutions/account-success"],
  ["Customer Support", "Connect cases, known issues, and previous resolutions to customer history.", "/solutions/support"],
  ["Marketing & Demand Generation", "Relate campaign activity and funnel movement to business objectives.", "/solutions/marketing"],
  ["Finance & Billing", "Connect authorized billing, subscription, and commercial information.", "/solutions/finance"],
  ["Operations & Process", "Follow service delivery, dependencies, and accountable next steps.", "/solutions/operations"],
  ["Product & Adoption", "Bring product usage, customer feedback, and roadmap priorities together.", "/solutions/productengineering"],
  ["Engineering & Delivery", "Relate technical decisions, incidents, and delivery commitments.", "/solutions/technical-account-success"],
  ["People & Talent", "Coordinate hiring, onboarding, and organizational knowledge with appropriate access.", "/solutions/humanresources"],
  ["Legal & Compliance", "Connect obligations, contracts, reviews, and supporting evidence.", "/solutions/legal"],
  ["Platform & Administration", "Review application access and organization-scoped operational responsibilities.", "/solutions/ops"],
] as const;

export const WORKSPACE_GROUPS = [
  ["Intelligence Home", "Prepare work with Twin using authorized context.", "/platform/intelligence"],
  ["Connect", "Explore integrations, provider connections, and supported hosts.", "/platform/integration"],
  ["Context & Data", "Understand the records, relationships, and sources behind business context.", "/platform/spine-fabric"],
  ["Memory & Continuity", "Follow decisions, memory scopes, and handoff checkpoints.", "/platform/memory-continuity"],
  ["Build & Extend", "Choose an application, canvas, domain experience, or custom interface.", "/workspace/application-mode"],
  ["Govern & Operate", "Understand review, evidence, services, and organization-scoped operations.", "/platform/operations"],
] as const;

export const PUBLIC_WORKSPACE_HEROES: Record<PublicWorkspacePath, RouteHero> = {
  "/workspace/application-mode": {
    title: "Application Mode — Spine Workspace",
    description: "Explore structured screens for recurring operational work with shared business context.",
    eyebrow: "Application Mode",
    heading: "Operational applications built around your business.",
    intro: ["Bring repeatable work into structured views, with relevant records, metrics, and source evidence in reach."],
    primary: { label: "See a sample application", href: "#application-example" },
    secondary: { label: "Explore domain experiences", href: "/workspace/domains" },
  },
  "/workspace/canvas-mode": {
    title: "Canvas Mode — Spine Workspace",
    description: "Explore how collaborative documents can bring authorized business information and decisions together.",
    eyebrow: "Canvas Mode",
    heading: "More than a document. A place to understand, decide, and act.",
    intro: ["Bring analysis, planning, and discussion into a collaborative canvas without detaching information from its sources."],
    primary: { label: "Explore a canvas workflow", href: "#experiences" },
    secondary: { label: "Compare Application Mode", href: "/workspace/application-mode" },
  },
  "/workspace/custom": {
    title: "Custom Experiences — Spine Workspace",
    description: "Plan a tailored application or collaborative canvas on shared Spine Platform contracts.",
    eyebrow: "Custom Experiences",
    heading: "Your business shouldn’t have to fit someone else’s application.",
    intro: ["Build around your users, processes, and responsibilities. Use the same shared foundation without requiring every user to adopt Spine Workspace."],
    primary: { label: "See the delivery process", href: "#delivery" },
    secondary: { label: "Discuss your application", href: "/contact?topic=architecture" },
  },
  "/workspace/domains": {
    title: "Domain Experiences — Spine Workspace",
    description: "Browse thirteen business responsibility areas and related Spine solution pages.",
    eyebrow: "Domain Experiences",
    heading: "Different responsibilities. One shared intelligence foundation.",
    intro: ["Each team works toward different outcomes. Explore how a shared context and governance layer can support the responsibilities of yours."],
    primary: { label: "Browse the thirteen domains", href: "#domains" },
    secondary: { label: "Explore custom experiences", href: "/workspace/custom" },
  },
  "/proof": {
    title: "Product Demonstrations & Proof — Spine Workspace",
    description: "Explore sample application captures and the evidence required to verify a real workflow.",
    eyebrow: "Product Demonstrations & Proof",
    heading: "See the platform. Understand the workspace. Follow the evidence.",
    intro: ["Inspect recorded application screens and learn what separates a demonstration from a verified business outcome."],
    primary: { label: "Explore the sample walkthrough", href: "#workspace-tour" },
    secondary: { label: "Request a demonstration", href: "/demo" },
  },
};

export function publicWorkspaceMetadata(path: PublicWorkspacePath): Metadata {
  const { title, description } = PUBLIC_WORKSPACE_HEROES[path];
  return { title, description, alternates: { canonical: path }, openGraph: { title, description, url: path } };
}
