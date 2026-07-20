/**
 * useWorkspaceOperations — Resolves available operations for the current context.
 *
 * Combines:
 *   1. Operation Registry (what operations exist for this entity type)
 *   2. Capability Resolution (which providers are connected and available)
 *   3. Active Context (what entity/work is in focus)
 *
 * Returns a list of operations the user can perform right now.
 */
"use client";

import { useEffect, useMemo, useState } from "react";
import { useActiveContext } from "@/components/l1/workbench/active-context-provider";
import {
  resolveWorkbenchCapabilities,
  isWorkbenchCapabilityFabricConfigured,
  type WorkbenchCapability,
} from "@/lib/workbench-capabilities-client";
import { getOperationsForEntityType, type Operation } from "./operation-registry";

export type ResolvedOperation = Operation & {
  /** Whether the capability backend can execute this operation */
  available: boolean;
  /** The resolved capability ID (if available) */
  capabilityId?: string;
  /** The connected provider (if available) */
  provider?: string;
  /** Reason operation is not available */
  unavailableReason?: string;
};

export type UseWorkspaceOperationsResult = {
  /** Operations resolved for current context */
  operations: ResolvedOperation[];
  /** Whether operations are loading */
  loading: boolean;
  /** Error message if resolution failed */
  error: string | null;
  /** Group operations by family */
  byFamily: Record<string, ResolvedOperation[]>;
  /** Quick actions (top 4-6 most relevant) */
  quickActions: ResolvedOperation[];
};

/**
 * Match an operation's capability pattern to a resolved capability.
 *
 * Pattern examples:
 *   "slack.message.send"  → exact match
 *   "*.email.send"        → matches any provider with email.send
 *   "*.call"              → matches any provider with call
 */
function matchesCapabilityPattern(pattern: string, capabilityId: string): boolean {
  if (pattern === capabilityId) return true;
  if (!pattern.includes("*")) return false;

  const patternParts = pattern.split(".");
  const capParts = capabilityId.split(".");

  if (patternParts.length !== capParts.length) return false;

  return patternParts.every((part, i) => part === "*" || part === capParts[i]);
}

export function useWorkspaceOperations(): UseWorkspaceOperationsResult {
  const { context } = useActiveContext();
  const [capabilities, setCapabilities] = useState<WorkbenchCapability[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Resolve capabilities when context changes
  useEffect(() => {
    if (!isWorkbenchCapabilityFabricConfigured()) {
      setLoading(false);
      return;
    }

    let current = true;
    setLoading(true);
    setError(null);

    resolveWorkbenchCapabilities()
      .then((resolution) => {
        if (current) {
          setCapabilities(resolution.capabilities || []);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (current) {
          setCapabilities([]);
          setLoading(false);
          // Silent — missing provider/runtime is expected
        }
      });

    return () => {
      current = false;
    };
  }, [context?.entity?.id, context?.entity?.type]);

  // Get operations for current entity type
  const entityType = context?.entity?.type || "_default";
  const registryOperations = useMemo(() => getOperationsForEntityType(entityType), [entityType]);

  // Match registry operations to resolved capabilities
  const operations = useMemo(() => {
    return registryOperations.map((op) => {
      // Find matching capability
      const matchedCap = capabilities.find((cap) =>
        matchesCapabilityPattern(op.capabilityPattern, cap.id)
      );

      if (matchedCap) {
        return {
          ...op,
          available: true,
          capabilityId: matchedCap.id,
          provider: matchedCap.provider,
        };
      }

      // Check if pattern is a wildcard that could match any connected provider
      const wildcardMatch = capabilities.find((cap) => {
        const capFamily = cap.category;
        return op.family === "communication" && capFamily === "communication";
      });

      if (wildcardMatch && op.capabilityPattern.includes("*")) {
        return {
          ...op,
          available: true,
          capabilityId: wildcardMatch.id,
          provider: wildcardMatch.provider,
        };
      }

      return {
        ...op,
        available: false,
        unavailableReason: "No connected provider",
      };
    });
  }, [registryOperations, capabilities]);

  // Group by family
  const byFamily = useMemo(() => {
    const groups: Record<string, ResolvedOperation[]> = {};
    for (const op of operations) {
      if (!groups[op.family]) groups[op.family] = [];
      groups[op.family].push(op);
    }
    return groups;
  }, [operations]);

  // Quick actions: top available operations
  const quickActions = useMemo(() => {
    return operations.filter((op) => op.available).slice(0, 6);
  }, [operations]);

  return {
    operations,
    loading,
    error,
    byFamily,
    quickActions,
  };
}
