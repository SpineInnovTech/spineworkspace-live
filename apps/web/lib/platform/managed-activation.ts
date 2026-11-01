/**
 * Managed activation is available only when a provider consent path is already
 * configured on the server. The browser cannot supply that URL.
 */
const CONFIGURED_MANAGED_CONSENT_URLS: readonly string[] = [];

export type ManagedActivationResult =
  | { state: "reuse"; provider: string; connectionRef: string }
  | { state: "activation_required"; provider: string; detail: string };

export function resolveManagedActivation(input: {
  provider?: string;
  eligibleBindingRef?: string | null;
  consentUrl?: string | null;
}): ManagedActivationResult {
  const provider = (input.provider ?? "").trim().toLowerCase() || "unspecified";
  if (input.eligibleBindingRef?.startsWith("managed:")) {
    return { state: "reuse", provider, connectionRef: input.eligibleBindingRef };
  }
  if (input.consentUrl && CONFIGURED_MANAGED_CONSENT_URLS.includes(input.consentUrl)) {
    return {
      state: "activation_required",
      provider,
      detail: "A managed provider is configured, but this product slice does not open a consent URL.",
    };
  }
  return {
    state: "activation_required",
    provider,
    detail:
      "No managed provider consent path is configured. Connect the application in a supported AI host, such as ChatGPT, and link that host. SpineWorkspace will not create a connection URL.",
  };
}
