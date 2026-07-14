/**
 * Contextual connected-tool actions for the User Workbench.
 *
 * This is deliberately not an integrations page or generic action launcher.
 * It appears only when the Gateway confirms that the current person, active
 * work, and connected providers make a safe action available. Every write is
 * prepared as a reviewable immutable plan before it can run.
 */
"use client";

import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import {
  CheckCircle2,
  ChevronRight,
  CircleAlert,
  Loader2,
  PlugZap,
  ShieldCheck,
  X,
} from "lucide-react";
import { useActiveContext } from "./active-context-provider";
import {
  approveWorkbenchCapabilityPlan,
  isWorkbenchCapabilityFabricConfigured,
  prepareWorkbenchCapability,
  resolveWorkbenchCapabilities,
  type WorkbenchCapability,
  type WorkbenchCapabilityField,
  type WorkbenchCapabilityPlan,
  type WorkbenchCapabilityResolution,
} from "@/lib/workbench-capabilities-client";
import { cn } from "@/lib/utils";

type CapabilityPhase = "idle" | "preparing" | "ready" | "approving" | "executed";

function errorMessage(error: unknown, fallback: string): string {
  if (error && typeof error === "object" && "message" in error) {
    const message = (error as { message?: unknown }).message;
    if (typeof message === "string" && message.trim()) return message;
  }
  return fallback;
}

function contextLabel(resolution: WorkbenchCapabilityResolution): string {
  return resolution.activeContext.entityName || resolution.activeContext.entityType || "this work";
}

function providerLabel(provider: string): string {
  return provider.replace(/[-_]+/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatPlanTime(value: string): string {
  const time = Date.parse(value);
  if (!Number.isFinite(time)) return "shortly";
  return new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit",
  }).format(time);
}

function inputForField(field: WorkbenchCapabilityField, rawValue: string): unknown {
  const value = rawValue.trim();
  if (!value) return undefined;
  if (field.multiple) {
    return value
      .split(/[\n,;]/)
      .map((part) => part.trim())
      .filter(Boolean);
  }
  if (field.type === "datetime") {
    const timestamp = new Date(value);
    return Number.isNaN(timestamp.getTime()) ? value : timestamp.toISOString();
  }
  return value;
}

function formInput(
  fields: WorkbenchCapabilityField[],
  values: Record<string, string>
): Record<string, unknown> {
  return fields.reduce<Record<string, unknown>>((input, field) => {
    const rawValue =
      values[field.name] ?? (field.type === "select" ? field.options?.[0] || "" : "");
    const value = inputForField(field, rawValue);
    if (value !== undefined) input[field.name] = value;
    return input;
  }, {});
}

function reviewValue(value: unknown): string {
  if (Array.isArray(value)) return value.join(", ");
  if (typeof value === "object" && value !== null) return JSON.stringify(value);
  return String(value);
}

function CapabilityField({
  field,
  value,
  onChange,
}: {
  field: WorkbenchCapabilityField;
  value: string;
  onChange: (value: string) => void;
}) {
  const common = {
    id: `capability-${field.name}`,
    value,
    required: field.required,
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      onChange(event.target.value),
    className:
      "mt-1.5 w-full rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring",
  };

  return (
    <label className="block">
      <span className="text-xs font-semibold text-foreground">
        {field.label}
        {field.required && <span className="ml-1 text-destructive">*</span>}
      </span>
      {field.multiple && (
        <span className="ml-2 text-[11px] text-muted-foreground">Separate with commas</span>
      )}
      {field.type === "textarea" ? (
        <textarea {...common} rows={4} />
      ) : field.type === "select" ? (
        <select {...common}>
          {(field.options || []).map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      ) : (
        <input
          {...common}
          type={
            field.type === "datetime" ? "datetime-local" : field.type === "email" ? "email" : "text"
          }
        />
      )}
    </label>
  );
}

/**
 * Renders nothing until a connected capability is available for the exact
 * active work context. This protects the product from offering inert buttons.
 */
export function ContextualCapabilities({ className }: { className?: string }) {
  const { context, latestEvent, publishContext } = useActiveContext();
  const [resolution, setResolution] = useState<WorkbenchCapabilityResolution | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [values, setValues] = useState<Record<string, string>>({});
  const [plan, setPlan] = useState<WorkbenchCapabilityPlan | null>(null);
  const [phase, setPhase] = useState<CapabilityPhase>("idle");
  const [confirmingPlan, setConfirmingPlan] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [executionNotice, setExecutionNotice] = useState<string | null>(null);

  // Re-resolve when the actual work context changes, not for every local
  // interaction event. Preparing a plan itself publishes an audit-friendly
  // focus event; that must not collapse the form while the request is in flight.
  const contextKey = [
    context.contextId,
    context.route,
    context.viewId,
    context.entity?.id || "",
    context.work?.id || "",
  ].join(":");

  useEffect(() => {
    if (!isWorkbenchCapabilityFabricConfigured()) {
      setResolution(null);
      return;
    }

    let current = true;
    setResolution(null);
    setSelectedId(null);
    setPlan(null);
    setPhase("idle");
    setError(null);
    setExecutionNotice(null);

    void resolveWorkbenchCapabilities()
      .then((next) => {
        if (current) setResolution(next);
      })
      .catch(() => {
        // A missing provider/runtime is intentionally silent. The Workbench
        // must not advertise tool actions that cannot be performed.
        if (current) setResolution(null);
      });

    return () => {
      current = false;
    };
  }, [contextKey]);

  const selected = useMemo(
    () => resolution?.capabilities.find((capability) => capability.id === selectedId) || null,
    [resolution?.capabilities, selectedId]
  );

  if (!resolution || resolution.capabilities.length === 0) return null;

  const selectCapability = (capability: WorkbenchCapability) => {
    setSelectedId((current) => (current === capability.id ? null : capability.id));
    setValues(
      capability.inputFields.reduce<Record<string, string>>((next, field) => {
        if (field.type === "select" && field.options?.[0]) next[field.name] = field.options[0];
        return next;
      }, {})
    );
    setPlan(null);
    setPhase("idle");
    setConfirmingPlan(false);
    setError(null);
    setExecutionNotice(null);
  };

  const prepare = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selected || phase === "preparing") return;

    setPhase("preparing");
    setError(null);
    setExecutionNotice(null);
    publishContext({
      route: latestEvent.route,
      viewId: latestEvent.viewId,
      contextType: latestEvent.contextType || context.entity?.type,
      contextId: latestEvent.contextId || context.contextId,
      entityType: latestEvent.entityType || context.entity?.type,
      entityId: latestEvent.entityId || context.entity?.id,
      workId: latestEvent.workId || context.work?.id,
      eventType: "capability.considered",
      metadata: { source: "workbench-capability-fabric", entityName: context.entity?.name },
    });

    try {
      const prepared = await prepareWorkbenchCapability(
        selected.id,
        formInput(selected.inputFields, values)
      );
      setPlan(prepared.plan);
      setPhase("ready");
    } catch (nextError) {
      setError(errorMessage(nextError, "This connected action could not be prepared."));
      setPhase("idle");
    }
  };

  const approve = async () => {
    if (!plan || phase === "approving") return;
    setPhase("approving");
    setError(null);

    try {
      const result = await approveWorkbenchCapabilityPlan(plan.id);
      setPhase("executed");
      setConfirmingPlan(false);
      const reference = Object.entries(result.result)
        .filter(([key]) => key !== "provider")
        .map(([key, value]) => `${key}: ${String(value)}`)
        .join(" · ");
      setExecutionNotice(
        reference
          ? `${providerLabel(result.result.provider)} confirmed the action (${reference}).`
          : `${providerLabel(result.result.provider)} confirmed the action.`
      );
    } catch (nextError) {
      setError(
        errorMessage(nextError, "The provider did not confirm the action. It was not retried.")
      );
      setPhase("ready");
    }
  };

  return (
    <section
      aria-label="Connected actions for current work"
      className={cn(
        "rounded-2xl border border-border bg-card/75 p-3 shadow-[0_1px_0_rgba(12,12,12,0.04)] sm:p-4",
        className
      )}
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-2.5">
          <span className="mt-0.5 rounded-xl bg-primary/10 p-2 text-primary" aria-hidden>
            <PlugZap className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
              Connected actions
            </p>
            <h3 className="mt-1 text-sm font-semibold text-foreground">
              Perform work for {contextLabel(resolution)}
            </h3>
          </div>
        </div>
        <p className="max-w-sm text-xs leading-5 text-muted-foreground sm:text-right">
          Each action becomes a reviewable plan before a connected tool is allowed to run.
        </p>
      </div>

      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {resolution.capabilities.map((capability) => {
          const active = selectedId === capability.id;
          return (
            <button
              key={capability.id}
              type="button"
              onClick={() => selectCapability(capability)}
              className={cn(
                "flex min-h-16 items-center gap-3 rounded-xl border p-3 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                active
                  ? "border-primary/35 bg-primary/5"
                  : "border-border bg-background/50 hover:border-primary/25 hover:bg-muted/45"
              )}
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted text-xs font-bold text-foreground">
                {providerLabel(capability.provider).slice(0, 1)}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-xs font-semibold text-foreground">
                  {capability.title}
                </span>
                <span className="mt-0.5 block text-[11px] text-muted-foreground">
                  {providerLabel(capability.provider)} · {capability.risk} impact
                </span>
              </span>
              <ChevronRight
                className={cn(
                  "h-4 w-4 text-muted-foreground transition-transform",
                  active && "rotate-90 text-primary"
                )}
              />
            </button>
          );
        })}
      </div>

      {selected && !plan && (
        <form
          onSubmit={prepare}
          className="mt-3 rounded-xl border border-border bg-background/60 p-3 sm:p-4"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-foreground">{selected.title}</p>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">{selected.description}</p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedId(null)}
              className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label="Close connected action"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {selected.inputFields.map((field) => (
              <div
                key={field.name}
                className={field.type === "textarea" ? "sm:col-span-2" : undefined}
              >
                <CapabilityField
                  field={field}
                  value={
                    values[field.name] ?? (field.type === "select" ? field.options?.[0] || "" : "")
                  }
                  onChange={(value) =>
                    setValues((current) => ({ ...current, [field.name]: value }))
                  }
                />
              </div>
            ))}
          </div>

          {error && (
            <p
              className="mt-3 flex items-start gap-2 rounded-lg bg-destructive/10 px-3 py-2 text-xs leading-5 text-destructive"
              role="alert"
            >
              <CircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              {error}
            </p>
          )}

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="max-w-xl text-[11px] leading-4 text-muted-foreground">
              This prepares an immutable plan only. Nothing is sent or changed until you explicitly
              approve it.
            </p>
            <button
              type="submit"
              disabled={phase === "preparing"}
              className="inline-flex min-h-9 items-center gap-2 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {phase === "preparing" ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <ShieldCheck className="h-3.5 w-3.5" />
              )}
              Prepare for review
            </button>
          </div>
        </form>
      )}

      {plan && (
        <section
          className="mt-3 rounded-xl border border-violet-200 bg-violet-50/70 p-3 sm:p-4"
          aria-label="Review connected action plan"
        >
          <div className="flex items-start gap-2.5">
            <span className="mt-0.5 rounded-lg bg-violet-100 p-1.5 text-violet-700" aria-hidden>
              <ShieldCheck className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-violet-700">
                Plan ready for review
              </p>
              <h3 className="mt-1 text-sm font-semibold text-foreground">{plan.title}</h3>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                {providerLabel(plan.provider)} · {plan.risk} impact · expires at{" "}
                {formatPlanTime(plan.expiresAt)}
              </p>

              <dl className="mt-3 divide-y divide-violet-200/70 rounded-lg border border-violet-200/70 bg-card/70 px-3">
                {Object.entries(plan.review).map(([key, value]) => (
                  <div
                    key={key}
                    className="grid gap-1 py-2 text-xs sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-3"
                  >
                    <dt className="font-semibold capitalize text-foreground">
                      {key.replace(/([A-Z])/g, " $1")}
                    </dt>
                    <dd className="min-w-0 whitespace-pre-wrap break-words text-muted-foreground">
                      {reviewValue(value)}
                    </dd>
                  </div>
                ))}
              </dl>

              <p className="mt-3 text-[11px] leading-4 text-muted-foreground">
                This is the exact reviewed business input. It has not run.
              </p>

              {error && (
                <p
                  className="mt-3 flex items-start gap-2 rounded-lg bg-destructive/10 px-3 py-2 text-xs leading-5 text-destructive"
                  role="alert"
                >
                  <CircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  {error}
                </p>
              )}

              {phase === "executed" ? (
                <p
                  className="mt-3 flex items-center gap-2 rounded-lg bg-primary/10 px-3 py-2 text-xs font-semibold text-primary"
                  role="status"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {executionNotice || "The connected provider confirmed this action."}
                </p>
              ) : confirmingPlan ? (
                <div className="mt-3 rounded-lg border border-violet-200 bg-card/70 p-3">
                  <p className="text-xs leading-5 text-foreground">
                    You are authorizing this immutable plan to run in {providerLabel(plan.provider)}
                    . This cannot be undone here.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmingPlan(false)}
                      className="min-h-9 rounded-lg border border-border bg-card px-3 py-2 text-xs font-semibold text-foreground transition-colors hover:bg-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      Review later
                    </button>
                    <button
                      type="button"
                      onClick={approve}
                      disabled={phase === "approving"}
                      className="inline-flex min-h-9 items-center gap-2 rounded-lg bg-violet-700 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-violet-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {phase === "approving" ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <ShieldCheck className="h-3.5 w-3.5" />
                      )}
                      Approve Twin&apos;s Action
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmingPlan(true)}
                  className="mt-3 inline-flex min-h-9 items-center gap-2 rounded-lg bg-violet-700 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-violet-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Approve Twin&apos;s Action
                </button>
              )}
            </div>
          </div>
        </section>
      )}
    </section>
  );
}
