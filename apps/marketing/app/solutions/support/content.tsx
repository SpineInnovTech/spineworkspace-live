"use client";

import { DayInLifeLayout } from "../_shared/DayInLifeLayout";

export function SupportContent() {
  return (
    <DayInLifeLayout
      role="Support Teams"
      headline="Resolve faster with full context."
      subheadline="See customer history, product usage, and issue patterns across every channel — without switching tabs."
      accentColor="rgba(239,68,68,0.5)"
      ctaLabel="See the support view →"
      timeline={[
        {
          time: "Ticket arrives",
          action:
            "Customer submits a ticket. AI immediately surfaces: account health, recent changes, similar past issues, and suggested resolution.",
        },
        {
          time: "Investigation",
          action:
            "One view shows product usage, support history, billing status, and recent communications. No more digging through 5 systems.",
        },
        {
          time: "Resolution",
          action:
            "AI-recommended resolution with evidence links. Apply the fix or escalate with full context attached.",
        },
        {
          time: "Follow-up",
          action:
            "Automated satisfaction check. If the issue recurs, AI flags it as a pattern and suggests a product fix.",
        },
      ]}
      beforeAfter={[
        {
          label: "Ticket handling",
          before:
            "Customer writes in. You check Salesforce, then Zendesk history, then product logs. 15 minutes before you understand the issue.",
          after:
            "Ticket arrives with full context: account health, recent changes, similar past issues. Start resolving immediately.",
        },
        {
          label: "Escalation",
          before:
            "Customer is angry. You escalate to engineering with a vague description. They ask 10 follow-up questions.",
          after:
            "Escalate with full context: reproduction steps, affected users, impact scope, and suggested fix. Engineering resolves in one pass.",
        },
      ]}
      capabilities={[
        {
          title: "Context-Aware Routing",
          desc: "AI routes tickets based on issue type, customer value, and agent expertise. Right ticket, right agent, right time.",
        },
        {
          title: "Pattern Detection",
          desc: "AI identifies recurring issues across customers. Surface product bugs before they become churn risks.",
        },
        {
          title: "Resolution Recommendations",
          desc: "AI suggests resolutions based on similar past issues, product documentation, and customer context.",
        },
      ]}
      governance="Every resolution logged. Escalation paths documented. Full audit trail for compliance and training."
      connectors={[
        "Zendesk",
        "Intercom",
        "Freshdesk",
        "Salesforce",
        "Jira",
        "GitHub",
        "Slack",
        "Product Analytics",
      ]}
      metrics={[
        "First Response Time",
        "Resolution Time",
        "Customer Satisfaction",
        "Ticket Volume",
        "Escalation Rate",
      ]}
    />
  );
}
