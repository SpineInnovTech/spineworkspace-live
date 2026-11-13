/**
 * Homepage narrative — YC clarity standard (Grok positioning pack, Oct 2026).
 * Problem → what we make → differentiation → loop → initial workflows.
 * Claims stay within MARKETING-CLAIM-VALIDATION-GATE (no fabricated traction).
 */

import { MARKETING_POSITIONING } from "./marketing-positioning";

export const MARKETING_HOME = {
  /** YC 50-character field candidate */
  ycCompanyDescription: "Governed shared context for humans & AI",

  problem: {
    title: "The problem",
    body:
      "Business work is fragmented across tools that each keep their own record. Every handoff, AI session, or tool switch forces people to rebuild the story. Connecting tools is not enough — authorized context, decisions, and outcomes still do not stay together.",
  },

  whatWeMake: {
    title: "What we make",
    lead: MARKETING_POSITIONING.oneLiner,
    layers: [
      {
        name: "Fabric",
        body: "Relates authorized records, evidence, goals, and decisions into shared context.",
        href: "/platform/fabric",
      },
      {
        name: "Workbench",
        body: "Role-aware surfaces for the account, commitment, or decision in front of you.",
        href: "/platform/workbench",
      },
      {
        name: "Twin",
        body: "Investigates permitted context and prepares the next step for human review.",
        href: "/platform/twin",
      },
      {
        name: "Runtime",
        body: "Governs execution after you decide — and reconciles outcomes to your systems of record.",
        href: "/platform/runtime",
      },
    ],
    principle: MARKETING_POSITIONING.closingLine,
  },

  different: {
    title: "How it is different",
    negations: [
      "Not “AI that acts.”",
      "Not “another place to put data.”",
      "Not “we connect everything.”",
    ],
    closing:
      "It is the place where the business story stays together so people can govern and AI can help.",
  },

  loop: {
    title: "From scattered records to a reviewed next step",
    steps: [
      {
        title: "Assemble context",
        body: "Authorized records and evidence from the tools you already use, related around the account.",
      },
      {
        title: "Prepare with Twin",
        body: "Your Twin drafts the next step from that shared view — with reasoning and evidence you can check.",
      },
      {
        title: "You decide",
        body: "A person approves anything that changes a system of record or triggers consequential action.",
      },
      {
        title: "Carry it forward",
        body: "The decision and outcome stay with the work for the next handoff — not rebuilt in a new chat.",
      },
    ],
  },

  workflows: {
    title: "Start with a workflow",
    subtitle:
      "Choose the domain that matches your work. Each uses the same governed workspace, with context and actions scoped to your permissions and supported connections.",
  },

  closing: {
    title: "Bring one decision.",
    body: "Start with an account whose story is split across the tools you already use.",
  },
} as const;
