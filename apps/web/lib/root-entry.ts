const FRONTEND_ROOT_DESTINATIONS: Readonly<Record<string, string>> = {
  "https://platform.spineworkspace.com": "/platform",
  "https://connector.spineworkspace.com": "/platform/integration-manager",
  "https://marketplace.spineworkspace.com": "/marketplace",
  "https://onboarding.spineworkspace.com": "/onboarding",
  "https://activation.spineworkspace.com": "/onboarding",
};

/** Accept a validated public origin, never an identity, role or projection hint. */
export function webRootDestination(publicOrigin: string | null): string {
  return (publicOrigin && FRONTEND_ROOT_DESTINATIONS[publicOrigin]) || "/workspace/my-work";
}
