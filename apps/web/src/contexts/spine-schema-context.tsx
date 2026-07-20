/**
 * SpineSchema Context — Role × Department × Industry Projection
 *
 * Holds the resolved schema for the current user/session. Schema is computed once
 * on auth success and cached for the session lifetime. Re-computed on workspace switch.
 *
 * Flow: User logs in → auth resolves role/department/industry from JWT
 *  → calls POST /api/v1/schema/resolve → stores in context → all child components
 *  adapt rendering based on schema (entity types, connectors, signals, governance).
 */

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";

// ─── Schema Type Definitions ────────────────────────────────────────────────
// Mirrors gateway/src/spine-schema.ts

export interface GovernanceDefaults {
  autoPromote: boolean;
  requiresApproval: string[];
}

export interface ActivationThresholds {
  minMemories: number;
  minSignals: number;
  requireCreamy: boolean;
}

export interface SpineSchema {
  schemaVersion: number;
  domains: string[];
  entityTypes: string[];
  signalTypes: string[];
  memoryCategories: string[];
  connectorPriorities: string[];
  governanceDefaults: GovernanceDefaults;
  twinContext: {
    role: string;
    department: string;
    industry: string;
    activationThresholds: ActivationThresholds;
  };
  identityComplete: boolean;
}

// ─── Context Value ──────────────────────────────────────────────────────────

interface SpineSchemaContextValue {
  /** Resolved schema for the current user (null while loading or on error) */
  schema: SpineSchema | null;
  /** True while resolving schema from gateway */
  isLoading: boolean;
  /** Error message if resolution failed */
  error: string | null;
  /** Manually trigger schema resolution (used on workspace switch) */
  refresh: () => Promise<void>;
}

const SpineSchemaContext = createContext<SpineSchemaContextValue | null>(null);

// ─── Provider ───────────────────────────────────────────────────────────────

interface SpineSchemaProviderProps {
  children: ReactNode;
  /** Optional callback when schema resolves */
  onSchemaResolved?: (schema: SpineSchema) => void;
}

export function SpineSchemaProvider({
  children,
  onSchemaResolved,
}: SpineSchemaProviderProps) {
  const [schema, setSchema] = useState<SpineSchema | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Resolve schema from gateway endpoint.
   * Called on auth success with identity extracted from JWT.
   */
  const refresh = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/v1/schema/resolve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // No body needed — identity extracted from JWT server-side
      });

      if (!response.ok) {
        const text = await response.text();
        throw new Error(
          `Schema resolution failed: ${response.status} ${text.slice(0, 100)}`
        );
      }

      const resolved = (await response.json()) as SpineSchema;
      setSchema(resolved);
      setError(null);

      if (onSchemaResolved) {
        onSchemaResolved(resolved);
      }

      console.log(
        "[v0] SpineSchema resolved:",
        resolved.twinContext.role,
        resolved.twinContext.department,
        resolved.twinContext.industry,
        "entityTypes:",
        resolved.entityTypes.length
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      setError(message);
      console.error("[v0] SpineSchema resolution failed:", message);
      // Don't throw — allow graceful degradation
    } finally {
      setIsLoading(false);
    }
  }, [onSchemaResolved]);

  /**
   * Auto-fetch schema on mount.
   * The gateway injects identity from JWT, so schema is user-specific.
   */
  useEffect(() => {
    refresh();
  }, [refresh]);

  const value: SpineSchemaContextValue = {
    schema,
    isLoading,
    error,
    refresh,
  };

  return (
    <SpineSchemaContext.Provider value={value}>
      {children}
    </SpineSchemaContext.Provider>
  );
}

// ─── Hook ───────────────────────────────────────────────────────────────────

export function useSpineSchema(): SpineSchemaContextValue {
  const context = useContext(SpineSchemaContext);
  if (!context) {
    throw new Error(
      "useSpineSchema() called outside SpineSchemaProvider. Wrap your app with <SpineSchemaProvider>."
    );
  }
  return context;
}
