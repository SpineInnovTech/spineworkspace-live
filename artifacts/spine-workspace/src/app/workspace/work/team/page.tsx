import type { Metadata } from "next";
import { MyWorkWorkbench } from "@/components/workbenches/my-work-workbench";

export const metadata: Metadata = {
  title: "My Team – Work | SpineWorkspace",
  description: "Team-scoped work, assignments, priorities, and outcomes.",
};

export default function TeamWorkPage() {
  return (
    <MyWorkWorkbench
      destination={{
        label: "My Team",
        href: "/workspace/work/team",
        entity: "team_work",
        projection: "table",
        capability: "work:read",
        description: "Team-scoped work, assignments, priorities, and outcomes across the shared Spine",
        syncModes: ["webhook", "connector"],
        sourceSystems: ["spine-work"],
      }}
    />
  );
}
