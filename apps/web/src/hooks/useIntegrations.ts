"use client";

import { useCallback, useMemo, useState } from "react";

export function useIntegrations() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [connections, setConnections] = useState<
    { provider: string; status: string; category?: string; health?: number | null }[]
  >([]);
  const [capabilities, setCapabilities] = useState<
    { provider: string; status: string; category?: string }[]
  >([]);

  const fetchConnectionsData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/integrations/connections");
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      const data = await response.json();
      setConnections(data.connections ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch connections");
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchCapabilitiesData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/integrations/capabilities");
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      const data = await response.json();
      setCapabilities(data.capabilities ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch capabilities");
    } finally {
      setLoading(false);
    }
  }, []);

  const setStatusFilter = useCallback((_status: string) => {}, []);
  const setCategoryFilter = useCallback((_category: string) => {}, []);
  const clearFilters = useCallback(() => {}, []);

  const connectedConnections = useMemo(
    () => connections.filter((conn) => conn.status === "connected"),
    [connections]
  );

  const needsAuthConnections = useMemo(
    () => connections.filter((conn) => conn.status === "needs_auth"),
    [connections]
  );

  const unavailableConnections = useMemo(
    () => connections.filter((conn) => conn.status === "unavailable"),
    [connections]
  );

  const categorizedConnections = useMemo(() => {
    return connections.reduce(
      (acc, conn) => {
        if (!acc[conn.status]) acc[conn.status] = [];
        if (!acc[conn.category || ""]) acc[conn.category || ""] = [];
        acc[conn.status].push(conn);
        acc[conn.category || ""].push(conn);
        return acc;
      },
      {} as Record<string, typeof connections>
    );
  }, [connections]);

  const filteredConnections = useMemo(() => connections, [connections]);

  const totalHealthScore = useMemo(() => {
    if (connections.length === 0) return 0;
    const total = connections.reduce((sum, conn) => sum + (conn.health ?? 0), 0);
    return Math.round(total / connections.length);
  }, [connections]);

  const totalAvailableCapabilities = useMemo(
    () => capabilities.filter((cap) => cap.status === "available").length,
    [capabilities]
  );

  const categorizedCapabilities = useMemo(() => {
    return capabilities.reduce(
      (acc, cap) => {
        if (!acc[cap.category || ""]) acc[cap.category || ""] = [];
        acc[cap.category || ""].push(cap);
        return acc;
      },
      {} as Record<string, typeof capabilities>
    );
  }, [capabilities]);

  const filteredCapabilities = useMemo(() => capabilities, [capabilities]);

  return {
    connections,
    capabilities,
    loading,
    error,
    filter: {},
    connectedConnections,
    needsAuthConnections,
    unavailableConnections,
    categorizedConnections,
    filteredConnections,
    totalHealthScore,
    totalAvailableCapabilities,
    categorizedCapabilities,
    filteredCapabilities,
    fetchConnections: fetchConnectionsData,
    fetchCapabilities: fetchCapabilitiesData,
    setStatusFilter,
    setCategoryFilter,
    clearFilters,
  };
}
