"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { EmptyState, PageHeader, Panel } from "@spineworkspace/design-system";
import { resolvePlatformSection } from "@/lib/platform-sections";
import { loadPlatformSection, type PlatformSectionData } from "@/lib/platform-section-data";

export default function PlatformSectionPage() {
  const params = useParams<{ section?: string | string[] }>();
  const raw = params?.section;
  const slug = Array.isArray(raw) ? raw[0] : raw;
  const section = resolvePlatformSection(slug);
  const [data, setData] = useState<PlatformSectionData & { sectionId: string | null }>({
    sectionId: null,
    state: "loading",
    rows: [],
    notice: "Loading this view.",
  });

  useEffect(() => {
    const controller = new AbortController();
    void loadPlatformSection(section, controller.signal, (next) => {
      setData({ ...next, sectionId: section?.id ?? null });
    });
    return () => controller.abort();
  }, [section]);

  const current = data.sectionId === (section?.id ?? null) ? data : null;
  const title = section?.title ?? "Unknown surface";
  const description = section?.description ?? "This path is not a control-plane section.";

  return (
    <div className="flex flex-col gap-6 pb-8">
      <PageHeader breadcrumb="Platform" title={title} description={description} />
      <div className="px-4 lg:px-6">
        {!current ? (
          <p className="text-sm text-muted-foreground" role="status">
            Loading this view.
          </p>
        ) : current.rows.length > 0 ? (
          <Panel title="Available records" description={current.notice}>
            <ul className="grid gap-3">
              {current.rows.map((row) => (
                <li key={row.id} className="rounded-md border border-border bg-background p-4">
                  <p className="font-medium text-card-foreground">{row.title}</p>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">{row.detail}</p>
                </li>
              ))}
            </ul>
          </Panel>
        ) : (
          <EmptyState title="No records available" description={current.notice} />
        )}
      </div>
    </div>
  );
}
