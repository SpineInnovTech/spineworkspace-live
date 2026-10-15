import type { ResolvedProjectionProfile } from "@spineworkspace/workbench-config";

type Listener = () => void;

type BridgeStore = {
  routedProfile: ResolvedProjectionProfile | null;
  listeners: Set<Listener>;
};

declare global {
  var __iwDepartmentProfileBridge: BridgeStore | undefined;
}

function bridgeStore(): BridgeStore {
  if (!globalThis.__iwDepartmentProfileBridge) {
    globalThis.__iwDepartmentProfileBridge = {
      routedProfile: null,
      listeners: new Set(),
    };
  }
  return globalThis.__iwDepartmentProfileBridge;
}

export function publishRoutedDepartmentProfile(profile: ResolvedProjectionProfile | null): void {
  const store = bridgeStore();
  store.routedProfile = profile;
  for (const listener of store.listeners) listener();
}

export function subscribeRoutedDepartmentProfile(listener: Listener): () => void {
  const store = bridgeStore();
  store.listeners.add(listener);
  return () => store.listeners.delete(listener);
}

export function getRoutedDepartmentProfileSnapshot(): ResolvedProjectionProfile | null {
  return bridgeStore().routedProfile;
}

export function resetRoutedDepartmentProfileForTests(): void {
  const store = bridgeStore();
  store.routedProfile = null;
}
