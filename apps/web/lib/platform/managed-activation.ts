/**
 * This screen has no managed-provider activation integration. It reports that
 * limit without inventing a consent URL or treating a reference as authority.
 * Existing managed capabilities remain resolved by the governed runtime.
 */
export type ManagedActivationResult = {
  state: "activation_required";
  provider: string;
  detail: string;
};

export function resolveManagedActivation(input: { provider?: string }): ManagedActivationResult {
  return {
    state: "activation_required",
    provider: (input.provider ?? "").trim().toLowerCase() || "unspecified",
    detail:
      "No managed provider consent flow is configured for this screen. Connect the application in your AI host and link that host. Existing managed connections are checked when you use a capability.",
  };
}
