import { MARKETING_CAPABILITY_AREAS, MARKETING_POSITIONING } from "./marketing-positioning";
import { MARKETING_CLAIM_FOOTNOTE } from "./marketing-site-copy";

export const PRODUCT_NAV = [
  { label: "Product", href: "/product" },
  { label: "How it works", href: "/how-it-works" },
  { label: "Solutions", href: "/solutions" },
  { label: "Why", href: "/why" },
] as const;

export const USE_STEPS = [
  "Sign in through the lens you work in.",
  "Land in My Work.",
  "Discovery reads supported capabilities the host exposes and permissions allow.",
  "The Twin prepares.",
  "A person or policy grants the exact scope.",
  "The connected system acts.",
  "The result is verified.",
] as const;

export const GROWTH_STAGES = [
  { label: "Day 1", body: "My Work, Today, tasks, lists, connect sources." },
  { label: "As context grows", body: "signals, risks, relationships." },
  { label: "When evidence is sufficient", body: "account or entity synthesis." },
] as const;

export const CAPABILITIES = MARKETING_CAPABILITY_AREAS;

export const CLAIM_FOOTNOTE = MARKETING_CLAIM_FOOTNOTE;

export const TRUST_LINE =
  "Historical recall does not grant authority. Scoped access and explicit approval still apply.";

export const TAGLINE = MARKETING_POSITIONING.tagline;

export const START_LABEL = MARKETING_POSITIONING.access.label;

export const START_HREF = MARKETING_POSITIONING.access.href;

export const SIGN_IN_HREF = MARKETING_POSITIONING.signIn.href;

export function illustrativeText(label: string): string {
  return label.replace(/^Illustrative:\s*/i, "");
}
