"use client";

import React, { createContext, useContext, useState, ReactNode } from "react";

type TwinContextState = {
  activeEntity: { id: string; type: string; title: string; data?: any } | null;
  setActiveEntity: (entity: { id: string; type: string; title: string; data?: any } | null) => void;
  proposedActions: any[];
  setProposedActions: (actions: any[]) => void;
};

const TwinContext = createContext<TwinContextState | undefined>(undefined);

export function TwinProvider({ children }: { children: ReactNode }) {
  const [activeEntity, setActiveEntity] = useState<TwinContextState["activeEntity"]>(null);
  const [proposedActions, setProposedActions] = useState<any[]>([]);

  return (
    <TwinContext.Provider
      value={{ activeEntity, setActiveEntity, proposedActions, setProposedActions }}
    >
      {children}
    </TwinContext.Provider>
  );
}

export function useTwinContext() {
  const context = useContext(TwinContext);
  if (!context) throw new Error("useTwinContext must be used within a TwinProvider");
  return context;
}
