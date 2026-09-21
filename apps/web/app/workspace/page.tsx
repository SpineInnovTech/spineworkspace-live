import type { Metadata } from "next";
import { HomeIAView } from "@/components/views/home-ia-view";

export const metadata: Metadata = {
  title: "Home | Workspace",
  description: "Your common workbench for governed projected work.",
};

export default function WorkspacePage() {
  return <HomeIAView />;
}
