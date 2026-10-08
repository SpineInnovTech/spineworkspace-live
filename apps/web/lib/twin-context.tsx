"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { InteractionControl } from "@spineworkspace/workbench-config";

export type TwinState = "silent" | "material_signal";
export type TwinPlacement = "contextual" | "globalSticky";

export interface TwinContextValue {
  /** Whether the Twin panel is visible in the shell. */
  active: boolean;
  /** Whether the panel is minimized (still occupies space but collapsed). */
  minimized: boolean;
  /** The Twin state from the projection profile's interactionPolicy. */
  twinState: TwinState;
  /** Where the Twin surfaces — contextual = right panel, globalSticky = always visible. */
  placement: TwinPlacement;
  /** Controls from the interaction policy (OODA actions available at the shell level). */
  controls: readonly InteractionControl[];
  /** Surface identifier the Twin is currently anchored to (e.g. "home", "inbox", a view path). */
  surface: string | null;
  /** Open the Twin — delegates to the AI Workbench handoff. */
  onOpen: (() => void) | null;
  /** Toggle the panel visibility. */
  onToggle: () => void;
  /** Minimize or restore the panel. */
  onToggleMinimize: () => void;
  /** Set the current surface anchor. */
  setSurface: (surface: string | null) => void;
}

const defaultTwinContext: TwinContextValue = {
  active: false,
  minimized: false,
  twinState: "silent",
  placement: "contextual",
  controls: [],
  surface: null,
  onOpen: null,
  onToggle: () => {},
  onToggleMinimize: () => {},
  setSurface: () => {},
};

const TwinContext = createContext<TwinContextValue>(defaultTwinContext);

export interface TwinProviderProps {
  children: ReactNode;
  twinState?: TwinState;
  placement?: TwinPlacement;
  controls?: readonly InteractionControl[];
  onOpen?: () => void;
}

export function TwinProvider({
  children,
  twinState = "silent",
  placement = "contextual",
  controls = [],
  onOpen,
}: TwinProviderProps) {
  const [active, setActive] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [surface, setSurface] = useState<string | null>(null);

  const onToggle = useCallback(() => setActive((prev) => !prev), []);
  const onToggleMinimize = useCallback(() => setMinimized((prev) => !prev), []);

  const value = useMemo<TwinContextValue>(
    () => ({
      active,
      minimized,
      twinState,
      placement,
      controls,
      surface,
      onOpen: onOpen ?? null,
      onToggle,
      onToggleMinimize,
      setSurface,
    }),
    [active, minimized, twinState, placement, controls, surface, onOpen, onToggle, onToggleMinimize]
  );

  return <TwinContext.Provider value={value}>{children}</TwinContext.Provider>;
}

export function useTwin() {
  return useContext(TwinContext);
}

/** Legacy alias — some consumers only need the open callback. */
export function useTwinOpen() {
  const ctx = useContext(TwinContext);
  return ctx.onOpen;
}
