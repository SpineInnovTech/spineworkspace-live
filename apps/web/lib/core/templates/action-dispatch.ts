import type { TemplateAction } from "./types";

const TEMPLATE_ACTION_CAPABILITY_MAP: Record<string, string> = {
  "close-deal": "salesforce.account.update",
};

const TEMPLATE_CONNECTOR_CAPABILITY_MAP: Record<string, string> = {
  email: "gmail.message.send",
  calendar: "google-calendar.event.create",
  slack: "slack.message.send",
};

export function resolveTemplateActionCapability(
  action: TemplateAction,
  actionId: string
): string | null {
  if (action.capability) {
    return TEMPLATE_ACTION_CAPABILITY_MAP[action.capability] ?? action.capability;
  }
  if (action.connector) {
    return TEMPLATE_CONNECTOR_CAPABILITY_MAP[action.connector] ?? null;
  }
  return TEMPLATE_ACTION_CAPABILITY_MAP[actionId] ?? null;
}
