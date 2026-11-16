"use client";

import { useId, useState } from "react";
import { Button } from "@spineworkspace/design-system/primitives";
import { ConsoleSelect, consoleRecordClass, consoleRecordTitleClass } from "@/components/console/console-fields";
import type {
  TwinContextRecordOption,
  TwinContextRecordRef,
  TwinContextViewOption,
} from "@/lib/twin/context-record";

interface PickerResponse {
  domains?: string[];
  views?: TwinContextViewOption[];
  records?: TwinContextRecordOption[];
  error?: string;
}

export function TwinContextPicker({ value, onChange, disabled }: {
  value: TwinContextRecordRef | null;
  onChange: (value: TwinContextRecordRef | null) => void;
  disabled: boolean;
}) {
  const fieldId = useId();
  const [domains, setDomains] = useState<string[] | null>(null);
  const [views, setViews] = useState<TwinContextViewOption[]>([]);
  const [records, setRecords] = useState<TwinContextRecordOption[]>([]);
  const [projection, setProjection] = useState("");
  const [view, setView] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function load(nextProjection: string, nextView: string) {
    setPending(true);
    setError(null);
    try {
      const query = new URLSearchParams({
        ...(nextProjection ? { projection: nextProjection } : {}),
        ...(nextView ? { view: nextView } : {}),
      });
      const response = await fetch(`/api/v1/twin/context-records?${query}`, { cache: "no-store" });
      const data = await response.json().catch(() => null) as PickerResponse | null;
      if (!response.ok || !data) throw new Error(data?.error ?? "Business records could not be loaded.");
      if (nextView && Array.isArray(data.records)) setRecords(data.records);
      else if (nextProjection && !nextView && Array.isArray(data.views)) setViews(data.views);
      else if (!nextProjection && Array.isArray(data.domains)) setDomains(data.domains);
      else throw new Error("The business record service returned an invalid response.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Business records could not be loaded.");
    } finally {
      setPending(false);
    }
  }

  function selectProjection(nextProjection: string) {
    onChange(null);
    setProjection(nextProjection);
    setView("");
    setViews([]);
    setRecords([]);
    setError(null);
    if (nextProjection) void load(nextProjection, "");
  }

  function selectView(nextView: string) {
    onChange(null);
    setView(nextView);
    setRecords([]);
    setError(null);
    if (nextView) void load(projection, nextView);
  }

  return (
    <details className={consoleRecordClass} onToggle={(event) => {
      if (event.currentTarget.open && domains === null && !pending && !error && !disabled) void load("", "");
    }}>
      <summary className={`cursor-pointer ${consoleRecordTitleClass}`}>Choose business context</summary>
      <div className="mt-3 space-y-2">
        <p className="text-sm leading-6 text-muted-foreground">
          Choose a domain and view to see up to 20 records you own in this workspace.
        </p>
        <fieldset disabled={disabled || pending} className="grid gap-2 sm:grid-cols-3">
          <div className="grid min-w-0 gap-1 text-sm">
            <label htmlFor={`${fieldId}-domain`}>Domain</label>
            <ConsoleSelect id={`${fieldId}-domain`} className="mt-0" value={projection} onChange={(event) => selectProjection(event.target.value)}>
              <option value="">Select a domain</option>
              {domains?.map((domain) => <option key={domain} value={domain}>{domain.replaceAll("-", " ")}</option>)}
            </ConsoleSelect>
          </div>
          <div className="grid min-w-0 gap-1 text-sm">
            <label htmlFor={`${fieldId}-view`}>View</label>
            <ConsoleSelect id={`${fieldId}-view`} className="mt-0" value={view} disabled={views.length === 0}
              onChange={(event) => selectView(event.target.value)}>
              <option value="">Select a view</option>
              {views.map((option) => <option key={option.path} value={option.path}>{option.label}</option>)}
            </ConsoleSelect>
          </div>
          <div className="grid min-w-0 gap-1 text-sm">
            <label htmlFor={`${fieldId}-record`}>Business record</label>
            <ConsoleSelect id={`${fieldId}-record`} className="mt-0" value={value?.id ?? ""} disabled={records.length === 0}
              onChange={(event) => {
                const record = records.find((entry) => entry.id === event.target.value);
                onChange(record ? { projection, view, id: record.id, type: record.type } : null);
              }}>
              <option value="">Select a record</option>
              {records.map((record) => <option key={record.id} value={record.id}>{record.label}</option>)}
            </ConsoleSelect>
          </div>
        </fieldset>
        {pending ? <p role="status" className="text-sm leading-6 text-muted-foreground">Loading business context…</p> : null}
        {error ? (
          <div className="flex flex-wrap items-center gap-2">
            <p role="alert" className="text-sm leading-6 text-destructive">{error}</p>
            <Button type="button" size="sm" variant="outline" disabled={pending || disabled}
              onClick={() => void load(projection, view)}>Retry</Button>
          </div>
        ) : null}
        {!pending && !error && domains?.length === 0 ? (
          <p className="text-sm leading-6 text-muted-foreground">No domains are available in this session.</p>
        ) : null}
        {!pending && !error && projection && views.length === 0 ? (
          <p className="text-sm leading-6 text-muted-foreground">No compatible views are available in this domain.</p>
        ) : null}
        {!pending && !error && view && records.length === 0 ? (
          <p className="text-sm leading-6 text-muted-foreground">No owned records are available in this view.</p>
        ) : null}
      </div>
    </details>
  );
}
