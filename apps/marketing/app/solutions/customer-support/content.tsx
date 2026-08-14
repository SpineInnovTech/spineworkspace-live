"use client";

import { RoleSolutionLayout } from "../_shared/RoleSolutionLayout";

export function CustomerSupportContent() {
  return (
    <RoleSolutionLayout
      role="Customer Support"
      headline="Resolve the case with the full customer picture."
      subheadline="Bring support history, account context, product evidence, known issues, and commitments together before the next response is drafted."
      focus={[
        {
          title: "Cases arrive with customer context",
          desc: "See account health, recent changes, open commitments, and related conversations beside the issue.",
        },
        {
          title: "Patterns become visible",
          desc: "Link repeated cases to known issues, releases, affected accounts, and the evidence behind the pattern.",
        },
        {
          title: "Escalations carry the full trail",
          desc: "Engineering and account teams receive the issue, impact, reproduction evidence, and customer history together.",
        },
        {
          title: "Responses are prepared, not sent",
          desc: "The Twin can draft from grounded context while the support owner reviews and approves the customer-facing action.",
        },
      ]}
      governanceNote="Customer messages, refunds, entitlement changes, and provider actions remain governed. No consequential action runs without the required approval token."
      connects={["Zendesk", "Intercom", "Freshdesk", "Salesforce", "Jira", "Slack", "Gmail"]}
      metrics={["Time to Resolution", "Reopen Rate", "Escalation Age", "Known-Issue Coverage"]}
    />
  );
}
