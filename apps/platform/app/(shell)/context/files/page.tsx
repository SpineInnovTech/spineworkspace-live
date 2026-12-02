import { Banner } from "@spineworkspace/design-system/primitives";
import { ConsolePage } from "@/components/console/module-page";
import { SessionRecovery } from "@/components/shell/session-recovery";
import { getViewer } from "@/lib/server/viewer";

export const dynamic = "force-dynamic";

const FILE_SECTIONS = [
  "All Files",
  "Media & Recordings",
  "Collections & Spaces",
  "Synced Sources",
  "Retrieval Test Playground",
] as const;

/**
 * Binary files stay empty until Cloudflare R2 (FILES) is enabled for the project.
 * This page does not invent documents, checksums, or transcripts.
 */
export default async function FilesPage() {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;

  return (
    <ConsolePage
      route="/context/files"
      title="Files, Documents & Media"
      description="Binary files, recordings, and transcripts. Storage is not configured."
      binding="unsupported"
    >
      <Banner variant="warning" title="Not configured">
        File storage is not configured for this console. No files, media, checksums, or transcripts are listed.
      </Banner>
      <ul className="mt-4 grid gap-2 sm:grid-cols-2">
        {FILE_SECTIONS.map((section) => (
          <li key={section} className="rounded-md border border-border bg-card px-3 py-2 text-sm text-muted-foreground">
            <span className="font-medium text-foreground">{section}</span>
            <span className="mt-1 block">Empty. Storage is not configured.</span>
          </li>
        ))}
      </ul>
    </ConsolePage>
  );
}
