import type { Metadata } from "next";
import { HomeIASurface } from "@/components/views/home-ia-surface";

export const metadata: Metadata = {
  title: "Home | SpineWorkspace",
  description: "Business context projected from Spine Fabric.",
};

export default async function WorkspacePage({
  searchParams,
}: {
  searchParams?: Promise<{ mode?: string }>;
} = {}) {
  await searchParams;
  return <HomeIASurface />;
}
