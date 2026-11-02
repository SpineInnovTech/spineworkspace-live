"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

export interface DerivedTenantSchema {
  version: number;
  derivedAt: string;
  entityTypes: string[];
  domains: string[];
  capabilities: string[];
}

interface SchemaStepProps {
  capabilities?: string[];
  onError: (message: string | null) => void;
  onComplete: (schema: DerivedTenantSchema) => void;
}

type SchemaState =
  | { status: "idle" }
  | { status: "deriving" }
  | { status: "derived"; schema: DerivedTenantSchema }
  | { status: "failed"; message: string };

export function SchemaStep({ capabilities = [], onError, onComplete }: SchemaStepProps) {
  const [state, setState] = useState<SchemaState>({ status: "idle" });

  async function deriveSchema() {
    setState({ status: "deriving" });
    onError(null);
    try {
      const response = await fetch("/api/onboarding/schema", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hosts: [], externalAccounts: [], capabilities }),
      });
      const payload = (await response.json()) as {
        ok: boolean;
        schema?: DerivedTenantSchema;
        message?: string;
      };
      if (!response.ok || !payload.ok || !payload.schema) {
        throw new Error(payload.message ?? "Schema derivation failed");
      }
      setState({ status: "derived", schema: payload.schema });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Schema derivation failed";
      setState({ status: "failed", message });
      onError(message);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-xl font-semibold text-balance">Apply your Spine schema</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground text-pretty">
          SpineWorkspace derives the entity types and domains your connected sources can
          contribute, so the Workbench projects only what your role is permitted to see.
        </p>
      </div>

      {state.status === "derived" ? (
        <div className="flex flex-col gap-4 rounded-lg border border-border px-4 py-4">
          <SchemaList label="Entity types" items={state.schema.entityTypes} />
          <SchemaList label="Domains" items={state.schema.domains} />
          <p className="text-sm text-muted-foreground" role="status">
            Derived, not yet registered. Registration with the schema service is pending, so
            schema validation stays incomplete in activation readiness.
          </p>
        </div>
      ) : (
        <div className="rounded-lg border border-border bg-muted/30 px-4 py-3 text-sm text-muted-foreground">
          {state.status === "failed"
            ? `Schema derivation failed: ${state.message}`
            : "No schema has been derived for this workspace yet."}
        </div>
      )}

      <div className="flex gap-3">
        {state.status === "derived" ? (
          <Button onClick={() => onComplete(state.schema)}>Continue</Button>
        ) : (
          <Button onClick={deriveSchema} disabled={state.status === "deriving"}>
            {state.status === "deriving" ? "Deriving schema" : "Derive schema"}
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
