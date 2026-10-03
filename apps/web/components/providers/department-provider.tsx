"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import {
  PLATFORM_NAV_ITEMS,
  type ResolvedProjectionProfile,
  type ResolvedWorkView,
} from "@spineworkspace/workbench-config";
import {
  projectionProfileClient,
  type ProjectionProfileClient,
} from "@/lib/projection-profile-client";
import {
  getRoutedDepartmentProfileSnapshot,
  subscribeRoutedDepartmentProfile,
} from "@/lib/department-profile-bridge";
import { parseWorkRoutePathname } from "@/lib/work-route-path";

/** Dev/QA fallback Platform nav — same grammar as IA sidebar SSOT */
const FALLBACK_PLATFORM_NAV = PLATFORM_NAV_ITEMS.map((item) => ({
  id: item.id,
  label: item.label,
  href: item.href,
  group: "platform" as const,
  owner: "apps/platform" as const,
  requiredPermission: "platform:read" as const,
  external: false,
}));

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

/** Preview / localhost sidebar when no subdomain projection hint is present. */
function buildLocalPreviewProfile(): ResolvedProjectionProfile {
  const common: ResolvedProjectionProfile["navigation"]["common"] = [
    { id: "home", label: "Home", href: "/workspace/home", group: "home" },
    { id: "my-work", label: "My Work", href: "/workspace/my-work", group: "my-work" },
    { id: "inbox", label: "Inbox", href: "/workspace/inbox", group: "my-work" },
    { id: "tasks", label: "Tasks", href: "/workspace/tasks", group: "my-work" },
    { id: "queue", label: "My Queue", href: "/workspace/queue", group: "my-work" },
    { id: "approvals", label: "Approvals", href: "/workspace/approvals", group: "my-work" },
    {
      id: "notifications",
      label: "Notifications",
      href: "/workspace/notifications",
      group: "my-work",
    },
    { id: "recent-work", label: "Recent Work", href: "/workspace/recent-work", group: "my-work" },
    { id: "favorites", label: "Favorites", href: "/workspace/favorites", group: "my-work" },
    {
      id: "activity-feed",
      label: "Activity Feed",
      href: "/workspace/communications/activity",
      group: "communications",
    },
    { id: "email", label: "Email", href: "/workspace/communications/email", group: "communications" },
    {
      id: "calendar",
      label: "Calendar",
      href: "/workspace/communications/calendar",
      group: "communications",
    },
    {
      id: "meetings",
      label: "Meetings",
      href: "/workspace/communications/meetings",
      group: "communications",
    },
    { id: "chat", label: "Chat", href: "/workspace/communications/chat", group: "communications" },
    { id: "calls", label: "Calls", href: "/workspace/communications/calls", group: "communications" },
    {
      id: "documents-shared",
      label: "Documents Shared",
      href: "/workspace/communications/documents",
      group: "communications",
    },
    { id: "notes", label: "Notes", href: "/workspace/personal/notes", group: "personal" },
    {
      id: "knowledge-base",
      label: "Knowledge Base",
      href: "/workspace/personal/knowledge",
      group: "personal",
    },
    {
      id: "brainstorming",
      label: "Brainstorming Sessions",
      href: "/workspace/personal/brainstorming",
      group: "personal",
    },
    { id: "activity", label: "Activity", href: "/workspace/personal/activity", group: "personal" },
  ];
  const workItems: ResolvedWorkView[] = [
    {
      id: "founder-workbench",
      label: "Founder / Executive",
      path: "founder/dashboard",
      kind: "dashboard",
      entity: "account",
      description: "Executive overview",
    },
  ];
  return {
    status: "configured",
    projectionId: "founder",
    dimensions: {
      tenantId: "tenant-preview",
      workspaceId: "workspace-preview",
      principalId: "principal-preview",
      hostname: "localhost",
      roleIds: ["founder"],
      departmentIds: ["founder"],
      industryId: "saas",
      activeEntityId: null,
      activeWorkId: null,
      policySnapshotId: "policy-preview",
    },
    navigation: { common, work: workItems, ecosystem: [], platform: FALLBACK_PLATFORM_NAV },
    selectedView: workItems[0],
    fieldVisibility: [],
    contextLimits: {
      maxEntities: 10,
      maxRelationships: 10,
      relationshipDepth: 1,
      maxFields: 20,
      maxContextBytes: 131072,
    },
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
  };
}

export function DepartmentProvider({
  children,
  departmentSlug,
  profileClient = projectionProfileClient,
}: DepartmentProviderProps) {
  const pathname = usePathname();
  const [profile, setProfile] = useState<ResolvedProjectionProfile | null>(() =>
    departmentSlug ? null : buildLocalPreviewProfile()
  );
  const routedProfile = useSyncExternalStore(
    subscribeRoutedDepartmentProfile,
    getRoutedDepartmentProfileSnapshot,
    () => null
  );
  const activeProfile = routedProfile ?? profile;

  useEffect(() => {
    let current = true;
    if (departmentSlug) {
      setProfile(null);
    }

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

    const workViewPath = parseWorkRoutePathname(pathname);

    if (!departmentSlug) {
      if (workViewPath) {
        void profileClient
          .getProfile(workViewPath)
          .then((selected) => {
            if (
              current &&
              selected.status === "configured" &&
              selected.selectedView?.path === workViewPath
            ) {
              setProfile(selected);
            }
          })
          .catch(() => {
            if (current) setProfile(buildLocalPreviewProfile());
          });
      } else if (current) {
        setProfile(buildLocalPreviewProfile());
      }
      return () => {
        current = false;
      };
    }


    void (async () => {
      if (workViewPath) {
        const selected = await profileClient.getProfile(workViewPath);
        if (
          current &&
          selected.status === "configured" &&
          selected.selectedView?.path === workViewPath
        ) {
          setProfile(selected);
        }
        return;
      }

      const initial = await profileClient.getProfile("");
      if (!current || initial.status !== "configured" || !initial.selectedView) return;
      const isCommon = initial.navigation.common.some((item) => item.href === pathname);
      if (isCommon) {
        setProfile(initial);
      }
    })()
      .catch(() => {
        if (current) setProfile(buildLocalPreviewProfile());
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
      workViews: activeProfile.navigation.work.map((view) => ({
        ...view,
        href: activeProfile.projectionId
          ? `/workspace/work/${activeProfile.projectionId}/${view.path}`
          : `/workspace/work/${view.path}`,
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
