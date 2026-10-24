/** Existing 19 October pricing calculator, commit 3972d5273.
 * One workspace calculation shared by every domain; no duplicated subscriptions.
 * Amounts are USD cents. Provider/model availability is separate from this estimate.
 */
export const WORKSPACE_PRICING = {
  currency: "USD", seatMonthlyCents: 2900, toolMonthlyCents: 1500,
  syncStreamMonthlyCents: 1000, capacityMonthlyCents: 4900, annualDiscountPercent: 20,
  sourceCommit: "3972d527324d24179ae23d2fdd8daa4f7dc3a8d4",
} as const;
export function estimateWorkspacePrice(input: {
  seats: number; tools: number; syncStreams: number; highCapacity: boolean; interval: "monthly" | "annual";
}) {
  for (const [key, value] of Object.entries({ seats: input.seats, tools: input.tools, syncStreams: input.syncStreams })) {
    if (!Number.isSafeInteger(value) || value < (key === "seats" ? 1 : 0) || value > 10000) throw new Error(`Invalid pricing input: ${key}`);
  }
  const p = WORKSPACE_PRICING;
  const baseMonthlyCents = input.seats * p.seatMonthlyCents + input.tools * p.toolMonthlyCents + input.syncStreams * p.syncStreamMonthlyCents + (input.highCapacity ? p.capacityMonthlyCents : 0);
  const monthlyEquivalentCents = input.interval === "annual" ? Math.round(baseMonthlyCents * (100 - p.annualDiscountPercent) / 100) : baseMonthlyCents;
  return { baseMonthlyCents, monthlyEquivalentCents, billedCents: monthlyEquivalentCents * (input.interval === "annual" ? 12 : 1), interval: input.interval, currency: p.currency };
}
