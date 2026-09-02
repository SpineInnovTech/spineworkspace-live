/**
 * useHostEnvironment Hook - Host/Environment selection
 */

"use client";

import React from "react";
import { useAuthConnectors } from "../components/AuthConnectorsProvider";
import type { HostEnvironment } from "../types";

export function useHostEnvironment() {
  const { hostEnvironment, availableHosts, setHostEnvironment } = useAuthConnectors();

  const selectHost = React.useCallback(
    (hostId: string) => {
      // The provider's setHostEnvironment expects a HostEnvironment object
      const host = availableHosts.find((h) => h.id === hostId);
      if (host) {
        setHostEnvironment(host);
      }
    },
    [availableHosts, setHostEnvironment]
  );

  return {
    // State
    currentHost: hostEnvironment,
    availableHosts,

    // Actions
    selectHost,
    setHostEnvironment: (host: HostEnvironment) => setHostEnvironment(host),
  };
}
