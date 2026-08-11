"use client";

import { createContext, useContext } from "react";

const TwinContext = createContext<(() => void) | null>(null);

export function TwinProvider({
  onOpen,
  children,
}: {
  onOpen: () => void;
  children: React.ReactNode;
}) {
  return <TwinContext.Provider value={onOpen}>{children}</TwinContext.Provider>;
}

export function useTwinOpen() {
  return useContext(TwinContext);
}
