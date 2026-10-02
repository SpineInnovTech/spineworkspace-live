import { resolveTemplateActionCapability as resolveSharedTemplateActionCapability } from "@spineworkspace/workbench-config";

import type { TemplateAction } from "./types";

export function resolveTemplateActionCapability(
  action: TemplateAction,
  actionId: string
): string | null {
  return resolveSharedTemplateActionCapability(action, actionId);
}
