/**
 * Canonical Datadog → CircleCI release-validation webhook payload.
 *
 * Webhook name (matches .circleci/config.yml release-smart-validation): spineworkspace-deploy
 * CircleCI validate URL: https://circleci.com/api/v3/deploy/hooks/<org-uuid>/validate
 * Authorization header: Bearer CCIVWH_… (from CircleCI Org → Deploys → Webhook secrets)
 *
 * Datadog setup: Integrations → Webhooks → name=spineworkspace-deploy
 *   URL:     VALIDATE_URL below
 *   Payload: PAYLOAD_TEMPLATE below
 *   Header:  Authorization: Bearer <CCIVWH_secret>
 */

export const WEBHOOK_NAME = 'spineworkspace-deploy';
export const ORG_UUID = '56de6307-ac6e-4364-af3e-95d1f0eaab00';

export const VALIDATE_URL =
  `https://circleci.com/api/v3/deploy/hooks/${ORG_UUID}/validate`;

/**
 * Build the JSON body Datadog POSTs to CircleCI when a monitor fires.
 * $ALERT_TRANSITION and $TAGS are Datadog template variables resolved at alert time.
 */
export function buildPayload({
  alertTransition = '$ALERT_TRANSITION',
  tags = '$TAGS',
} = {}) {
  return {
    provider: 'datadog',
    alert_transition: alertTransition,
    tags,
  };
}

/**
 * Paste this JSON string into Datadog Integrations → Webhooks → Payload.
 */
export const PAYLOAD_TEMPLATE = JSON.stringify(buildPayload(), null, 2);

/**
 * Required custom headers for the Datadog webhook.
 * @param {string} ccivwhSecret  CCIVWH_… value from CircleCI Org → Deploys → Webhook secrets
 */
export function buildHeaders(ccivwhSecret) {
  return {
    Authorization: `Bearer ${ccivwhSecret}`,
    'Content-Type': 'application/json',
  };
}

/**
 * Canonical Datadog monitor tags for spineworkspace release gating.
 * Apply all three tag keys on every monitor that should gate a release.
 */
export const MONITOR_TAGS = {
  envs: ['dev', 'test', 'prod'],
  component_names: ['services', 'gateway', 'pages'],
  signal_name: 'spineworkspace-deploy',
};

/**
 * @webhook mention string for Datadog monitor message templates.
 */
export function buildMonitorMention() {
  return `@webhook-${WEBHOOK_NAME}`;
}
