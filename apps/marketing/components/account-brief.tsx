import { WorkspaceHomepage } from "@/components/workspace-homepage";

/** @deprecated Use WorkspaceHomepage — kept for import stability. */
export function AccountBrief({ fontClassName }: { fontClassName: string }) {
  return <WorkspaceHomepage fontClassName={fontClassName} />;
}
