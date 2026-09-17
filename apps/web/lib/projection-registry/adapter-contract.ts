export const DONOR_RUNTIME_ADAPTER_IDS = [
  "sales.pipeline",
  "sales.deals",
  "sales.contacts",
  "support.tickets",
  "account-success.at-risk",
  "account-success.renewals",
  "account-success.account-health",
  "account-success.success-plans",
  "account-success.risk-register",
  "account-success.engagement-log",
  "account-success.meetings",
  "account-success.calendar",
  "account-success.cs-today",
  "account-success.contacts",
  "account-success.tasks",
  "account-success.initiatives",
  "account-success.strategic-objectives",
  "account-success.stakeholder-outcomes",
  "account-success.risk-matrix",
  "account-success.insights",
  "account-success.dashboard",
  "account-success.accounts",
  "account-success.account-master",
  "account-success.projects",
  "account-success.documents",
  "account-success.account-team",
  "account-success.people-team",
  "account-success.intelligence-center",
  "account-success.business-context",
  "account-success.strategic-account-success",
  "account-success.company-growth",
  "account-success.value-streams",
  "account-success.cs-accounts-hub",
  "account-success.cs-account-detail",
  "account-success.task-manager",
] as const;

export type DonorRuntimeAdapterId = (typeof DONOR_RUNTIME_ADAPTER_IDS)[number];

export function isDonorRuntimeAdapterId(value: string): value is DonorRuntimeAdapterId {
  return (DONOR_RUNTIME_ADAPTER_IDS as readonly string[]).includes(value);
}
