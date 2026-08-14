"use client";

import { RoleSolutionLayout } from "../_shared/RoleSolutionLayout";

export function ProductEngineeringContent() {
  return (
    <RoleSolutionLayout
      role="Product & Engineering"
      headline="Build from customer truth. Ship with shared context."
      subheadline="Connect roadmap decisions, customer evidence, delivery risk, incidents, and release outcomes in one governed workspace."
      focus={[
        {
          title: "Roadmap evidence stays attached",
          desc: "Link requests, account impact, adoption signals, and decisions to the work they inform.",
        },
        {
          title: "Delivery risk surfaces early",
          desc: "Dependencies, blockers, scope movement, and incident signals arrive before the status meeting.",
        },
        {
          title: "Customer context reaches engineering",
          desc: "Escalations carry affected accounts, history, evidence, and current commitments without another handoff document.",
        },
        {
          title: "Release outcomes reconcile",
          desc: "Connect deployments and fixes back to incidents, requests, and the customer impact they were meant to resolve.",
        },
      ]}
      governanceNote="The Twin can assemble evidence and prepare changes. Roadmap decisions, provider actions, and production mutations still require matching authority and approval."
      connects={["GitHub", "GitLab", "Linear", "Jira", "Slack", "Sentry", "Vercel"]}
      metrics={["Delivery Lead Time", "Blocked Work", "Incident Recovery", "Request Coverage"]}
    />
  );
}
