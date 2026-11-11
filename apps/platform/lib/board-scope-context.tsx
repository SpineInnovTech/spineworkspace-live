"use client";

import { createContext, useContext, type ReactNode } from "react";
import { boardScopeKey, type BoardScope } from "./board-scope";

const BoardScopeContext = createContext<string | null>(null);

/** Presentation/cache scope supplied by the verified server shell, never authority. */
export function BoardScopeProvider({ scope, children }: { scope: BoardScope; children: ReactNode }) {
  return <BoardScopeContext.Provider value={boardScopeKey(scope)}>{children}</BoardScopeContext.Provider>;
}

export function useBoardScope(): string | null {
  return useContext(BoardScopeContext);
}
