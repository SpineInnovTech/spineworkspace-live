import type { Metadata } from "next";
import { SpineSelfOrganizingLanding } from "@/components/spine-self-organizing-landing";

export const metadata: Metadata = {
  title: "Spine Workspace — The Self-Organizing Workspace | IntegrateWise",
  description:
    "Spine Workspace assembles the exact context, intelligence, and governed actions you need based on your role, your work, and what is happening right now.",
  openGraph: {
    title: "Spine Workspace — The Self-Organizing Workspace",
    description:
      "One adaptive workspace where every signal is connected, every priority is clear, and your AI works from live governed context.",
  },
};

export default function Home() {
  return <SpineSelfOrganizingLanding />;
}
