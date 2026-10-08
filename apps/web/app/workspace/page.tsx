import type { Metadata } from "next";
import { HomeIASurface } from "@/components/views/home-ia-surface";

export const metadata: Metadata = {
  title: "Home | Workspace",
  description: "Your common workbench for governed projected work.",
};

export default function WorkspacePage() {
  return <HomeIASurface />;
}
