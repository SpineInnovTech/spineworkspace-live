"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import type { ResolvedProjectionProfile, ResolvedWorkView } from "@integratewise/workbench-config";
import {
  projectionProfileClient,
  type ProjectionProfileClient,
} from "@/lib/projection-profile-client";

interface DepartmentSummary {
  slug: string;
  name: string;
  color: string;
}

export interface WorkViewDefinition extends ResolvedWorkView {
  href: string;
  icon: string;
}

interface DepartmentContextValue {
  department: DepartmentSummary | null;
  slug: string | null;
  workViews: WorkViewDefinition[];
  profile: ResolvedProjectionProfile | null;
  isDepartmentResolved: boolean;
}

const DepartmentContext = createContext<DepartmentContextValue>({
  department: null,
  slug: null,
  workViews: [],
  profile: null,
  isDepartmentResolved: false,
});

interface DepartmentProviderProps {
  children: ReactNode;
  departmentSlug?: string | null;
  profileClient?: ProjectionProfileClient;
}

function projectionName(projectionId: string): string {
  return projectionId
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function DepartmentProvider({
  children,
  departmentSlug,
  profileClient = projectionProfileClient,
}: DepartmentProviderProps) {
  const pathname = usePathname();
  const [profile, setProfile] = useState<ResolvedProjectionProfile | null>(null);

  useEffect(() => {
    let current = true;
    setProfile(null);
    if (!departmentSlug)
      return () => {
        current = false;
      };

    const requestedView = pathname.replace(/^\/+|\/+$/g, "");
    void profileClient
      .getProfile("")
      .then(async (initial) => {
        if (!current || initial.status !== "configured" || !initial.selectedView) return;
        const isCommon = initial.navigation.common.some((item) => item.href === pathname);
        if (isCommon || initial.selectedView.path === requestedView) {
          setProfile(initial);
          return;
        }
        if (!initial.navigation.work.some((view) => view.path === requestedView)) return;
        const selected = await profileClient.getProfile(requestedView);
        if (
          current &&
          selected.status === "configured" &&
          selected.selectedView?.path === requestedView
        ) {
          setProfile(selected);
        }
      })
      .catch(() => {
        if (current) setProfile(null);
      });
    return () => {
      current = false;
    };
  }, [departmentSlug, pathname, profileClient]);

  const value = useMemo<DepartmentContextValue>(() => {
    if (
      !profile ||
      profile.status !== "configured" ||
      !profile.projectionId ||
      !profile.selectedView
    ) {
      return {
        department: null,
        slug: null,
        workViews: [],
        profile: null,
        isDepartmentResolved: false,
      };
    }
    const name = projectionName(profile.projectionId);
    return {
      department: { slug: profile.projectionId, name, color: "#64748b" },
      slug: profile.projectionId,
      workViews: profile.navigation.work.map((view) => ({
        ...view,
        href: `/${view.path}`,
        icon: "Grid",
      })),
      profile,
      isDepartmentResolved: true,
    };
  }, [profile]);

  return <DepartmentContext.Provider value={value}>{children}</DepartmentContext.Provider>;
}

export function useDepartment() {
  return useContext(DepartmentContext);
}
