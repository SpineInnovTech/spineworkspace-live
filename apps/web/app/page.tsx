import type { Metadata } from "next";
import { SpineSelfOrganizingLanding } from "@/components/spine-self-organizing-landing";

export const metadata: Metadata = {
  title: "SpineWorkspace — The Self-Organizing Workspace | SpineWorkspace",
  description:
    "SpineWorkspace assembles the exact context, data, and governed actions you need based on your role, your domain, and what is happening right now. Not a dashboard. A compiled projection of work.",
  openGraph: {
    title: "SpineWorkspace — The Self-Organizing Workspace",
    description:
      "One spine. Every operation. Governed. SpineWorkspace assembles the exact context, data, and governed actions you need based on your role, your domain, and what is happening right now.",
  },
};

export default function Home() {
  return <SpineSelfOrganizingLanding />;
}
