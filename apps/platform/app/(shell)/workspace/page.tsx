import { Clock, Users } from "lucide-react";
import { PageHeader, Panel, StatusPill } from "@spineworkspace/design-system";
import { BlockEditor } from "@/components/workspace/block-editor";

export const metadata = {
  title: "Workspace — SpineWorkspace Platform",
};

export default function WorkspacePage() {
  return (
    <div className="flex flex-col gap-6 pb-8">
      <PageHeader
        breadcrumb="Workspace / Ops"
        title="Q3 Rollout"
        description="A governed canvas linked to workspace context and connected tools."
        actions={<StatusPill tone="success">Twin syncing</StatusPill>}
      />
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-4 px-4 lg:px-6">
        <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5"><Users className="size-3.5" aria-hidden />3 collaborators</span>
          <span className="flex items-center gap-1.5"><Clock className="size-3.5" aria-hidden />Edited 6 minutes ago</span>
        </div>
        <Panel title="Canvas" description="Insert, reorder, edit, or remove blocks.">
          <BlockEditor />
        </Panel>
        <p className="text-xs leading-5 text-muted-foreground">
          Hover a block to insert, reorder, or delete. Changes remain linked to connected tools through the workspace projection.
        </p>
      </div>
    </div>
  );
}
