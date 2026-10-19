/**
 * Outcome verification — the observe/compare step of the governed loop.
 *
 *   outcome_event → build expected effects from the package's resolved routes
 *   → observe actual state → compareEffects → verification verdict
 *
 * Observation channels, strongest first:
 *   1. provider read-back via the edge projection — the entity the write
 *      targeted, materialized back through the connector sync path
 *      (`source: "provider_read_back"` — provider state, not reporter claim).
 *   2. reporter-structured `reconciliation.observed_effects` / structured
 *      evidence items (`source: "provider_response"` — attested facts whose
 *      shape can be checked against the declared expectation).
 *
 * A report that cannot be observed by any channel is `unverifiable` — not
 * verified, not contradicted. Only `reconciled` earns `verified_at`.
 */

import type { Effect } from "./execution-plan";
import type {
  EffectMatch,
  ExecutionLifecycleState,
  ObservedEffect,
} from "./reconciliation";
import { compareEffects } from "./reconciliation";
import { TOOL_CAPABILITIES } from "./catalog";

export type OutcomeVerificationState = ExecutionLifecycleState | "unverifiable";

export interface OutcomeVerification {
  readonly state: OutcomeVerificationState;
  readonly reconciliationId: string;
  readonly expectedCount: number;
  readonly matchedCount: number;
  readonly observationSources: readonly string[];
  readonly mismatchReasons: readonly string[];
  readonly verifiedAt?: string;
}

import type { D1Like } from "./d1-stores";

interface HandoffPayload {
  action?: { kind?: string; target?: string };
  resolved_routes?: { capabilityId?: string; provider?: string }[];
  success_criteria?: { id?: string; description?: string }[];
}

interface ReporterObservedEffect {
  kind?: string;
  operation?: string;
  target_type?: string;
  targetType?: string;
  target_id?: string;
  targetId?: string;
  observed_at?: string;
  observedAt?: string;
  attributes?: Record<string, unknown>;
}

/**
 * Expected effects are stamped from the resolved routes' tool effect
 * signatures — the same source the plan-authority path uses — never from the
 * reporter's claim. `action.target` becomes the expected targetId except for
 * `create` operations, where the provider mints the id.
 */
function expectedEffectsFromPayload(payload: HandoffPayload): Effect[] {
  const target = payload.action?.target?.trim() || undefined;
  const seen = new Set<string>();
  const expected: Effect[] = [];
  for (const route of payload.resolved_routes ?? []) {
    const capabilityId = route.capabilityId;
    if (!capabilityId || seen.has(capabilityId)) continue;
    seen.add(capabilityId);
    // The route's provider disambiguates provider-specific effect signatures.
    const tool =
      TOOL_CAPABILITIES.find(
        (t) =>
          t.enabled &&
          t.capabilityId === capabilityId &&
          t.provider === route.provider &&
          t.effectSignature
      ) ??
      TOOL_CAPABILITIES.find(
        (t) => t.enabled && t.capabilityId === capabilityId && t.effectSignature
      );
    const sig = tool?.effectSignature;
    if (!sig) continue;
    expected.push({
      kind: sig.kind,
      operation: sig.operation,
      targetType: sig.targetType,
      targetId: sig.operation === "create" ? undefined : target,
      description: `handoff ${capabilityId}`,
    });
  }
  return expected;
}

function reporterObservedEffects(body: {
  evidence?: { kind?: string; details?: Record<string, unknown> }[];
  reconciliation?: { observed_effects?: ReporterObservedEffect[] };
}): ObservedEffect[] {
  const observed: ObservedEffect[] = [];
  for (const raw of body.reconciliation?.observed_effects ?? []) {
    const kind = raw.kind?.trim();
    const operation = raw.operation?.trim() as ObservedEffect["operation"] | undefined;
    const targetType = (raw.target_type ?? raw.targetType)?.trim();
    if (!kind || !operation || !targetType) continue;
    observed.push({
      kind,
      operation,
      targetType,
      targetId: raw.target_id ?? raw.targetId,
      observedAt: raw.observed_at ?? raw.observedAt ?? new Date().toISOString(),
      source: "provider_response",
      attributes: raw.attributes,
    });
  }
  // Structured evidence entries count as attested effects only when they carry
  // a machine-checkable shape (kind + operation + target type in details).
  for (const item of body.evidence ?? []) {
    const details = item.details;
    if (!details) continue;
    const kind = String(details.kind ?? item.kind ?? "").trim();
    const operation = String(details.operation ?? "").trim() as
      | ObservedEffect["operation"]
      | "";
    const targetType = String(details.target_type ?? details.targetType ?? "").trim();
    if (!kind || !operation || !targetType) continue;
    observed.push({
      kind,
      operation,
      targetType,
      targetId:
        typeof details.target_id === "string"
          ? details.target_id
          : typeof details.targetId === "string"
            ? details.targetId
            : undefined,
      observedAt: new Date().toISOString(),
      source: "provider_response",
      attributes: details,
    });
  }
  return observed;
}

/**
 * Provider-state observation through the edge projection: the write's target
 * materialized back via connector sync is independent of the reporter. The
 * observation must postdate dispatch — a stale row proves nothing changed.
 * For `delete`, absence of the row is the observation; presence contradicts.
 */
async function projectionObservedEffects(
  db: D1Like,
  tenantId: string,
  expected: readonly Effect[],
  dispatchedAt: string
): Promise<ObservedEffect[]> {
  const observed: ObservedEffect[] = [];
  for (const effect of expected) {
    if (!effect.targetId) continue;
    const row = await db
      .prepare(
        `SELECT id, source_id, status, data, updated_at FROM spine_entities
          WHERE tenant_id = ? AND (source_id = ? OR id = ?)`
      )
      .bind(tenantId, effect.targetId, effect.targetId)
      .first<{
        id: string;
        source_id?: string;
        status?: string;
        data?: string;
        updated_at?: string;
      }>()
      .catch(() => null);

    if (effect.operation === "delete") {
      if (row && (row.status ?? "") !== "deleted") {
        // Still present post-dispatch — an observed fact that corresponds to
        // nothing expected, landing as an unexpected effect (contradiction).
        observed.push({
          kind: effect.kind,
          operation: "read",
          targetType: effect.targetType,
          targetId: effect.targetId,
          observedAt: row.updated_at ?? new Date().toISOString(),
          source: "provider_read_back",
        });
      } else {
        observed.push({
          kind: effect.kind,
          operation: "delete",
          targetType: effect.targetType,
          targetId: effect.targetId,
          observedAt: new Date().toISOString(),
          source: "provider_read_back",
        });
      }
      continue;
    }

    if (!row || !row.updated_at || row.updated_at < dispatchedAt) continue;
    let attributes: Record<string, unknown> | undefined;
    try {
      attributes = row.data ? (JSON.parse(row.data) as Record<string, unknown>) : undefined;
    } catch {
      attributes = undefined;
    }
    observed.push({
      kind: effect.kind,
      operation: effect.operation,
      targetType: effect.targetType,
      targetId: effect.targetId,
      observedAt: row.updated_at,
      source: "provider_read_back",
      attributes,
    });
  }
  return observed;
}

export interface VerifyOutcomeOptions {
  /**
   * E2E-G05: Immediate targeted point read-back hook.
   * Triggered when edge projection read-back hasn't caught up post-dispatch.
   * Allows direct entity point lookup against the source provider or cache.
   */
  pointReadBack?: (targetId: string, effect: Effect) => Promise<ObservedEffect | null>;
}

export async function verifyOutcome(
  db: D1Like,
  tenantId: string,
  pkg: { package_id: string; payload_json?: string; created_at?: string },
  body: {
    status?: string;
    evidence?: { kind?: string; details?: Record<string, unknown> }[];
    reconciliation?: {
      finding?: string;
      work_status?: string;
      evidence_label?: string;
      observed_effects?: ReporterObservedEffect[];
    };
  },
  dispatchedAt: string,
  now: string,
  options?: VerifyOutcomeOptions
): Promise<OutcomeVerification> {
  let payload: HandoffPayload = {};
  try {
    payload = pkg.payload_json ? (JSON.parse(pkg.payload_json) as HandoffPayload) : {};
  } catch {
    payload = {};
  }

  const expected = expectedEffectsFromPayload(payload);

  const reporter = reporterObservedEffects(body);
  const projection = await projectionObservedEffects(db, tenantId, expected, dispatchedAt);
  const pointObserved: ObservedEffect[] = [];
  if (options?.pointReadBack && projection.length === 0) {
    for (const effect of expected) {
      if (effect.targetId) {
        try {
          const res = await options.pointReadBack(effect.targetId, effect);
          if (res) pointObserved.push(res);
        } catch {
          // ignore non-fatal point read-back failure
        }
      }
    }
  }
  const observedEffects = [...projection, ...pointObserved, ...reporter];

  const comparison = compareEffects({
    expectedEffects: expected,
    observedEffects,
  });

  const sources = [...new Set(observedEffects.map((o) => o.source))];

  // Distinguish "channels observed and contradicted" from "nothing observable".
  // A claim with no observation channel — including a failure claim — is
  // unverified, not proven true or false.
  const state: OutcomeVerificationState =
    expected.length === 0 || observedEffects.length === 0
      ? "unverifiable"
      : comparison.state;

  const mismatchReasons = comparison.matches
    .flatMap((m: EffectMatch) => m.mismatchReasons)
    .concat(
      comparison.unexpectedEffects.map(
        (o) => `unexpected_effect:${o.kind}/${o.operation}/${o.targetId ?? "unknown"}`
      )
    );

  return {
    state,
    reconciliationId: `ver_${pkg.package_id.replace(/-/g, "").slice(0, 16)}`,
    expectedCount: comparison.expectedCount,
    matchedCount: comparison.matchedCount,
    observationSources: sources,
    mismatchReasons,
    verifiedAt: state === "reconciled" ? now : undefined,
  };
}
