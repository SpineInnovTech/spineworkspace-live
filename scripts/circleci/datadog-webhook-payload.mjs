/**
 * Canonical payload module for the CircleCI Smart Deploys → Datadog validation webhook.
 * Webhook name: spineworkspace-deploy
 * Ingest URL: https://circleci.com/api/v3/deploy/hooks/56de6307-ac6e-4364-af3e-95d1f0eaab00/validate
 */

export const ORG_UUID = "56de6307-ac6e-4364-af3e-95d1f0eaab00";
export const VALIDATE_URL = `https://circleci.com/api/v3/deploy/hooks/${ORG_UUID}/validate`;
export const WEBHOOK_NAME = "spineworkspace-deploy";

export const MONITOR_TAGS = {
  envs: ["dev", "test", "prod"],
  components: ["services", "gateway", "pages"],
  signal_name: WEBHOOK_NAME,
};

/**
 * Build the JSON payload sent by Datadog to the CircleCI validate endpoint.
 * @param {object} opts
 * @param {"triggered"|"recovered"|"re-triggered"} opts.alert_transition
 * @param {string} opts.env - "dev" | "test" | "prod"
 * @param {string} opts.component_name - "services" | "gateway" | "pages"
 */
export function buildPayload({ alert_transition = "triggered", env = "dev", component_name = "services" } = {}) {
  return {
    provider: "datadog",
    alert_transition,
    tags: `env:${env},component_name:${component_name},signal_name:${WEBHOOK_NAME}`,
  };
}

/**
 * Build the Authorization header for the CircleCI validate endpoint.
 * @param {string} secret - CCIVWH_… token from CircleCI Org → Deploys → Webhook secrets
 */
export function buildHeaders(secret) {
  if (!secret || !secret.startsWith("CCIVWH_")) {
    throw new Error("CIRCLECI_VALIDATION_WEBHOOK_SECRET must start with CCIVWH_");
  }
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${secret}`,
  };
}

/**
 * Returns the Datadog monitor mention string for alerting via this webhook.
 * @param {string} [name]
 */
export function buildMonitorMention(name = WEBHOOK_NAME) {
  return `@webhook-${name}`;
}

export const PAYLOAD_TEMPLATE = buildPayload();
