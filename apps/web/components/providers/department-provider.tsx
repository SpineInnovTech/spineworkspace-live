"use client";

import { createContext, useContext, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import {
  type ResolvedProjectionProfile,
  type ResolvedWorkView,
} from "@spineworkspace/workbench-config";
import {
  projectionProfileClient,
  type ProjectionProfileClient,
} from "@/lib/projection-profile-client";
import { getRuntimeDomainView } from "@/components/l1/domain-view-runtime-registry";

import {
  getRoutedDepartmentProfileSnapshot,
  subscribeRoutedDepartmentProfile,
} from "@/lib/department-profile-bridge";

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
  const routedProfile = useSyncExternalStore(
    subscribeRoutedDepartmentProfile,
    getRoutedDepartmentProfileSnapshot,
    () => null
  );
  const activeProfile = routedProfile ?? profile;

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

    // A department host asks for that projection. The app host has no
    // department, so a general user starts on the Personal domain views.
    const projectionId = departmentSlug ?? "personal";
    const requestedView = pathname.replace(/^\/+|\/+$/g, "").replace(/^workspace\/work\//, "");
    const initialView = departmentSlug && pathname.startsWith("/workspace/work/") && !requestedView.includes("/")
      ? requestedView
      : "";
    void profileClient
      .getProfile(initialView, projectionId)
      .then(async (initial) => {
        if (!current || initial.status !== "configured" || !initial.selectedView) return;
        setProfile(initial);
        const isCommon = initial.navigation.common.some((item) => item.href === pathname);
        if (isCommon || initial.selectedView.path === requestedView) return;
        if (!initial.navigation.work.some((view) => view.path === requestedView)) return;
        const selected = await profileClient.getProfile(requestedView, projectionId);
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
      !activeProfile ||
      activeProfile.status !== "configured" ||
      !activeProfile.projectionId ||
      !activeProfile.selectedView
    ) {
      return {
        department: null,
        slug: null,
        workViews: [],
        profile: null,
        isDepartmentResolved: false,
      };
    }
    const name = projectionName(activeProfile.projectionId);
    return {
      department: { slug: activeProfile.projectionId, name, color: "#64748b" },
      slug: activeProfile.projectionId,
      workViews: activeProfile.navigation.work
        .filter(
          (view) =>
            Boolean(getRuntimeDomainView(activeProfile.projectionId ?? "", view.id)) ||
            Boolean(getRuntimeDomainView(activeProfile.projectionId ?? "", view.path))
        )
        .map((view) => ({
          ...view,
          href: `/workspace/work/${activeProfile.projectionId}/${view.path}`,
          icon: "Grid",
        })),
      profile: activeProfile,
      isDepartmentResolved: true,
    };
  }, [activeProfile]);

  return <DepartmentContext.Provider value={value}>{children}</DepartmentContext.Provider>;
}

export function useDepartment() {
  return useContext(DepartmentContext);
}
