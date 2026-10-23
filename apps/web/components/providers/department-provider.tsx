"use client";
import { parseWorkRoutePathname } from "@/lib/work-route-path";

import { createContext, useContext, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import {
  resolveDomainRoute,
  canonicalProductPath,
  type ResolvedProjectionProfile,
  type ResolvedWorkView,
} from "@spineworkspace/workbench-config";
import {
  ProjectionDomainDeniedError,
  projectionProfileClient,
  type ProjectionProfileClient,
} from "@/lib/projection-profile-client";
import { hasRuntimeDomainView } from "@/components/l1/domain-view-runtime-index";

import {
  getRoutedDepartmentProfileSnapshot,
  subscribeRoutedDepartmentProfile,
} from "@/lib/department-profile-bridge";
import {
  isServerComposedWorkPath,
  routedProfileMatchesPath,
} from "@/lib/routed-profile-path";

interface DepartmentSummary {
  slug: string;
  name: string;
  color: string;
}

export interface WorkViewDefinition extends ResolvedWorkView {
  href: string;
  icon: string;
}

/**
 * Why there is (or is not) a resolved projection profile. A host whose domain
 * the principal is not granted (Gateway 403 DOMAIN_NOT_PERMITTED) is a final
 * answer, not a pending one — the shell must say so instead of "resolving".
 */
export type ProjectionProfileState = "loading" | "ready" | "denied" | "unavailable";

interface DepartmentContextValue {
  department: DepartmentSummary | null;
  slug: string | null;
  workViews: WorkViewDefinition[];
  profile: ResolvedProjectionProfile | null;
  isDepartmentResolved: boolean;
  /** Optional for test doubles; absent means "loading". */
  profileState?: ProjectionProfileState;
}

const DepartmentContext = createContext<DepartmentContextValue>({
  department: null,
  slug: null,
  workViews: [],
  profile: null,
  isDepartmentResolved: false,
  profileState: "loading",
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
  const [profileState, setProfileState] = useState<ProjectionProfileState>("loading");
  const routedProfile = useSyncExternalStore(
    subscribeRoutedDepartmentProfile,
    getRoutedDepartmentProfileSnapshot,
    () => null
  );
  const activeProfile = routedProfile ?? profile;

  useEffect(() => {
    let current = true;

    if (
      routedProfile &&
      isServerComposedWorkPath(pathname) &&
      routedProfileMatchesPath(routedProfile, pathname)
    ) {
      setProfileState("ready");
      return () => {
        current = false;
      };
    }

    setProfile(null);
    setProfileState("loading");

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
      const projId =
        (window as any).__WORKBENCH_PROJECTION__?.workspace?.department ??
        (window as any).__WORKBENCH_PROJECTION__?.workspace?.projectionId ??
        departmentSlug ??
        "account-success";
      const effectiveWork =
        work.length > 0
          ? work
          : [
              {
                id: "dashboard",
                label: "Dashboard",
                path: "dashboard",
                kind: "dashboard" as const,
                entity: "work",
                description: `${projId} Dashboard`,
              },
            ];
      setProfileState("ready");
      setProfile({
        status: "configured",
        projectionId: projId as any,
        dimensions: {} as any,
        navigation: { common, work: effectiveWork, ecosystem: [], platform: [] },
        selectedView: effectiveWork[0] ?? null,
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
    const routeDomain = pathname.match(/^\/work\/domains\/([^/]+)/)?.[1];
    const projectionId = (routeDomain ? resolveDomainRoute(routeDomain)?.projectionId : null) ?? departmentSlug ?? "personal";
    const requestedView = parseWorkRoutePathname(pathname) ?? "";
    const initialView = (departmentSlug || routeDomain) && /^(?:\/workspace)?\/work\//.test(pathname) && Boolean(requestedView)
      ? requestedView
      : "";
    void profileClient
      .getProfile(initialView, projectionId)
      .then(async (initial) => {
        if (!current) return;
        if (initial.status !== "configured" || !initial.selectedView) {
          setProfileState("unavailable");
          return;
        }
        setProfile(initial);
        setProfileState("ready");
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
      .catch((error: unknown) => {
        if (!current) return;
        setProfile(null);
        setProfileState(error instanceof ProjectionDomainDeniedError ? "denied" : "unavailable");
      });
    return () => {
      current = false;
    };
  }, [departmentSlug, pathname, profileClient, routedProfile]);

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
        // A routed (server-composed) profile always wins over client state.
        profileState: routedProfile ? "ready" : profileState === "ready" ? "unavailable" : profileState,
      };
    }
    const name = projectionName(activeProfile.projectionId);
    return {
      department: { slug: activeProfile.projectionId, name, color: "#64748b" },
      slug: activeProfile.projectionId,
      workViews: activeProfile.navigation.work
        .filter(
          (view) =>
            hasRuntimeDomainView(activeProfile.projectionId ?? "", view.id) ||
            hasRuntimeDomainView(activeProfile.projectionId ?? "", view.path)
        )
        .map((view) => ({
          ...view,
          href: canonicalProductPath(`/workspace/work/${activeProfile.projectionId}/${view.path}`) ?? "/work",
          icon: "Grid",
        })),
      profile: activeProfile,
      isDepartmentResolved: true,
      profileState: "ready",
    };
  }, [activeProfile, profileState, routedProfile]);

  return <DepartmentContext.Provider value={value}>{children}</DepartmentContext.Provider>;
}

export function useDepartment() {
  return useContext(DepartmentContext);
}
