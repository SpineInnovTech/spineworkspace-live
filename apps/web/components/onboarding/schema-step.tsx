"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

export interface AppliedTenantSchema {
  schemaId: string;
  version: number;
  status: "validated";
  contentHash: string;
  schema: { entityTypes: string[]; domains: string[]; capabilities: string[] };
  validation: { valid: boolean; issues: string[] };
  createdAt: string;
}

interface SchemaStepProps {
  capabilities?: string[];
  onError: (message: string | null) => void;
  onComplete: (record: AppliedTenantSchema) => void;
}

type SchemaState =
  | { status: "idle" }
  | { status: "applying" }
  | { status: "applied"; record: AppliedTenantSchema; idempotent: boolean }
  | { status: "failed"; message: string; retryable: boolean };

const FAILURE_COPY: Record<string, { message: string; retryable: boolean }> = {
  schema_service_unavailable: {
    message: "The schema service is not reachable right now. Nothing was saved.",
    retryable: true,
  },
  schema_service_misconfigured: {
    message: "The schema service rejected the platform credentials. Nothing was saved.",
    retryable: false,
  },
  schema_invalid: { message: "The derived schema failed validation. Nothing was saved.", retryable: false },
  tenant_required: { message: "Your workspace is not provisioned yet.", retryable: false },
  authentication_required: { message: "Your session has expired. Sign in again.", retryable: false },
};

export function SchemaStep({ capabilities = [], onError, onComplete }: SchemaStepProps) {
  const [state, setState] = useState<SchemaState>({ status: "idle" });

  async function applySchema() {
    setState({ status: "applying" });
    onError(null);
    try {
      const response = await fetch("/api/onboarding/schema", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hosts: [], externalAccounts: [], capabilities }),
      });
      const payload = (await response.json().catch(() => null)) as {
        ok?: boolean;
        idempotent?: boolean;
        record?: AppliedTenantSchema;
        error?: string;
      } | null;
      if (!response.ok || !payload?.ok || !payload.record || payload.record.status !== "validated") {
        const known = FAILURE_COPY[payload?.error ?? ""];
        const failure = known ?? {
          message: `Schema was not applied (${payload?.error ?? `HTTP ${response.status}`}).`,
          retryable: response.status >= 500,
        };
        setState({ status: "failed", ...failure });
        onError(failure.message);
        return;
      }
      setState({ status: "applied", record: payload.record, idempotent: payload.idempotent === true });
    } catch {
      const message = "Network error while applying the schema. Nothing was confirmed.";
      setState({ status: "failed", message, retryable: true });
      onError(message);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-xl font-semibold text-balance">Apply your Spine schema</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground text-pretty">
          SpineWorkspace derives the entity types and domains your connected sources can
          contribute, validates them and records a versioned schema for your workspace.
        </p>
      </div>

      {state.status === "applied" ? (
        <div className="flex flex-col gap-4 rounded-lg border border-border px-4 py-4">
          <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
            <dt className="text-muted-foreground">Schema</dt>
            <dd className="font-mono text-xs break-all">{state.record.schemaId}</dd>
            <dt className="text-muted-foreground">Version</dt>
            <dd className="font-mono text-xs">v{state.record.version}</dd>
            <dt className="text-muted-foreground">Validation</dt>
            <dd className="text-xs">Validated</dd>
          </dl>
          <SchemaList label="Entity types" items={state.record.schema.entityTypes} />
          <SchemaList label="Domains" items={state.record.schema.domains} />
          <p className="text-sm text-muted-foreground" role="status">
            {state.idempotent
              ? "This schema was already applied to your workspace; the existing version was reused."
              : "Schema applied and recorded for your workspace."}
          </p>
        </div>
      ) : (
        <div
          className="rounded-lg border border-border bg-muted/30 px-4 py-3 text-sm text-muted-foreground"
          role={state.status === "failed" ? "alert" : undefined}
        >
          {state.status === "failed"
            ? state.message
            : state.status === "applying"
              ? "Validating and recording your schema."
              : "No schema has been applied to this workspace yet."}
        </div>
      )}

      <div className="flex gap-3">
        {state.status === "applied" ? (
          <Button onClick={() => onComplete(state.record)}>Continue</Button>
        ) : (
          <Button
            onClick={applySchema}
            disabled={state.status === "applying" || (state.status === "failed" && !state.retryable)}
          >
            {state.status === "applying"
              ? "Applying schema"
              : state.status === "failed"
                ? "Retry"
                : "Apply schema"}
          </Button>
        )}
      </div>
    </div>
  );
}

function SchemaList({ label, items }: { label: string; items: string[] }) {
  return (
    <div className="flex flex-col gap-2">
      <h3 className="text-sm font-medium">{label}</h3>
      <ul className="flex flex-wrap gap-2">
        {items.map((item) => (
          <li
            key={item}
            className="rounded-md border border-border px-2 py-1 font-mono text-xs text-muted-foreground"
          >
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
