import type { Metadata } from "next";
import { BlueprintWorkbench } from "@/components/workbench/blueprint";

export const metadata: Metadata = {
  title: "My Twin – AI Counterpart | SpineWorkspace",
  description: "Dedicated AI counterpart: context, conversations, plans, agents, and artifacts.",
};

export default function TwinPage() {
  return <BlueprintWorkbench initialMode="twin" />;
}
