"use client";

import { useMemo, useState } from "react";
import useSWR from "swr";

import type { ActivationRecord } from "@/app/api/onboarding/activation/route";
import type { ConfigurePreferences } from "./configure-step";
import { onboardingStepMeta } from "@/lib/onboarding/steps";

/**
 * Agent Activation & Configuration Fabric (ADR-2026-11-02-01).
 *
 * Persists one versioned activation record through the Gateway: governance
 * posture and depth (from Configure), the role-authorized agent fleet, and the
 * memory boundaries. Continuing is only possible on a real saved record.
 */

interface CatalogAgent {
  id: string;
  name: string;
  description: string;
  category: "core" | "domain-twin" | "specialized-subagent";
  domain?: string;
}

interface ActivateStepProps {
  role?: string | null;
  preferences: ConfigurePreferences | null;
  onError: (message: string | null) => void;
  onComplete: (record: ActivationRecord) => void;
}

const RETENTION = [1, 7, 30] as const;
const APPROVERS = [
  { id: "reviewer", label: "Reviewer", detail: "A designated reviewer approves promotion." },
  { id: "owner", label: "Owner", detail: "Only a workspace owner approves promotion." },
] as const;

const fetchCatalog = async (url: string): Promise<CatalogAgent[]> => {
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error(`catalog_${res.status}`);
  const data = (await res.json()) as { agents?: CatalogAgent[] };
  return data.agents ?? [];
};

function optionClass(selected: boolean) {
  return `rounded-lg border p-3 text-left transition-colors ${
    selected
      ? "border-primary bg-primary/5"
      : "border-border hover:border-primary/40 hover:bg-secondary/40"
  }`;
}

export function ActivateStep({ role, preferences, onError, onComplete }: ActivateStepProps) {
  const meta = onboardingStepMeta("activate");
  const catalogKey = `/api/agents/catalog${role ? `?role=${encodeURIComponent(role)}` : ""}`;
  const { data: agents, error: catalogError, isLoading } = useSWR(catalogKey, fetchCatalog);

  const coreAgents = useMemo(() => (agents ?? []).filter((a) => a.category === "core"), [agents]);
  const optionalAgents = useMemo(
    () => (agents ?? []).filter((a) => a.category !== "core"),
    [agents]
  );

  const [deselected, setDeselected] = useState<Set<string>>(new Set());
  const [personalMemory, setPersonalMemory] = useState(true);
  const [retention, setRetention] = useState<(typeof RETENTION)[number]>(7);
  const [approver, setApprover] = useState<(typeof APPROVERS)[number]["id"]>("reviewer");
  const [saving, setSaving] = useState(false);
  const [record, setRecord] = useState<ActivationRecord | null>(null);

  const selectedOptional = optionalAgents.filter((a) => !deselected.has(a.id)).map((a) => a.id);

  function toggle(id: string) {
    setRecord(null);
    setDeselected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function save() {
    if (!preferences) {
      onError("Governance posture and depth are missing — complete Configure first.");
      return;
    }
    setSaving(true);
    onError(null);
    try {
      const res = await fetch("/api/onboarding/activation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role,
          governancePosture: preferences.governancePosture,
          projectionDepth: preferences.projectionDepth,
          agents: selectedOptional,
          memory: {
            personalMemory,
            workingMemoryRetentionDays: retention,
            promotionApprover: approver,
          },
        }),
      });
      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        record?: ActivationRecord;
        error?: string;
        issues?: string[];
      } | null;
      if (!res.ok || !data?.ok || !data.record) {
        const detail = data?.issues?.length ? ` (${data.issues.join("; ")})` : "";
        onError(`Activation was not saved: ${data?.error ?? `status ${res.status}`}${detail}.`);
        return;
      }
      setRecord(data.record);
    } catch {
      onError("Activation was not saved: the network request failed.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <h2 className="text-xl font-semibold text-foreground text-balance">{meta.title}</h2>
        <p className="text-muted-foreground leading-relaxed text-pretty">{meta.description}</p>
      </header>

      <section aria-labelledby="fabric-heading" className="flex flex-col gap-3">
        <h3
          id="fabric-heading"
          className="text-xs font-semibold uppercase tracking-wider text-muted-foreground"
        >
          Configuration fabric
        </h3>
        {preferences ? (
          <dl className="grid grid-cols-2 gap-2">
            <div className="rounded-lg border border-border p-3">
              <dt className="text-xs text-muted-foreground">Governance posture</dt>
              <dd className="text-sm font-medium text-foreground capitalize">
                {preferences.governancePosture}
              </dd>
            </div>
            <div className="rounded-lg border border-border p-3">
              <dt className="text-xs text-muted-foreground">Projection depth</dt>
              <dd className="text-sm font-medium text-foreground capitalize">
                {preferences.projectionDepth}
              </dd>
            </div>
          </dl>
        ) : (
          <p className="text-sm text-destructive">
            Posture and depth were not captured. Go back to Configure before activating.
          </p>
        )}
      </section>

      <section aria-labelledby="agents-heading" className="flex flex-col gap-3">
        <h3
          id="agents-heading"
          className="text-xs font-semibold uppercase tracking-wider text-muted-foreground"
        >
          Agents for your role
        </h3>
        {isLoading && <p className="text-sm text-muted-foreground">Loading agent catalog…</p>}
        {catalogError && (
          <p className="text-sm text-destructive">
            The agent catalog could not be loaded, so nothing can be activated yet.
          </p>
        )}
        {coreAgents.length > 0 && (
          <ul className="flex flex-col gap-2">
            {coreAgents.map((agent) => (
              <li
                key={agent.id}
                className="flex items-start justify-between gap-3 rounded-lg border border-border bg-secondary/30 p-3"
              >
                <span className="flex flex-col gap-0.5">
                  <span className="text-sm font-medium text-foreground">{agent.name}</span>
                  <span className="text-xs text-muted-foreground leading-relaxed">
                    {agent.description}
                  </span>
                </span>
                <span className="shrink-0 text-xs text-muted-foreground">Always on</span>
              </li>
            ))}
          </ul>
        )}
        {optionalAgents.length > 0 && (
          <ul className="flex flex-col gap-2">
            {optionalAgents.map((agent) => {
              const on = !deselected.has(agent.id);
              return (
                <li key={agent.id}>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={on}
                    onClick={() => toggle(agent.id)}
                    className={`flex w-full items-start justify-between gap-3 ${optionClass(on)}`}
                  >
                    <span className="flex flex-col gap-0.5">
                      <span className="text-sm font-medium text-foreground">{agent.name}</span>
                      <span className="text-xs text-muted-foreground leading-relaxed">
                        {agent.description}
                      </span>
                    </span>
                    <span className="shrink-0 text-xs text-muted-foreground">
                      {on ? "Active" : "Off"}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
        {agents && optionalAgents.length === 0 && (
          <p className="text-sm text-muted-foreground">
            No domain specialists are registered for this role; core agents still apply.
          </p>
        )}
      </section>

      <section aria-labelledby="memory-heading" className="flex flex-col gap-4">
        <h3
          id="memory-heading"
          className="text-xs font-semibold uppercase tracking-wider text-muted-foreground"
        >
          Memory boundaries
        </h3>

        <button
          type="button"
          role="switch"
          aria-checked={personalMemory}
          onClick={() => {
            setRecord(null);
            setPersonalMemory((v) => !v);
          }}
          className={`flex w-full items-start justify-between gap-3 ${optionClass(personalMemory)}`}
        >
          <span className="flex flex-col gap-0.5">
            <span className="text-sm font-medium text-foreground">Personal memory</span>
            <span className="text-xs text-muted-foreground leading-relaxed">
              Private to you. Never shared with the organization unless you promote it.
            </span>
          </span>
          <span className="shrink-0 text-xs text-muted-foreground">
            {personalMemory ? "On" : "Off"}
          </span>
        </button>

        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-sm font-medium text-foreground">
            Twin working memory retention
          </legend>
          <div className="grid grid-cols-3 gap-2">
            {RETENTION.map((days) => (
              <button
                key={days}
                type="button"
                aria-pressed={retention === days}
                onClick={() => {
                  setRecord(null);
                  setRetention(days);
                }}
                className={optionClass(retention === days)}
              >
                <span className="text-sm font-medium text-foreground">
                  {days} day{days === 1 ? "" : "s"}
                </span>
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-sm font-medium text-foreground">
            Organizational memory promotion
          </legend>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Promotion into shared organizational memory always requires review. Choose who
            approves it.
          </p>
          <div className="grid gap-2 md:grid-cols-2">
            {APPROVERS.map((option) => (
              <button
                key={option.id}
                type="button"
                aria-pressed={approver === option.id}
                onClick={() => {
                  setRecord(null);
                  setApprover(option.id);
                }}
                className={optionClass(approver === option.id)}
              >
                <span className="block text-sm font-medium text-foreground">{option.label}</span>
                <span className="mt-0.5 block text-xs text-muted-foreground">{option.detail}</span>
              </button>
            ))}
          </div>
        </fieldset>
      </section>

      {record && (
        <div role="status" className="rounded-lg border border-primary/40 bg-primary/5 p-3">
          <p className="text-sm font-medium text-foreground">
            Activation v{record.version} saved
          </p>
          <p className="text-xs text-muted-foreground">
            {record.config.agents.length} agents active · working memory{" "}
            {record.config.memory.workingMemoryRetentionDays}d · promotion by{" "}
            {record.config.memory.organizationalPromotion.approver}
          </p>
        </div>
      )}

      <div className="flex justify-end gap-2">
        {record ? (
          <button
            type="button"
            onClick={() => onComplete(record)}
            className="rounded-lg bg-primary px-4 py-2 text-sm text-primary-foreground hover:shadow"
          >
            Continue
          </button>
        ) : (
          <button
            type="button"
            onClick={save}
            disabled={saving || !agents || !preferences}
            className="rounded-lg bg-primary px-4 py-2 text-sm text-primary-foreground hover:shadow disabled:opacity-50"
          >
            {saving ? "Saving activation…" : "Save activation"}
          </button>
        )}
      </div>
    </div>
  );
}
