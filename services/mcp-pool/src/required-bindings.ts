export const REQUIRED_BINDINGS = [
  "PROVIDER_MANAGEMENT",
  "INTEGRATION_MANAGEMENT",
  "TASK_MANAGEMENT",
  "SPINE",
] as const;

export type RequiredBindingName = (typeof REQUIRED_BINDINGS)[number];

export function missingRequiredBindings(
  env: Record<string, unknown>
): RequiredBindingName[] {
  return REQUIRED_BINDINGS.filter((binding) => !env[binding]);
}
