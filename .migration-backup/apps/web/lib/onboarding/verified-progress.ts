import type { WorkProfile } from "@spineworkspace/workbench-config";
import type { OnboardingServerState } from "./server-state";

/** A saved personal profile allows workspace entry; it does not certify org setup. */
export function verifiedOnboardingProgress(input: {
  userId: string | null;
  tenantId: string | null;
  workProfile: WorkProfile | null;
  needsWorkProfile?: boolean;
}): Omit<OnboardingServerState, "v" | "updatedAt"> {
  const profileReady = Boolean(
    input.userId && input.tenantId && input.workProfile && !input.needsWorkProfile
  );
  return {
    principalId: input.userId,
    tenantId: input.tenantId,
    profileReady,
    completed: false,
    steps: {
      identity: { completed: Boolean(input.userId), skipped: false },
      organization: { completed: false, skipped: false },
      "work-profile": { completed: profileReady, skipped: false },
    },
    profile: input.workProfile
      ? {
          role: input.workProfile.role,
          department: input.workProfile.projectionId,
          industry: input.workProfile.industry,
          organization: input.workProfile.organization,
        }
      : null,
  };
}
