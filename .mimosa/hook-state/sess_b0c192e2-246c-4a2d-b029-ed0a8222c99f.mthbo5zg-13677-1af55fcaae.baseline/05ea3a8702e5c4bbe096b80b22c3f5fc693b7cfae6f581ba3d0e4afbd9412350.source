"use client";

import React, { createContext, useContext, type ReactNode } from "react";
import { DEPT_MAP, type DepartmentId } from "@/components/iw/config/department-schema";
import { INDUSTRY_MAP, type IndustryId } from "@/components/iw/config/workbench-catalog";

export interface RoleProjection {
  department: DepartmentId;
  industry: IndustryId;
  companySize: string;
  useCase: "personal" | "work" | "business";
  goals: string[];
  connectorIds: string[];
}

interface RoleContextType {
  projection: RoleProjection | null;
  setProjection: (projection: RoleProjection) => void;
  clearProjection: () => void;
}

const RoleContext = createContext<RoleContextType | undefined>(undefined);

function isRoleProjection(value: unknown): value is RoleProjection {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<RoleProjection>;
  return (
    typeof candidate.department === "string" &&
    candidate.department in DEPT_MAP &&
    typeof candidate.industry === "string" &&
    candidate.industry in INDUSTRY_MAP &&
    typeof candidate.companySize === "string" &&
    (candidate.useCase === "personal" ||
      candidate.useCase === "work" ||
      candidate.useCase === "business") &&
    Array.isArray(candidate.goals) &&
    Array.isArray(candidate.connectorIds)
  );
}

function readStoredProjection() {
  if (typeof window === "undefined") return null;
  const stored = localStorage.getItem("role-projection");
  if (!stored) return null;

  try {
    const parsed: unknown = JSON.parse(stored);
    if (isRoleProjection(parsed)) return parsed;
    window.console.warn("Discarding invalid saved role projection payload.");
    localStorage.removeItem("role-projection");
  } catch (error) {
    window.console.warn("Failed to parse saved role projection payload.", error);
    localStorage.removeItem("role-projection");
  }

  return null;
}

export function RoleProvider({ children }: { children: ReactNode }) {
  const [projection, setProjection] = React.useState<RoleProjection | null>(() =>
    readStoredProjection()
  );

  const handleSetProjection = (nextProjection: RoleProjection) => {
    setProjection(nextProjection);
    if (typeof window !== "undefined") {
      localStorage.setItem("role-projection", JSON.stringify(nextProjection));
    }
  };

  const handleClearProjection = () => {
    setProjection(null);
    if (typeof window !== "undefined") {
      localStorage.removeItem("role-projection");
    }
  };

  return (
    <RoleContext.Provider
      value={{
        projection,
        setProjection: handleSetProjection,
        clearProjection: handleClearProjection,
      }}
    >
      {children}
    </RoleContext.Provider>
  );
}

export function useRoleProjection() {
  const context = useContext(RoleContext);
  if (!context) {
    throw new Error("useRoleProjection must be used within RoleProvider");
  }
  return context;
}
