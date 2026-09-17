export const DONOR_RUNTIME_ADAPTER_IDS = [
  "sales.pipeline",
  "support.tickets",
  "account-success.at-risk",
  "account-success.renewals",
] as const;

export type DonorRuntimeAdapterId = (typeof DONOR_RUNTIME_ADAPTER_IDS)[number];

export function isDonorRuntimeAdapterId(value: string): value is DonorRuntimeAdapterId {
  return (DONOR_RUNTIME_ADAPTER_IDS as readonly string[]).includes(value);
}
