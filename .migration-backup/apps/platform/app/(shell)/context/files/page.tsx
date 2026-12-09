import { Banner, Panel } from "@spineworkspace/design-system/primitives";
import { ConsolePage } from "@/components/console/module-page";
import { KnowledgePanel } from "@/components/console/knowledge-panel";
import { SessionRecovery } from "@/components/shell/session-recovery";
import { boardScopeKey } from "@/lib/board-scope";
import { getViewer } from "@/lib/server/viewer";

export const metadata = { title: "Files, Documents & Media | SpineWorkspace Platform" };

export default async function FilesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;
  const raw = (await searchParams).q;
  const query = typeof raw === "string" && raw.trim().length <= 1_000 ? raw.trim() : "";
  const scope = boardScopeKey(viewer);

  return (
    <ConsolePage route="/context/files" title="Files, Documents & Media">
      <div className="grid min-w-0 gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <KnowledgePanel key={JSON.stringify([scope, query])} scope={scope} initialQuery={query} />
        <Panel title="File inventory" description="Separate from indexed knowledge search.">
          <Banner variant="info" title="File inventory unavailable">
            Search shows authorized knowledge excerpts, not stored file objects. Browsing stored
            files, previewing media, uploading and downloading require verified object access and
            are not available here.
          </Banner>
        </Panel>
      </div>
    </ConsolePage>
  );
}
