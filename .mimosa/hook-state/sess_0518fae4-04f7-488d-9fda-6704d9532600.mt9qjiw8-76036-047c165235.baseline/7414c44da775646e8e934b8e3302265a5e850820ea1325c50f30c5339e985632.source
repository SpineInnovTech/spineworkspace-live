import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { AppShell } from "@/components/app-shell";
import { EntityProjectionView } from "@/components/projections/entity-projection-view";
import { projectionBySlug } from "@/lib/projections";

interface ProjectionPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ProjectionPageProps): Promise<Metadata> {
  const { slug } = await params;
  const destination = projectionBySlug(slug);
  return {
    title: destination ? `${destination.label} | IntegrateWise` : "Projection | IntegrateWise",
    description: destination?.description ?? "Entity projection workspace",
  };
}

export default async function ProjectionPage({ params }: ProjectionPageProps) {
  const { slug } = await params;
  const destination = projectionBySlug(slug);

  if (!destination) notFound();

  // Strip the non-serializable `icon` field before crossing the server→client boundary.
  // The icon is a LucideIcon function which cannot be passed as a RSC prop.
  // The client component derives any icon it needs from the slug directly.
  const { icon: _icon, children: _children, ...serializableDestination } = destination;

  return (
    <AppShell>
      <EntityProjectionView destination={serializableDestination} />
    </AppShell>
  );
}
