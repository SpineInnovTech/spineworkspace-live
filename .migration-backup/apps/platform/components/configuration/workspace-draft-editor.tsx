"use client";

import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { configurationPayloadSchema } from "@spineworkspace/contracts";
import { Banner, Button, Input, Label, Panel, Textarea } from "@spineworkspace/design-system/primitives";
import { ConsoleSelect } from "@/components/console/console-fields";
import type { BoardScope } from "@/lib/board-scope";
import { trackEvent } from "@/lib/analytics";
import { BoardApiError, saveDraft, type ConfigVersion } from "@/lib/board-client";
import { compareWorkspaceDocuments, WorkspaceConfigDiff } from "./workspace-config-diff";

const EMPTY_DOCUMENT = { workspace: { name: "" } };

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
  const supported = configurationPayloadSchema.safeParse(document).success;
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
    if (inFlight.current || !document || !supported || stale) return;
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
      trackEvent("workspace_draft_saved", {
        based_on_existing: Boolean(base),
        change_count: changes.length,
        surface: "platform_console",
      });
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
            <ConsoleSelect
              id="draft-source"
              aria-describedby="draft-source-help"
              className="mt-0"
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
            </ConsoleSelect>
            <p id="draft-source-help" className="text-sm leading-6 text-muted-foreground">
              Changing the source replaces unsaved edits. Inheritance and effective defaults require the compiler owner.
            </p>
            {stale && base ? (
              <Banner variant="warning" title="Source version changed">
                Review the current version history.{" "}
                <Button type="button" variant="link" className="h-auto px-0" onClick={() => loadBase(base.id)}>
                  Reload starting document
                </Button>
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
              <p id="config-payload-help" className="text-sm leading-6 text-muted-foreground">
                Only workspace.name (1–200 characters) is supported. Keep credentials and other settings in their dedicated controls.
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
                    maxLength={200}
                    onChange={(event) => updateDocument({ workspace: { ...workspace, name: event.target.value } })}
                  />
                ) : (
                  <p className="text-sm leading-6 text-muted-foreground">
                    The saved shape is invalid. Repair the workspace name in the advanced document.
                  </p>
                )}
              </div>
              <p className="text-sm leading-6 text-muted-foreground">
                This workflow changes the workspace name. <Button asChild variant="link" className="h-auto px-0"><Link href="/integrate">Connect tools</Link></Button>,{" "}
                <Button asChild variant="link" className="h-auto px-0"><Link href="/govern/policies">manage policies</Link></Button> and{" "}
                <Button asChild variant="link" className="h-auto px-0"><Link href="/integrate/activate">activate the runtime</Link></Button> in their dedicated controls.
              </p>
            </div>
          ) : null}

          {!supported ? (
            <Banner variant="warning" title="Draft document is invalid">
              Enter a workspace name of 1–200 characters. Advanced JSON must contain only workspace.name.
            </Banner>
          ) : (
            <WorkspaceConfigDiff title={base ? `Changes from v${base.version}` : "Changes from an empty document"} changes={changes} />
          )}

          {error ? <Banner variant="destructive" title="Draft not saved">{error}</Banner> : null}
          <Button type="submit" disabled={saving || !supported || Boolean(stale)}>
            {saving ? "Saving draft…" : "Save draft"}
          </Button>
        </fieldset>
      </form>
    </Panel>
  );
}
