"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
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

  // Do not show the previous section while the next effect starts its request.
  const current = data.sectionId === (section?.id ?? null) ? data : null;
  const title = section?.title ?? "Unknown surface";
  const description = section?.description ?? "This path is not a control-plane section.";

  return (
    <div className="space-y-6 p-8">
      <header className="space-y-1">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Platform
        </p>
        <h1 className="text-2xl font-semibold text-foreground text-balance">{title}</h1>
        <p className="max-w-2xl text-sm leading-6 text-muted-foreground">{description}</p>
      </header>

      <p className="text-sm text-muted-foreground" role="status">
        {current?.notice ?? "Loading this view."}
      </p>

      {current && current.rows.length > 0 ? (
        <ul className="grid gap-3">
          {current.rows.map((row) => (
            <li key={row.id} className="rounded-lg border border-border bg-card p-4">
              <p className="font-medium text-card-foreground">{row.title}</p>
              <p className="text-sm text-muted-foreground">{row.detail}</p>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
