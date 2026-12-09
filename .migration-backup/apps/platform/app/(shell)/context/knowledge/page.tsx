import { ConsolePage } from "@/components/console/module-page";
import { KnowledgePanel } from "@/components/console/knowledge-panel";
import { SessionRecovery } from "@/components/shell/session-recovery";
import { boardScopeKey } from "@/lib/board-scope";
import { getViewer } from "@/lib/server/viewer";

function knowledgeQuery(value: string | string[] | undefined): string {
  const raw = Array.isArray(value) ? value[0] : value;
  const trimmed = (raw ?? "").trim();
  if (!trimmed || trimmed.length > 1000) return "";
  return trimmed;
}

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;
  const scope = boardScopeKey(viewer);
  const query = knowledgeQuery((await searchParams).q);
  return (
    <ConsolePage
      route="/context/knowledge"
      description="Search authorized documents and evidence through the shared Platform."
      binding="bound"
    >
      <KnowledgePanel key={`${scope}:${query}`} scope={scope} initialQuery={query} />
    </ConsolePage>
  );
}
