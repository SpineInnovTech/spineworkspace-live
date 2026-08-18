import type { Metadata } from "next";
import { AppShell } from "@/components/app-shell";
import { EntityProjectionView } from "@/components/projections/entity-projection-view";
import { projectionBySlug, PROJECTION_GROUPS } from "@/lib/projections";

export const metadata: Metadata = {
  title: "Workbench | IntegrateWise",
  description: "Live unified projection workbench over Spine operational data.",
};

interface WorkPageProps {
  searchParams: Promise<{ projection?: string }>;
}

export default async function WorkPage({ searchParams }: WorkPageProps) {
  const { projection: queryProjection } = await searchParams;
  const slug = queryProjection || "inbox";

  // Find matching destination or default to first available
  const destination = projectionBySlug(slug) ||
    PROJECTION_GROUPS[0]?.items[0] || {
      label: "Live Workspace",
      href: "/work",
      entity: "work_items",
      projection: "table" as const,
      capability: "work:read" as const,
      syncModes: ["pipeline" as const],
    };

  const { icon: _icon, children: _children, ...serializableDestination } = destination;

  return (
    <AppShell>
      <EntityProjectionView destination={serializableDestination} />
    </AppShell>
  );
}
