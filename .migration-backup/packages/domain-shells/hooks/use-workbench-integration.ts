/**
 * Comprehensive Workbench Integration Hooks
 *
 * Connects:
 * - Multi-app portfolio (RevOps, SalesOps, etc.)
 * - Backend services (Spine, Memory, Governance)
 * - Real-time data sync
 * - Cross-domain navigation
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { usePlatform } from "@spineworkspace/bootstrap";
import { useGateway } from "@spineworkspace/gateway-sdk";

// ============================================================================
// 1. useDomainNavigation - Cross-app navigation bridge
// ============================================================================

export interface DomainApp {
  id: string;
  name: string;
  path: string;
  icon: React.ReactNode;
  requiresPermission?: string;
}

export function useDomainNavigation() {
  const { permissions } = usePlatform();

  const allDomains: DomainApp[] = [
    { id: "account-success", name: "Account Success", path: "/workspace", icon: "👥" },
    { id: "revops", name: "RevOps", path: "/revops", icon: "📈" },
    { id: "salesops", name: "SalesOps", path: "/salesops", icon: "🤝" },
    { id: "personal", name: "Personal", path: "/personal", icon: "👤" },
    { id: "admin", name: "Admin", path: "/admin", icon: "⚙️", requiresPermission: "admin" },
  ];

  const accessibleDomains = allDomains.filter(
    (domain) => !domain.requiresPermission || permissions.includes(domain.requiresPermission)
  );

  const navigateToDomain = useCallback((domainId: string) => {
    const domain = allDomains.find((d) => d.id === domainId);
    if (domain) {
      window.location.href = domain.path;
    }
  }, []);

  return { allDomains, accessibleDomains, navigateToDomain };
}

// ============================================================================
// 2. useBackendSync - Real-time backend data synchronization
// ============================================================================

export interface SyncConfig {
  interval?: number; // ms between syncs
  retryAttempts?: number;
  onSync?: (data: any) => void;
  onError?: (error: Error) => void;
}

export function useBackendSync(config: SyncConfig = {}) {
  const { interval = 30000, retryAttempts = 3, onSync, onError } = config;
  const { orgId } = usePlatform();
  const { getEntityData, getSignals } = useGateway();
  const [syncing, setSyncing] = useState(false);
  const [lastSync, setLastSync] = useState<Date | null>(null);
  const retryCountRef = useRef(0);
  const syncIntervalRef = useRef<NodeJS.Timeout>();

  const performSync = useCallback(async () => {
    if (!orgId) return;

    try {
      setSyncing(true);
      const [entityData, signals] = await Promise.all([
        getEntityData("all", orgId),
        getSignals(orgId),
      ]);

      onSync?.({ entityData, signals });
      setLastSync(new Date());
      retryCountRef.current = 0;
    } catch (error) {
      const err = error instanceof Error ? error : new Error(String(error));

      if (retryCountRef.current < retryAttempts) {
        retryCountRef.current++;
        console.warn(`[v0] Sync failed, retrying (${retryCountRef.current}/${retryAttempts})`);
      } else {
        onError?.(err);
      }
    } finally {
      setSyncing(false);
    }
  }, [orgId, getEntityData, getSignals, onSync, onError, retryAttempts]);

  useEffect(() => {
    performSync(); // Sync immediately on mount
    syncIntervalRef.current = setInterval(performSync, interval);
    return () => clearInterval(syncIntervalRef.current);
  }, [performSync, interval]);

  return { syncing, lastSync, performSync };
}

// ============================================================================
// 3. useSpineData - Spine SSOT data fetching with caching
// ============================================================================

export interface SpineEntity {
  id: string;
  type: string;
  name: string;
  [key: string]: any;
}

const spineCache = new Map<string, { data: SpineEntity[]; timestamp: number }>();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

export function useSpineData(entityType: string) {
  const { orgId } = usePlatform();
  const { getEntityData } = useGateway();
  const [data, setData] = useState<SpineEntity[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const fetchData = useCallback(async () => {
    if (!orgId) return;

    const cacheKey = `${orgId}:${entityType}`;
    const cached = spineCache.get(cacheKey);

    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
      setData(cached.data);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await getEntityData(entityType, orgId);
      setData(result);
      spineCache.set(cacheKey, { data: result, timestamp: Date.now() });
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      setError(error);
      console.error(`[v0] Failed to fetch Spine data (${entityType}):`, error);
    } finally {
      setLoading(false);
    }
  }, [orgId, entityType, getEntityData]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, loading, error, refetch: fetchData };
}

// ============================================================================
// 4. useSignalDetection - Intelligence signal detection and classification
// ============================================================================

export type SignalType = "risk" | "opportunity" | "insight" | "action";
export type SignalSeverity = "critical" | "high" | "medium" | "low" | "info";

export interface Signal {
  id: string;
  type: SignalType;
  severity: SignalSeverity;
  title: string;
  description: string;
  source: string;
  confidence: number; // 0-100
  timestamp: Date;
  metadata?: Record<string, any>;
}

export function useSignalDetection() {
  const { orgId, user } = usePlatform();
  const { getSignals } = useGateway();
  const [signals, setSignals] = useState<Signal[]>([]);
  const [loading, setLoading] = useState(false);
  const [filteredSignals, setFilteredSignals] = useState<Signal[]>([]);

  useEffect(() => {
    if (!orgId || !user?.id) return;

    setLoading(true);
    getSignals(orgId, user.id)
      .then((data) => {
        setSignals(data || []);
        setLoading(false);
      })
      .catch((err) => {
        console.error("[v0] Signal detection failed:", err);
        setLoading(false);
      });
  }, [orgId, user?.id, getSignals]);

  const filterSignals = useCallback(
    (filters: Partial<Signal>) => {
      const filtered = signals.filter((signal) => {
        if (filters.type && signal.type !== filters.type) return false;
        if (filters.severity && signal.severity !== filters.severity) return false;
        return true;
      });
      setFilteredSignals(filtered);
      return filtered;
    },
    [signals]
  );

  const getSignalsByType = useCallback(
    (type: SignalType) => {
      return signals.filter((s) => s.type === type);
    },
    [signals]
  );

  const getHighSeveritySignals = useCallback(() => {
    return signals.filter((s) => ["critical", "high"].includes(s.severity));
  }, [signals]);

  return {
    signals,
    loading,
    filteredSignals,
    filterSignals,
    getSignalsByType,
    getHighSeveritySignals,
  };
}

// ============================================================================
// 5. useMemoryIntegration - Conversational memory persistence
// ============================================================================

export interface ConversationMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: Date;
  metadata?: Record<string, any>;
}

export function useMemoryIntegration() {
  const { orgId, user } = usePlatform();
  const { getEntityData } = useGateway();
  const [messages, setMessages] = useState<ConversationMessage[]>([]);
  const [loading, setLoading] = useState(false);

  const loadConversationMemory = useCallback(async () => {
    if (!orgId || !user?.id) return;

    setLoading(true);
    try {
      const memories = await getEntityData("conversation_memory", orgId);
      setMessages(memories || []);
    } catch (err) {
      console.error("[v0] Failed to load conversation memory:", err);
    } finally {
      setLoading(false);
    }
  }, [orgId, user?.id, getEntityData]);

  const addMessage = useCallback((message: Omit<ConversationMessage, "id" | "timestamp">) => {
    const newMessage: ConversationMessage = {
      ...message,
      id: Date.now().toString(),
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, newMessage]);
    return newMessage;
  }, []);

  useEffect(() => {
    loadConversationMemory();
  }, [loadConversationMemory]);

  return { messages, loading, addMessage, reload: loadConversationMemory };
}

// ============================================================================
// 6. useGovernanceIntegration - Governance and approval workflows
// ============================================================================

export interface ApprovalWorkflow {
  id: string;
  type: string;
  status: "pending" | "approved" | "rejected" | "cancelled";
  requester: string;
  approvers: string[];
  createdAt: Date;
  expiresAt?: Date;
}

export function useGovernanceIntegration() {
  const { orgId } = usePlatform();
  const { getEntityData } = useGateway();
  const [workflows, setWorkflows] = useState<ApprovalWorkflow[]>([]);
  const [loading, setLoading] = useState(false);

  const loadWorkflows = useCallback(async () => {
    if (!orgId) return;

    setLoading(true);
    try {
      const data = await getEntityData("approval_workflows", orgId);
      setWorkflows(data || []);
    } catch (err) {
      console.error("[v0] Failed to load governance workflows:", err);
    } finally {
      setLoading(false);
    }
  }, [orgId, getEntityData]);

  const getPendingApprovals = useCallback(() => {
    return workflows.filter((w) => w.status === "pending");
  }, [workflows]);

  useEffect(() => {
    loadWorkflows();
  }, [loadWorkflows]);

  return { workflows, loading, pendingApprovals: getPendingApprovals(), reload: loadWorkflows };
}

// ============================================================================
// 7. useConnectedAppsSync - External app data synchronization
// ============================================================================

export interface ConnectedApp {
  id: string;
  name: string;
  status: "connected" | "disconnected" | "syncing" | "error";
  lastSync?: Date;
  nextSync?: Date;
}

export function useConnectedAppsSync() {
  const { orgId } = usePlatform();
  const { getConnectedApps } = useGateway();
  const [apps, setApps] = useState<ConnectedApp[]>([]);
  const [syncing, setSyncing] = useState(false);

  const loadApps = useCallback(async () => {
    if (!orgId) return;

    try {
      const data = await getConnectedApps(orgId);
      setApps(data || []);
    } catch (err) {
      console.error("[v0] Failed to load connected apps:", err);
    }
  }, [orgId, getConnectedApps]);

  const triggerSync = useCallback(
    async (appId?: string) => {
      setSyncing(true);
      try {
        // Sync specific app or all apps
        if (appId) {
          setApps((prev) =>
            prev.map((app) => (app.id === appId ? { ...app, status: "syncing" as const } : app))
          );
        } else {
          setApps((prev) => prev.map((app) => ({ ...app, status: "syncing" as const })));
        }
        // In production, call backend sync endpoint
        await new Promise((resolve) => setTimeout(resolve, 1000));
        await loadApps();
      } catch (err) {
        console.error("[v0] Sync failed:", err);
      } finally {
        setSyncing(false);
      }
    },
    [loadApps]
  );

  useEffect(() => {
    loadApps();
  }, [loadApps]);

  return { apps, syncing, triggerSync };
}

export default {
  useDomainNavigation,
  useBackendSync,
  useSpineData,
  useSignalDetection,
  useMemoryIntegration,
  useGovernanceIntegration,
  useConnectedAppsSync,
};
