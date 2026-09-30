"use client";

import type { ReactNode } from "react";
import { useCallback } from "react";

export type ActiveContext = Record<string, unknown>;

export function ActiveContextProvider({ children }: { children: ReactNode }) {
  return children;
}

export function useActiveContext() {
  const publishContext = useCallback((context: ActiveContext) => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("spineworkspace:active-context", { detail: context }));
    }
  }, []);

  return { publishContext };
}
