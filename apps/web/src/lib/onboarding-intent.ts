/**
 * Carries a user's chosen entry point through hosted authentication without
 * putting connector identity or redirect state in an OAuth URL.
 */
export type OnboardingIntent =
  | { version: 1; source: "direct" }
  | {
      version: 1;
      source: "marketplace";
      connector: { id: string; name: string; authType: "oauth" | "api_key" };
    };

const ONBOARDING_INTENT_KEY = "iw_onboarding_intent";

function readIntent(): OnboardingIntent | null {
  try {
    const raw = sessionStorage.getItem(ONBOARDING_INTENT_KEY);
    if (!raw) return null;
    const value = JSON.parse(raw) as OnboardingIntent;
    return value?.version === 1 && (value.source === "direct" || value.source === "marketplace")
      ? value
      : null;
  } catch {
    return null;
  }
}

function writeIntent(intent: OnboardingIntent): void {
  try {
    sessionStorage.setItem(ONBOARDING_INTENT_KEY, JSON.stringify(intent));
  } catch {
    // Session storage is a navigation convenience, not a source of truth.
  }
}

export function getOnboardingIntent(): OnboardingIntent | null {
  return typeof window === "undefined" ? null : readIntent();
}

export function ensureDirectOnboardingIntent(): void {
  if (typeof window === "undefined" || getOnboardingIntent()) return;
  writeIntent({ version: 1, source: "direct" });
}

export function setMarketplaceConnectorIntent(connector: {
  id: string;
  name: string;
  authType: "oauth" | "api_key";
}): void {
  if (typeof window === "undefined") return;
  writeIntent({ version: 1, source: "marketplace", connector });
}

export function clearOnboardingIntent(): void {
  try {
    sessionStorage.removeItem(ONBOARDING_INTENT_KEY);
  } catch {
    // Session storage is a navigation convenience, not a source of truth.
  }
}
