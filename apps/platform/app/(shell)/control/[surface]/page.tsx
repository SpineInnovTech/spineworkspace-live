import { notFound } from "next/navigation";
import { adminSurfaces, isAdminSurfaceId } from "@/lib/admin-data";
import { PlatformConsole } from "@/components/admin/platform-console";

interface ControlSurfacePageProps {
  params: Promise<{ surface: string }>;
}

export default async function ControlSurfacePage({ params }: ControlSurfacePageProps) {
  const { surface } = await params;

  if (!isAdminSurfaceId(surface)) {
    notFound();
  }

  return <PlatformConsole view={adminSurfaces[surface]} />;
}
