/**
 * Intervention Levels — §15.1 Spec Compliance
 *
 * Defines 6 levels for Twin intervention:
 * Level 0: No Surface (low-value observations, routine context assembly)
 * Level 1: Passive Indication (small badge / "Prepared" indicator)
 * Level 2: Contextual Card (non-blocking Twin card in current view)
 * Level 3: Attention Notification (important risks, deadlines, material changes)
 * Level 4: Decision Required (proposal/approval in queue + bottom action sheet)
 * Level 5: Blocking Policy Event (policy/security/data integrity prevents operation)
 */

// ─── Types ───────────────────────────────────────────────────────────────────

export enum InterventionLevel {
  NONE = 0,
  PASSIVE = 1,
  CONTEXTUAL = 2,
  ATTENTION = 3,
  DECISION = 4,
  BLOCKING = 5,
}

export interface LevelConfig {
  level: InterventionLevel;
  label: string;
  description: string;
  color: string;
  bgColor: string;
  borderColor: string;
  /** How this level surfaces to the user */
  surfaceBehavior: "hidden" | "badge" | "card" | "notification" | "sheet" | "blocking-overlay";
  /** Whether this level requires user acknowledgment */
  requiresAck: boolean;
  /** Whether this level can be auto-dismissed */
  autoDismiss: boolean;
  /** Auto-dismiss timeout in ms (0 = never) */
  dismissTimeout: number;
}

export interface SignalMetadata {
  /** Material impact on user's work */
  materialImpact: boolean;
  /** Time-sensitive action required */
  timeSensitive: boolean;
  /** Confidence score 0-1 */
  confidence: number;
  /** A governed approval or decision is required; this is not a blocking condition. */
  policyRequired: boolean;
  /** User explicitly requested notification */
  userRequested: boolean;
  /** Execution is blocked or failed */
  executionBlocked: boolean;
  /** Signal category for throttling */
  category: string;
  /** Whether this is a repeated/low-value signal */
  isLowValue: boolean;
}

export interface ResolvedIntervention {
  level: InterventionLevel;
  config: LevelConfig;
  reason: string;
}

// ─── Level Configurations ────────────────────────────────────────────────────

export const LEVEL_CONFIGS: Record<InterventionLevel, LevelConfig> = {
  [InterventionLevel.NONE]: {
    level: InterventionLevel.NONE,
    label: "None",
    description: "No surface — low-value observations and routine context assembly",
    color: "text-gray-400",
    bgColor: "bg-gray-50",
    borderColor: "border-gray-200",
    surfaceBehavior: "hidden",
    requiresAck: false,
    autoDismiss: true,
    dismissTimeout: 0,
  },
  [InterventionLevel.PASSIVE]: {
    level: InterventionLevel.PASSIVE,
    label: "Passive",
    description: "Small badge or 'Prepared' indicator without forcing panel open",
    color: "text-gray-500",
    bgColor: "bg-gray-50",
    borderColor: "border-gray-200",
    surfaceBehavior: "badge",
    requiresAck: false,
    autoDismiss: true,
    dismissTimeout: 10000,
  },
  [InterventionLevel.CONTEXTUAL]: {
    level: InterventionLevel.CONTEXTUAL,
    label: "Contextual",
    description: "Non-blocking Twin card appears directly within the current view",
    color: "text-blue-600",
    bgColor: "bg-blue-50",
    borderColor: "border-blue-200",
    surfaceBehavior: "card",
    requiresAck: false,
    autoDismiss: true,
    dismissTimeout: 30000,
  },
  [InterventionLevel.ATTENTION]: {
    level: InterventionLevel.ATTENTION,
    label: "Attention",
    description: "Important risks, deadlines, or material changes requiring review",
    color: "text-amber-600",
    bgColor: "bg-amber-50",
    borderColor: "border-amber-200",
    surfaceBehavior: "notification",
    requiresAck: true,
    autoDismiss: false,
    dismissTimeout: 0,
  },
  [InterventionLevel.DECISION]: {
    level: InterventionLevel.DECISION,
    label: "Decision Required",
    description: "A proposal or approval appears in the approval queue and bottom action sheet",
    color: "text-violet-600",
    bgColor: "bg-violet-50",
    borderColor: "border-violet-200",
    surfaceBehavior: "sheet",
    requiresAck: true,
    autoDismiss: false,
    dismissTimeout: 0,
  },
  [InterventionLevel.BLOCKING]: {
    level: InterventionLevel.BLOCKING,
    label: "Blocking",
    description: "Policy, security, or data integrity explicitly prevents the operation",
    color: "text-red-600",
    bgColor: "bg-red-50",
    borderColor: "border-red-200",
    surfaceBehavior: "blocking-overlay",
    requiresAck: true,
    autoDismiss: false,
    dismissTimeout: 0,
  },
};

// ─── Resolver ────────────────────────────────────────────────────────────────

/**
 * Evaluates signal metadata and assigns an intervention level.
 * Higher levels always override lower levels.
 */
export function resolveInterventionLevel(metadata: SignalMetadata): ResolvedIntervention {
  const reasons: string[] = [];
  let level = InterventionLevel.NONE;

  // Level 5: an operation is explicitly prevented by policy, security, or data
  // integrity. A request for approval is consequential, but not a block.
  if (metadata.executionBlocked) {
    level = InterventionLevel.BLOCKING;
    reasons.push("Execution blocked by policy, security, or data integrity");
  }

  // Level 4: Decision Required. Confidence is evidence quality only; it can
  // never create authority or turn an observation into an approval request.
  if (level < InterventionLevel.DECISION && metadata.policyRequired) {
    level = InterventionLevel.DECISION;
    reasons.push("Governed decision required");
  }

  // Level 3: Attention Notification
  if (level < InterventionLevel.ATTENTION) {
    if (metadata.timeSensitive) {
      level = InterventionLevel.ATTENTION;
      reasons.push("Time-sensitive action");
    } else if (metadata.materialImpact && metadata.confidence > 0.5) {
      level = InterventionLevel.ATTENTION;
      reasons.push("Material impact detected");
    } else if (metadata.userRequested) {
      level = InterventionLevel.ATTENTION;
      reasons.push("User requested notification");
    }
  }

  // Level 2: Contextual Card
  if (level < InterventionLevel.CONTEXTUAL && metadata.confidence > 0.3 && !metadata.isLowValue) {
    level = InterventionLevel.CONTEXTUAL;
    reasons.push("Contextual insight available");
  }

  // Level 1: Passive Indication
  if (level < InterventionLevel.PASSIVE && !metadata.isLowValue) {
    level = InterventionLevel.PASSIVE;
    reasons.push("Prepared indicator");
  }

  // Low-value signals get demoted
  if (metadata.isLowValue && level > InterventionLevel.PASSIVE) {
    level = InterventionLevel.PASSIVE;
    reasons.push("Low-value signal — demoted to passive");
  }

  return {
    level,
    config: LEVEL_CONFIGS[level],
    reason: reasons.join("; ") || "No intervention needed",
  };
}

// ─── Level Badge Component ───────────────────────────────────────────────────

export function LevelBadge({ level }: { level: InterventionLevel }) {
  const config = LEVEL_CONFIGS[level];

  if (level === InterventionLevel.NONE) return null;

  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium ${config.color} ${config.bgColor} border ${config.borderColor}`}
    >
      {level >= InterventionLevel.ATTENTION && (
        <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
      )}
      {config.label}
    </span>
  );
}

// ─── Hook ────────────────────────────────────────────────────────────────────

export function useInterventionLevel(metadata: SignalMetadata | null) {
  if (!metadata) {
    return {
      level: InterventionLevel.NONE,
      config: LEVEL_CONFIGS[InterventionLevel.NONE],
      reason: "No signal",
    };
  }
  return resolveInterventionLevel(metadata);
}
