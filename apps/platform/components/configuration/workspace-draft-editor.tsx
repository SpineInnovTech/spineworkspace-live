"use client";

import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Banner, Button, Input, Label, Panel, Textarea } from "@spineworkspace/design-system";
import type { BoardScope } from "@/lib/board-scope";
import { BoardApiError, saveDraft, type ConfigVersion } from "@/lib/board-client";
import { compareWorkspaceDocuments, WorkspaceConfigDiff } from "./workspace-config-diff";

const EMPTY_DOCUMENT = { workspace: { name: "" } };
const SELECT_CLASS = "h-9 w-full rounded-md border border-input bg-background px-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

function asObject(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function parseDocument(text: string): Record<string, unknown> | null {
  try {
    return asObject(JSON.parse(text));
  } catch {
    return null;
  }
}

function ReferenceList({
  label,
  value,
  onChange,
}: {
  label: string;
  value: unknown;
  onChange: (value: string[]) => void;
}) {
  const [reference, setReference] = useState("");
  const entries = Array.isArray(value) && value.every((entry) => typeof entry === "string")
    ? value
    : [];
  const invalid = value !== undefined && value !== entries;
  const next = reference.trim();

  function addReference() {
    if (!next || entries.includes(next)) return;
    onChange([...entries, next]);
    setReference("");
  }

  return (
    <fieldset className="min-w-0 space-y-2 rounded-md border border-border p-3">
      <legend className="px-1 text-sm font-medium">{label}</legend>
      {invalid ? (
        <p className="text-sm text-muted-foreground">
          This field needs an array of reference IDs. Repair the value in the advanced document.
        </p>
      ) : (
        <>
          {entries.length ? (
            <ul className="space-y-1">
              {entries.map((entry, index) => (
                <li key={`${index}:${entry}`} className="flex items-center justify-between gap-2">
                  <code className="min-w-0 break-all text-xs">{JSON.stringify(entry)}</code>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    aria-label={`Remove reference ${entry}`}
                    onClick={() => onChange(entries.filter((_, position) => position !== index))}
                  >
                    Remove
                  </Button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-muted-foreground">
              {value === undefined ? "No override in this document." : "Empty list in this document."}
            </p>
          )}
          <div className="flex items-center gap-2">
            <Input
              value={reference}
              onChange={(event) => setReference(event.target.value)}
              onKeyDown={(event) => {
                if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
                event.preventDefault();
                addReference();
              }}
              aria-label={`New ${label.toLowerCase()} ID`}
              placeholder="Reference ID"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={!next || entries.includes(next)}
              onClick={addReference}
            >
              Add
            </Button>
          </div>
        </>
      )}
    </fieldset>
  );
}

export function WorkspaceDraftEditor({
  scope,
  versions,
  refreshVersions,
}: {
  scope: BoardScope;
  versions: ConfigVersion[];
  refreshVersions: () => Promise<{ versions: ConfigVersion[] } | undefined>;
}) {
  const router = useRouter();
  const [base, setBase] = useState<ConfigVersion>();
  const [documentText, setDocumentText] = useState(JSON.stringify(EMPTY_DOCUMENT, null, 2));
  const [advanced, setAdvanced] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string>();
  const inFlight = useRef(false);

  const document = parseDocument(documentText);
  const workspace = asObject(document?.workspace);
  const workspaceName = workspace?.name;
  const canEditName = document?.workspace === undefined || (workspace !== null && (
    workspaceName === undefined || typeof workspaceName === "string"
  ));
  const baseline = base?.payload ?? {};
  const changes = document ? compareWorkspaceDocuments(baseline, document) : [];
  const stale = base && !versions.some((version) => version.id === base.id
    && version.payloadHash === base.payloadHash && version.status === base.status);

  function loadBase(id: string) {
    const selected = versions.find((version) => version.id === id);
    setBase(selected);
    setDocumentText(JSON.stringify(selected?.payload ?? EMPTY_DOCUMENT, null, 2));
    setError(undefined);
  }

  function updateDocument(fields: Record<string, unknown>) {
    if (!document) return;
    setDocumentText(JSON.stringify({ ...document, ...fields }, null, 2));
  }

  async function onSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current || !document || stale) return;
    inFlight.current = true;
    setSaving(true);
    setError(undefined);
    try {
      const refreshed = await refreshVersions();
      if (!refreshed) {
        setError("The current workspace and permissions could not be verified. Refresh the workspace before saving.");
        return;
      }
      if (base && !refreshed.versions.some((version) => version.id === base.id
        && version.payloadHash === base.payloadHash && version.status === base.status)) {
        setError("The source version changed or could not be verified. Review the current history and select a source again.");
        return;
      }
      const version = await saveDraft(scope, document);
      router.push(`/configuration/versions/${version.id}`);
    } catch (caught) {
      setError(caught instanceof BoardApiError
        ? caught.message
        : "The draft could not be saved. Refresh the version list before trying again.");
    } finally {
      inFlight.current = false;
      setSaving(false);
    }
  }

  return (
    <Panel title="Create a workspace draft" description="Start with an empty document or copy an existing version. Saving records a new draft for validation.">
      <form onSubmit={(event) => void onSave(event)}>
        <fieldset className="space-y-4" disabled={saving}>
          <div className="space-y-1">
            <Label htmlFor="draft-source">Starting document</Label>
            <select
              id="draft-source"
              aria-describedby="draft-source-help"
              className={SELECT_CLASS}
              value={base?.id ?? ""}
              onChange={(event) => loadBase(event.target.value)}
            >
              <option value="">Empty workspace document</option>
              {base && !versions.some((version) => version.id === base.id) ? (
                <option value={base.id} disabled>v{base.version} · no longer in history</option>
              ) : null}
              {versions.map((version) => (
                <option key={version.id} value={version.id}>v{version.version} · {version.status}</option>
              ))}
            </select>
            <p id="draft-source-help" className="text-xs text-muted-foreground">
              Changing the source replaces unsaved edits. Inheritance and effective defaults require the compiler owner.
            </p>
            {stale && base ? (
              <Banner variant="warning" title="Source version changed">
                Review the current version history.{" "}
                <button type="button" className="font-medium underline" onClick={() => loadBase(base.id)}>
                  Reload starting document
                </button>
              </Banner>
            ) : null}
          </div>

          <div className="flex flex-wrap gap-2" role="group" aria-label="Draft editor mode">
            <Button type="button" size="sm" variant={advanced ? "outline" : "default"} aria-pressed={!advanced} onClick={() => setAdvanced(false)}>
              Guided fields
            </Button>
            <Button type="button" size="sm" variant={advanced ? "default" : "outline"} aria-pressed={advanced} onClick={() => setAdvanced(true)}>
              Advanced JSON
            </Button>
          </div>

          {advanced ? (
            <div className="space-y-1.5">
              <Label htmlFor="config-payload">Workspace configuration document</Label>
              <Textarea
                id="config-payload"
                value={documentText}
                onChange={(event) => setDocumentText(event.target.value)}
                rows={12}
                spellCheck={false}
                className="font-mono text-xs"
                aria-describedby="config-payload-help"
                aria-invalid={!document}
              />
              <p id="config-payload-help" className="text-xs text-muted-foreground">
                Use credential references only. The Board accepts a JSON object and validates it after saving.
              </p>
            </div>
          ) : document ? (
            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="workspace-draft-name">Workspace name</Label>
                {canEditName ? (
                  <Input
                    id="workspace-draft-name"
                    value={typeof workspaceName === "string" ? workspaceName : ""}
                    onChange={(event) => updateDocument({ workspace: { ...workspace, name: event.target.value } })}
                  />
                ) : (
                  <p className="text-sm text-muted-foreground">
                    The saved shape is invalid. Repair the workspace name in the advanced document.
                  </p>
                )}
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                <ReferenceList
                  key={`capabilities:${base?.id}`}
                  label="Capability references"
                  value={document.capabilities}
                  onChange={(capabilities) => updateDocument({ capabilities })}
                />
                <ReferenceList
                  key={`connections:${base?.id}`}
                  label="Connection references"
                  value={document.connections}
                  onChange={(connections) => updateDocument({ connections })}
                />
              </div>
              <p className="text-xs text-muted-foreground">
                IDs describe intended configuration. Available grants and routes are confirmed by their owners.
              </p>
            </div>
          ) : null}

          {!document ? (
            <Banner variant="warning" title="Draft document is invalid">
              Enter a valid JSON object in Advanced JSON to continue.
            </Banner>
          ) : (
            <WorkspaceConfigDiff title={base ? `Changes from v${base.version}` : "Changes from an empty document"} changes={changes} />
          )}

          {error ? <Banner variant="destructive" title="Draft not saved">{error}</Banner> : null}
          <Button type="submit" disabled={saving || !document || Boolean(stale)}>
            {saving ? "Saving draft…" : "Save draft"}
          </Button>
        </fieldset>
      </form>
    </Panel>
  );
}
