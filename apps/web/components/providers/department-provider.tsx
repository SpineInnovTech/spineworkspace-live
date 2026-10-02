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

interface WorkViewDefinition extends ResolvedWorkView {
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

    if (!departmentSlug) {
      // No projection hint available (preview/dev mode or common workspace):
      // provide a default profile with the canonical sidebar structure.
      if (current) {
        const common: any[] = [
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
          {
            id: "recent-work",
            label: "Recent Work",
            href: "/workspace/recent-work",
            group: "my-work",
          },
          { id: "favorites", label: "Favorites", href: "/workspace/favorites", group: "my-work" },
          {
            id: "activity-feed",
            label: "Activity",
            href: "/workspace/communications/activity",
            group: "communications",
          },
          {
            id: "email",
            label: "Email",
            href: "/workspace/communications/email",
            group: "communications",
          },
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
          {
            id: "chat",
            label: "Chat",
            href: "/workspace/communications/chat",
            group: "communications",
          },
          {
            id: "calls",
            label: "Calls",
            href: "/workspace/communications/calls",
            group: "communications",
          },
          {
            id: "documents-shared",
            label: "Shared Documents",
            href: "/workspace/communications/documents",
            group: "communications",
          },
          { id: "notes", label: "Notes", href: "/workspace/personal/notes", group: "personal" },
          {
            id: "knowledge-base",
            label: "Knowledge",
            href: "/workspace/personal/knowledge",
            group: "personal",
          },
          {
            id: "brainstorming",
            label: "Brainstorming",
            href: "/workspace/personal/brainstorming",
            group: "personal",
          },
          {
            id: "activity",
            label: "Activity",
            href: "/workspace/personal/activity",
            group: "personal",
          },
        ];
        const platform: any[] = [
          {
            id: "connected-ecosystem",
            label: "Connected Ecosystem",
            href: "/platform/connectors",
            group: "platform",
          },
          {
            id: "integration-manager",
            label: "Integration Manager",
            href: "/platform/connectors",
            group: "platform",
          },
          {
            id: "connector-marketplace",
            label: "Connector Marketplace",
            href: "/platform/marketplace",
            group: "platform",
          },
          {
            id: "capability-manager",
            label: "Capability Manager",
            href: "/platform/capabilities",
            group: "platform",
          },
          { id: "mcp-pool", label: "MCP Pool", href: "/platform/mcp", group: "platform" },
          {
            id: "governance",
            label: "Governance",
            href: "/platform/governance",
            group: "platform",
          },
        ];
        const workItems = [
          {
            id: "founder-workbench",
            label: "Founder / Executive",
            path: "founder/dashboard",
            kind: "dashboard" as const,
            entity: "account",
            description: "Executive overview",
          },
        ];
        setProfile({
          status: "configured",
          projectionId: "founder" as any,
          dimensions: {} as any,
          navigation: { common, work: workItems, ecosystem: [], platform },
          selectedView: workItems[0],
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
      return () => {
        current = false;
      };
    }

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
        // with the canonical sidebar structure so the sidebar renders.
        if (current) {
          const common: any[] = [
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
            {
              id: "recent-work",
              label: "Recent Work",
              href: "/workspace/recent-work",
              group: "my-work",
            },
            { id: "favorites", label: "Favorites", href: "/workspace/favorites", group: "my-work" },
            {
              id: "activity-feed",
              label: "Activity",
              href: "/workspace/communications/activity",
              group: "communications",
            },
            {
              id: "email",
              label: "Email",
              href: "/workspace/communications/email",
              group: "communications",
            },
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
            {
              id: "chat",
              label: "Chat",
              href: "/workspace/communications/chat",
              group: "communications",
            },
            {
              id: "calls",
              label: "Calls",
              href: "/workspace/communications/calls",
              group: "communications",
            },
            {
              id: "documents-shared",
              label: "Shared Documents",
              href: "/workspace/communications/documents",
              group: "communications",
            },
            { id: "notes", label: "Notes", href: "/workspace/personal/notes", group: "personal" },
            {
              id: "knowledge-base",
              label: "Knowledge",
              href: "/workspace/personal/knowledge",
              group: "personal",
            },
            {
              id: "brainstorming",
              label: "Brainstorming",
              href: "/workspace/personal/brainstorming",
              group: "personal",
            },
            {
              id: "activity",
              label: "Activity",
              href: "/workspace/personal/activity",
              group: "personal",
            },
          ];
          const platform: any[] = [
            {
              id: "connected-ecosystem",
              label: "Connected Ecosystem",
              href: "/platform/connectors",
              group: "platform",
            },
            {
              id: "integration-manager",
              label: "Integration Manager",
              href: "/platform/connectors",
              group: "platform",
            },
            {
              id: "connector-marketplace",
              label: "Connector Marketplace",
              href: "/platform/marketplace",
              group: "platform",
            },
            {
              id: "capability-manager",
              label: "Capability Manager",
              href: "/platform/capabilities",
              group: "platform",
            },
            { id: "mcp-pool", label: "MCP Pool", href: "/platform/mcp", group: "platform" },
            {
              id: "governance",
              label: "Governance",
              href: "/platform/governance",
              group: "platform",
            },
          ];
          const workItems = [
            {
              id: "founder-workbench",
              label: "Founder / Executive",
              path: "founder/dashboard",
              kind: "dashboard" as const,
              entity: "account",
              description: "Executive overview",
            },
          ];
          setProfile({
            status: "configured",
            projectionId: "founder" as any,
            dimensions: {} as any,
            navigation: { common, work: workItems, ecosystem: [], platform },
            selectedView: workItems[0],
            fieldVisibility: [],
            contextLimits: {} as any,
            capabilities: [],
            skills: [],
            agents: [],
            workflows: [],
            pipelines: [],
            interactionPolicy: {
              placement: "contextual",
              twinState: "silent",
              controls: [],
            } as any,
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
