"use client";

import { useEffect, useState } from "react";
import { EmptyState, Panel } from "@spineworkspace/design-system/primitives";

import { loadPlatformSection, type PlatformSectionData } from "@/lib/platform-section-data";
import type { PlatformSectionCopy } from "@/lib/platform-sections";

type LoadedSection = PlatformSectionData & { sectionId: string };

export function SectionRecords({ section }: { section: PlatformSectionCopy }) {
  const [data, setData] = useState<LoadedSection | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    void loadPlatformSection(section, controller.signal, (next) => {
      setData({ ...next, sectionId: section.id });
    });
    return () => controller.abort();
  }, [section]);

  const current = data && data.sectionId === section.id ? data : null;

  if (!current || current.state === "loading") {
    return (
      <p className="text-sm text-muted-foreground" role="status">
        Loading this view.
      </p>
    );
  }

  if (current.rows.length > 0) {
    return (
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
    );
  }

  return (
    <EmptyState
      title={current.state === "unbound" ? "Not connected yet" : "No records available"}
      description={current.notice}
    />
  );
}
