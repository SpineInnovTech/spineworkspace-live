/**
 * Projection State Machine
 *
 * Defines the explicit states a projection can be in.
 * Views MUST NOT silently substitute fabricated business data in production.
 *
 * States:
 *   LOADING      — projection being assembled
 *   LIVE         — fresh data from gateway
 *   STALE        — data exists but freshness exceeded threshold
 *   EMPTY        — gateway returned valid response with no entities
 *   UNAVAILABLE  — gateway target not configured (dev only)
 *   UNAUTHORIZED — session exists but lacks projection authority
 *   ERROR        — gateway returned an error
 *
 * Mock fallback is ONLY permitted when:
 *   - NODE_ENV === "development" AND projection is UNAVAILABLE
 *   - Explicit previewMode flag is set
 *
 * In production: EMPTY and ERROR are shown as governed states.
 * Never fake pipeline state.
 */

export type ProjectionState =
  | "loading"
  | "live"
  | "stale"
  | "empty"
  | "unavailable"
  | "unauthorized"
  | "error";

export interface ProjectionStatus {
  state: ProjectionState;
  /** Human-readable reason for the current state */
  message?: string;
  /** ISO timestamp of last successful projection */
  lastUpdated?: string;
  /** Seconds since last successful projection */
  ageSeconds?: number;
  /** Whether mock/preview data is being shown (dev only) */
  isPreview: boolean;
}

const STALE_THRESHOLD_SECONDS = 300; // 5 minutes

export function deriveProjectionStatus(params: {
  hasPayload: boolean;
  entityCount: number;
  composedAt?: string;
  errorCode?: string;
  isGatewayConfigured: boolean;
  isAuthorized: boolean;
  previewMode?: boolean;
}): ProjectionStatus {
  const {
    hasPayload,
    entityCount,
    composedAt,
    errorCode,
    isGatewayConfigured,
    isAuthorized,
    previewMode,
  } = params;

  // Gateway not configured — dev/demo only
  if (!isGatewayConfigured) {
    return {
      state: "unavailable",
      message: "Projection gateway is not configured",
      isPreview: previewMode === true || (typeof process !== "undefined" && process.env?.NODE_ENV === "development"),
    };
  }

  // Authorization failure
  if (!isAuthorized) {
    return {
      state: "unauthorized",
      message: "Your session does not have access to this projection",
      isPreview: false,
    };
  }

  // Gateway error
  if (errorCode) {
    return {
      state: "error",
      message: `Projection failed: ${errorCode}`,
      isPreview: false,
    };
  }

  // No payload
  if (!hasPayload) {
    return {
      state: "loading",
      isPreview: false,
    };
  }

  // Calculate freshness
  const ageSeconds = composedAt
    ? Math.floor((Date.now() - new Date(composedAt).getTime()) / 1000)
    : undefined;

  // Empty projection (valid response, no data)
  if (entityCount === 0) {
    return {
      state: "empty",
      message: "No data available for this projection",
      lastUpdated: composedAt,
      ageSeconds,
      isPreview: false,
    };
  }

  // Stale check
  if (ageSeconds !== undefined && ageSeconds > STALE_THRESHOLD_SECONDS) {
    return {
      state: "stale",
      message: `Data is ${Math.floor(ageSeconds / 60)} minutes old`,
      lastUpdated: composedAt,
      ageSeconds,
      isPreview: false,
    };
  }

  // Live
  return {
    state: "live",
    lastUpdated: composedAt,
    ageSeconds,
    isPreview: false,
  };
}

/**
 * Whether mock/preview data should be shown.
 * ONLY in development or explicit preview mode.
 */
export function shouldShowPreview(status: ProjectionStatus): boolean {
  return status.isPreview && (status.state === "unavailable" || status.state === "loading");
}

/**
 * Whether the view should render at all.
 * In production, EMPTY and ERROR are shown as governed states.
 */
export function shouldRenderView(status: ProjectionStatus): boolean {
  return status.state === "live" || status.state === "stale" || status.isPreview;
}