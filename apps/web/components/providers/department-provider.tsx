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

    // Visual-QA mode: the injected WorkbenchProjection carries navigation;
    // synthesize the profile from it so the shell renders its stable
    // structure rather than a degraded "Workbench unavailable" state.
    if (typeof window !== "undefined" && (window as any).__WORKBENCH_QA_MODE__) {
      const nav =
        ((window as any).__WORKBENCH_PROJECTION__?.navigation as
          | Array<{ id: string; label: string; route: string; kind: string }>
          | undefined) ?? [];
      const common = nav
        .filter((i) => i.kind === "stable")
        .map((i) => ({
          id: i.id,
          label: i.label,
          href: i.route,
          requiredPermission: "read",
          group: i.id as any,
        }));
      const work = nav
        .filter((i) => i.kind === "work")
        .map((i) => ({
          id: i.id,
          label: i.label,
          path: i.route.replace(/^\/(workspace\/work\/)?/, ""),
          kind: "dashboard" as const,
          entity: "account",
          description: i.label,
        }));
      setProfile({
        status: "configured",
        projectionId: "account-success" as any,
        dimensions: {} as any,
        navigation: { common, work, ecosystem: [], platform: [] },
        selectedView: work[0] ?? null,
        fieldVisibility: [],
        contextLimits: {} as any,
        capabilities: [],
        skills: [],
        agents: [],
        workflows: [],
        pipelines: [],
        interactionPolicy: {
          placement: "contextual",
          globalSticky: false,
          twinState: "silent",
          controls: [],
        },
      });
      return () => {
        current = false;
      };
    }

    if (!departmentSlug)
      return () => {
        current = false;
      };

    const requestedView = pathname.replace(/^\/+|\/+$/g, "").replace(/^workspace\/work\//, "");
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
        // Gateway unavailable (preview/dev mode): provide a default profile
        // using the generated navigation so the sidebar renders correctly.
        if (current) {
          const { COMMON_NAVIGATION, PLATFORM_NAVIGATION, WORK_NAVIGATION_BY_ROLE } = require("@integratewise/workbench-config/generated/navigation");
          const common = (COMMON_NAVIGATION || []).map((item: any) => ({
            id: item.id,
            label: item.label,
            href: item.href,
            requiredPermission: item.requiredPermission,
            group: item.group,
          }));
          const platform = (PLATFORM_NAVIGATION || []).map((item: any) => ({
            id: item.id,
            label: item.label,
            href: item.href,
            group: item.group,
          }));
          const workItems = (WORK_NAVIGATION_BY_ROLE?.executive || []).map((item: any) => ({
            id: item.id,
            label: item.label,
            path: item.href?.replace(/^\/workspace\/work\//, "") || item.id,
            kind: "dashboard" as const,
            entity: "account",
            description: item.description || item.label,
          }));
          setProfile({
            status: "configured",
            projectionId: "founder" as any,
            dimensions: {} as any,
            navigation: { common, work: workItems, ecosystem: [], platform },
            selectedView: workItems[0] || null,
            fieldVisibility: [],
            contextLimits: {} as any,
            capabilities: [],
            skills: [],
            agents: [],
            workflows: [],
            pipelines: [],
            interactionPolicy: { placement: "contextual", twinState: "silent", controls: [] } as any,
          });
        }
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
        href: `/workspace/work/${profile.projectionId}/${view.path}`,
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
