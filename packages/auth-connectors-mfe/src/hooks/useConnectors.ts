/**
 * useConnectors Hook - Connector state and actions
 */

"use client";

import { useAuthConnectors } from "../components/AuthConnectorsProvider";
import type { ConnectorUI, ConnectorInstallation } from "../types";

export function useConnectors() {
  const {
    availableConnectors,
    installedConnectors,
    installations,
    loading,
    error,
    fetchAvailableConnectors,
    fetchInstalledConnectors,
    searchConnectors,
    installConnector,
    uninstallConnector,
    reconfigureConnector,
    selectedCategory,
    searchQuery,
  } = useAuthConnectors();

  return {
    // State
    availableConnectors,
    installedConnectors,
    installations,
    loading,
    error,
    selectedCategory,
    searchQuery,

    // Actions
    fetchAvailableConnectors,
    fetchInstalledConnectors,
    searchConnectors,
    installConnector,
    uninstallConnector,
    reconfigureConnector,

    // Computed
    isConnectorInstalled: (id: string) => installedConnectors.some((c) => c.id === id),
    getInstallation: (id: string) => installations[id],
    getConnector: (id: string) => availableConnectors.find((c) => c.id === id),
  };
}
