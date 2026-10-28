"use client";

import { createContext, useContext } from "react";

// The persistent shell owns Teleport state and shortcuts. Projection controls
// only request that the same dialog opens; they never mount another instance.
export const OpenTeleportContext = createContext<(() => void) | undefined>(undefined);

export function useOpenTeleport() {
  return useContext(OpenTeleportContext);
}
