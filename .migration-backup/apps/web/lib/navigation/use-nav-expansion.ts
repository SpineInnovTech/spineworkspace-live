"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * Sidebar expansion is a UI preference only. It never grants or hides
 * access — the authorized navigation tree decides what exists.
 */
const STORAGE_KEY = "spine.nav.expanded.v1";
const listeners = new Set<() => void>();

function readRaw(): string {
  try {
    return window.localStorage.getItem(STORAGE_KEY) ?? "{}";
  } catch {
    return "{}";
  }
}

function parse(raw: string): Record<string, boolean> {
  try {
    const value = JSON.parse(raw);
    return value && typeof value === "object" && !Array.isArray(value) ? value : {};
  } catch {
    return {};
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

export function useNavExpansion(id: string, fallback: boolean): [boolean, (next: boolean) => void] {
  const raw = useSyncExternalStore(subscribe, readRaw, () => "{}");
  const stored = parse(raw)[id];
  const expanded = typeof stored === "boolean" ? stored : fallback;

  const setExpanded = useCallback(
    (next: boolean) => {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...parse(readRaw()), [id]: next }));
      } catch {
        // Storage can be unavailable (private mode); expansion simply won't persist.
      }
      listeners.forEach((listener) => listener());
    },
    [id],
  );

  return [expanded, setExpanded];
}
