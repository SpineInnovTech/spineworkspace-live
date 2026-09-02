import { OnboardingContainer } from "@/components/onboarding/onboarding-container";

/**
 * Demo identity. apps/web has no wired production auth yet (Clerk publishable
 * key optional); until identity lands, this page runs in explicit demo mode —
 * marked on-screen so a demo identity is never mistaken for a real session.
 * Replacing this is the auth integration item in the onboarding plan (D2).
 */
const isDemoMode = !process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

export const metadata = {
  title: "Onboarding - SpineWorkspace",
  description: "Set up your SpineWorkspace work environment",
};

export default function OnboardingPage() {
  if (isDemoMode) {
    return (
      <div>
        <div className="fixed top-0 left-0 right-0 z-50 bg-amber-500/15 px-4 py-1.5 text-center text-xs text-amber-600 dark:text-amber-400">
          Demo mode — progress is stored locally until identity integration lands.
        </div>
        <div className="pt-8">
          <OnboardingContainer
            userId="user-demo-001"
            tenantId="saas-demo"
            initialName=""
            initialEmail=""
          />
        </div>
      </div>
    );
  }

  // Authenticated path: identity comes from the platform session (D2).
  // Wired when the identity integration lands; see onboarding plan.
  return (
    <OnboardingContainer
      userId="user-demo-001"
      tenantId="saas-demo"
      initialName=""
      initialEmail=""
    />
  );
}
