"use client";

import { useState, type FormEvent } from "react";
import useSWR from "swr";
import { Banner, Button, Label, Panel } from "@spineworkspace/design-system/primitives";
import { consoleRecordClass, consoleRecordTitleClass, ConsoleInput } from "./console-fields";
import type { KnowledgeSearchEvidence } from "@/lib/knowledge-evidence";
import { EvidenceStatus, evidenceRequest, RefreshEvidence } from "./evidence-client";

export function KnowledgePanel({
  scope,
  initialQuery = "",
}: {
  scope: string;
  initialQuery?: string;
}) {
  const [submitted, setSubmitted] = useState(initialQuery);
  const read = useSWR<KnowledgeSearchEvidence>(
    submitted ? ["knowledge-search", scope, submitted] : null,
    ([, key, value]: [string, string, string]) =>
      evidenceRequest(key, `knowledge-search?${new URLSearchParams({ q: value })}`),
    { shouldRetryOnError: false, keepPreviousData: false, revalidateOnFocus: true }
  );
  const data = read.error ? undefined : read.data;
  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = String(new FormData(event.currentTarget).get("q") ?? "").trim();
    if (!value || value.length > 1000) return;
    if (value === submitted) void read.mutate();
    else setSubmitted(value);
  }
  return (
    <div className="space-y-5">
      <Panel
        title="Search knowledge"
        description="Find documents and evidence available to your current workspace and account."
      >
        <form method="get" onSubmit={search} className="flex flex-wrap items-end gap-3">
          <div className="min-w-0 flex-1 space-y-1">
            <Label htmlFor="knowledge-query">Search text</Label>
            <ConsoleInput
              id="knowledge-query"
              name="q"
              className="mt-0"
              defaultValue={initialQuery}
              required
              maxLength={1000}
              placeholder="Find an account, topic, or document…"
            />
          </div>
          <Button type="submit" disabled={read.isLoading}>
            Search knowledge
          </Button>
        </form>
        {!submitted ? (
          <p className="mt-4 text-sm leading-6 text-muted-foreground">
            Enter a search to read authorized knowledge. No search has been run yet.
          </p>
        ) : null}
      </Panel>
      <Banner variant="info" title="Evidence for your work">
        Search results provide context. They do not change canonical business records, approve an
        action, or promote private material into shared memory.
      </Banner>
      <EvidenceStatus error={read.error} loading={read.isLoading} />
      {submitted ? (
        <div className="flex justify-end">
          <RefreshEvidence refresh={() => void read.mutate()} pending={read.isValidating} />
        </div>
      ) : null}
      {data ? (
        <Panel
          title="Search results"
          description={`${data.results.length} result${data.results.length === 1 ? "" : "s"} shown for “${data.query}”`}
        >
          {data.results.length === 0 ? (
            <p className="text-sm leading-6 text-muted-foreground">
              No authorized knowledge matched this search. Try another phrase or review your
              connected sources.
            </p>
          ) : (
            <ul className="space-y-4">
              {data.results.map((item) => (
                <li key={item.id} className={consoleRecordClass}>
                  <h3 className={`break-words ${consoleRecordTitleClass}`}>
                    {item.sourceName || "Source document"}
                  </h3>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">
                    {item.sourceType}
                    {item.governanceState ? ` · ${item.governanceState.replaceAll("_", " ")}` : ""}
                  </p>
                  <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-6">
                    {item.content}
                  </p>
                  {item.entityId ? (
                    <p className="mt-3 break-all text-sm leading-6 text-muted-foreground">
                      {item.entityType || "Entity"}: {item.entityId}
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </Panel>
      ) : null}
    </div>
  );
}
