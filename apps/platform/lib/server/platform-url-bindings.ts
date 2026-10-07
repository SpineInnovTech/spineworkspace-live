import "server-only";

import {
  resolvePlatformConfiguration,
  type ResolvedPlatformConfiguration,
} from "@spineworkspace/config/platform-config";
import type { EnvironmentPickerEntry } from "@spineworkspace/config/platform-bindings";

export type PlatformUrlBindingsSnapshot = {
  activeSpineEnv: string;
  environmentPicker: EnvironmentPickerEntry[];
  resolvedUrls: Record<string, string>;
  activePickerEntry?: EnvironmentPickerEntry;
};

function spineEnvFromProcess(): string {
  return process.env.SPINE_ENV ?? process.env.ENVIRONMENT ?? "test";
}

function deploymentFromPicker(
  resolved: ResolvedPlatformConfiguration,
  spineEnv: string
): string | undefined {
  const bindings = resolved.effective.bindings as {
    environmentPicker?: EnvironmentPickerEntry[];
  };
  const entry = bindings.environmentPicker?.find((e) => e.spine_env === spineEnv);
  return entry?.deployment;
}

export function loadPlatformUrlBindingsSnapshot(
  spineEnv = spineEnvFromProcess()
): PlatformUrlBindingsSnapshot {
  const preview = resolvePlatformConfiguration({ spineEnv });
  const deployment = deploymentFromPicker(preview, spineEnv);
  const bootstrap = resolvePlatformConfiguration({ spineEnv, deployment });

  const bindings = bootstrap.effective.bindings as {
    environmentPicker: EnvironmentPickerEntry[];
    resolved: Record<string, string>;
    activeSpineEnv?: string;
    pickerEntry?: EnvironmentPickerEntry;
  };

  return {
    activeSpineEnv: bindings.activeSpineEnv ?? spineEnv,
    environmentPicker: bindings.environmentPicker ?? [],
    resolvedUrls: bindings.resolved ?? {},
    activePickerEntry: bindings.pickerEntry,
  };
}
