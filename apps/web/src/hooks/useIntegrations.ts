"use client";

import { useCallback, useMemo } from "react";
import { useAppDispatch, useAppSelector } from "../hooks";
import { selectIntegrationsState, fetchConnections, fetchCapabilities, setFilter, resetFilter } from "./integrationsSlice";

export function useIntegrations() {
  const dispatch = useAppDispatch();
  const { connections, capabilities, loading, error, filter } = useAppSelector(selectIntegrationsState);

  const fetchConnectionsData = useCallback(async () => {
    await dispatch(fetchConnections()).unwrap();
  }, [dispatch]);

  const fetchCapabilitiesData = useCallback(async () => {
    await dispatch(fetchCapabilities()).unwrap();
  }, [dispatch]);

  const setStatusFilter = useCallback(
    (status: string) => {
      dispatch(setFilter({ ...filter, status }));
    },
    [dispatch, filter]
  );

  const setCategoryFilter = useCallback(
    (category: string) => {
      dispatch(setFilter({ ...filter, category }));
    },
    [dispatch, filter]
  );

  const clearFilters = useCallback(() => {
    dispatch(resetFilter());
  }, [dispatch]);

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
        if (!acc[conn.status]) {
          acc[conn.status] = [];
        }
        if (!acc[conn.category]) {
          acc[conn.category] = [];
        }
        acc[conn.status].push(conn);
        acc[conn.category].push(conn);
        return acc;
      },
      {} as Record<string, any[]>
    );
  }, [connections]);

  const filteredConnections = useMemo(() => {
    return connections.filter((conn) => {
      if (filter.status && conn.status !== filter.status) return false;
      if (filter.category && conn.category !== filter.category) return false;
      return true;
    });
  }, [connections, filter]);

  const totalHealthScore = useMemo(() => {
    if (connections.length === 0) return 0;
    const total = connections.reduce((sum, conn) => sum + conn.health, 0);
    return Math.round(total / connections.length);
  }, [connections]);

  const totalAvailableCapabilities = useMemo(
    () => capabilities.filter((cap) => cap.status === "available").length,
    [capabilities]
  );

  const categorizedCapabilities = useMemo(() => {
    return capabilities.reduce(
      (acc, cap) => {
        if (!acc[cap.category]) {
          acc[cap.category] = [];
        }
        acc[cap.category].push(cap);
        return acc;
      },
      {} as Record<string, any[]>
    );
  }, [capabilities]);

  const filteredCapabilities = useMemo(() => {
    return capabilities.filter((cap) => {
      if (filter.category && cap.category !== filter.category) return false;
      return true;
    });
  }, [capabilities, filter]);

  return {
    connections,
    capabilities,
    loading,
    error,
    filter,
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