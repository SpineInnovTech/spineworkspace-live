"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, FilePlus2, RefreshCw } from "lucide-react";
import {
  Banner,
  Button,
  CoreTable,
  CoreTableBody,
  CoreTableCell,
  CoreTableHead,
  CoreTableHeader,
  CoreTableRow,
  EmptyState,
  Label,
  PageHeader,
  Panel,
  StatusPill,
  Textarea,
} from "@spineworkspace/design-system";

import {
  BoardApiError,
  saveDraft,
  useBoardActor,
  useConfigurationVersions,
  type ConfigVersion,
} from "@/lib/board-client";
import { AsOfStamp, SurfaceSkeleton, formatStamp } from "./board-states";

const DRAFT_TEMPLATE = `{
  "workspace": { "name": "" },
  "capabilities": [],
  "connections": [],
  "context": { "sources": [] }
}`;

const STATUS_TONE: Record<ConfigVersion["status"], "success" | "warning" | "danger" | "info" | "neutral"> = {
  draft: "neutral",
  validated: "info",
  active: "success",
  observed: "success",
  superseded: "neutral",
  rejected: "danger",
};

export function ConfigurationBoard() {
  const router = useRouter();
  const { data, error, isLoading, mutate } = useConfigurationVersions();
  const { data: actor } = useBoardActor();
  const canConfigure = actor?.permissions.includes("board.configure") ?? false;
  const [payloadText, setPayloadText] = useState(DRAFT_TEMPLATE);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [saved, setSaved] = useState<ConfigVersion | null>(null);

  const apiError = error as BoardApiError | undefined;

  async function onSave() {
    setFormError(null);
    setSaved(null);

    let parsed: unknown;
    try {
      parsed = JSON.parse(payloadText);
    } catch {
      setFormError("The configuration is not valid JSON.");
      return;
    }
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      setFormError("The configuration must be a JSON object.");
      return;
    }

    setSaving(true);
    try {
      const version = await saveDraft(parsed as Record<string, unknown>);
      setSaved(version);
      await mutate();
      router.push(`/configuration/versions/${version.id}`);
    } catch (caught) {
      setFormError(
        caught instanceof BoardApiError ? caught.message : "The draft could not be saved."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex min-h-full flex-col">
      <PageHeader
        title="Workspace configuration drafts"
        description="Versioned customer workspace settings. A saved draft is never active until it is validated and the runtime confirms the apply. This store is separate from the compiled deployment artifact."
        actions={
          <Button variant="outline" size="sm" onClick={() => void mutate()} disabled={isLoading}>
            <RefreshCw className="mr-1.5 size-3.5" aria-hidden />
            Refresh
          </Button>
        }
      />

      <div className="flex-1 space-y-4 p-4 lg:p-6">
        {apiError ? (
          <Banner
            variant={apiError.status === 403 ? "destructive" : "warning"}
            title={apiError.status === 403 ? "Denied" : "Configuration could not be read"}
          >
            {apiError.message}
          </Banner>
        ) : null}

        {saved ? (
          <Banner variant="info" title={`Draft v${saved.version} saved`}>
            The draft is not active. Validate it, review the impact, then activate.
          </Banner>
        ) : null}

        <Panel
          title="Versions"
          description="Every version is retained. Activating a new version supersedes the previous one without deleting it."
          actions={data ? <AsOfStamp value={data.asOf} /> : null}
        >
          {isLoading && !data ? <SurfaceSkeleton /> : null}
          {data && data.versions.length === 0 ? (
            <EmptyState
              title="No configuration yet"
              description="Save a draft below to create the first version for this workspace."
            />
          ) : null}
          {data && data.versions.length > 0 ? (
            <CoreTable>
              <CoreTableHeader>
                <CoreTableRow>
                  <CoreTableHead scope="col">Version</CoreTableHead>
                  <CoreTableHead scope="col">Status</CoreTableHead>
                  <CoreTableHead scope="col">Created</CoreTableHead>
                  <CoreTableHead scope="col">Activated</CoreTableHead>
                </CoreTableRow>
              </CoreTableHeader>
              <CoreTableBody>
                {data.versions.map((version) => (
                  <CoreTableRow key={version.id}>
                    <CoreTableCell>
                      <Link
                        href={`/configuration/versions/${version.id}`}
                        className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline"
                      >
                        v{version.version}
                        <ArrowRight className="size-3.5" aria-hidden />
                      </Link>
                    </CoreTableCell>
                    <CoreTableCell>
                      <StatusPill tone={STATUS_TONE[version.status]}>{version.status}</StatusPill>
                    </CoreTableCell>
                    <CoreTableCell>
                      <span className="font-mono text-xs text-muted-foreground">
                        {formatStamp(version.createdAt)}
                      </span>
                    </CoreTableCell>
                    <CoreTableCell>
                      <span className="font-mono text-xs text-muted-foreground">
                        {formatStamp(version.activatedAt)}
                      </span>
                    </CoreTableCell>
                  </CoreTableRow>
                ))}
              </CoreTableBody>
            </CoreTable>
          ) : null}
        </Panel>

        {actor && !canConfigure ? (
          <Panel
            title="Read-only"
            description="Your role can read configuration but not change it."
          >
            <Banner variant="warning" title="Drafting requires board.configure">
              Ask a workspace administrator to grant you the configure permission. The server
              rejects draft creation from your role regardless of what this page shows.
            </Banner>
          </Panel>
        ) : null}

        {canConfigure ? (
        <Panel
          title="New draft"
          description="Saving creates a draft version. It cannot become active from this action."
        >
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="config-payload">Configuration document (JSON)</Label>
              <Textarea
                id="config-payload"
                value={payloadText}
                onChange={(event) => setPayloadText(event.target.value)}
                rows={12}
                spellCheck={false}
                className="font-mono text-xs"
                aria-describedby="config-payload-help"
              />
              <p id="config-payload-help" className="text-xs text-muted-foreground">
                Known sections: workspace, capabilities, connections, context, automations,
                governance, retention.
              </p>
            </div>

            {formError ? (
              <Banner variant="destructive" title="Draft not saved">
                {formError}
              </Banner>
            ) : null}

            <div className="flex items-center gap-2">
              <Button onClick={() => void onSave()} disabled={saving}>
                <FilePlus2 className="mr-1.5 size-4" aria-hidden />
                {saving ? "Saving draft" : "Save draft"}
              </Button>
              <Button variant="ghost" onClick={() => setPayloadText(DRAFT_TEMPLATE)} disabled={saving}>
                Reset
              </Button>
            </div>
          </div>
        </Panel>
        ) : null}
      </div>
    </div>
  );
}
