"use client";

import { useEffect, useId, useRef, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch } from "@/lib/api-client";
import {
  proposeWorkbenchCapability,
  resolveCapabilityAgainstManifest,
  validateAndConstructCapabilityInput,
  workbenchTraceHeaders,
  type ActivatedCapabilityDescriptor,
  type WorkbenchPlanContext,
  type WorkbenchPlanDetails,
} from "@/lib/workbench/governed-capability-flow";

type Context = WorkbenchPlanContext & { contextId: string; entityName?: string };
type Contract = { capability: ActivatedCapabilityDescriptor; context: Context };
const fieldTypes = new Set(["text", "textarea", "email", "datetime", "select"]);
const sameContext = (a: WorkbenchPlanContext | undefined, b: WorkbenchPlanContext) =>
  Boolean(
    a &&
    ["contextId", "entityId", "entityType", "viewId", "route"].every(
      (key) => a[key as keyof WorkbenchPlanContext] === b[key as keyof WorkbenchPlanContext]
    )
  );
const sameInput = (a: Record<string, unknown> | undefined, b: Record<string, unknown>) =>
  Boolean(
    a &&
    Object.keys(a).length === Object.keys(b).length &&
    Object.keys(b).every((key) => JSON.stringify(a[key]) === JSON.stringify(b[key]))
  );
const displayValue = (value: unknown) => (Array.isArray(value) ? value.join(", ") : String(value));

/** Business inputs come from the authenticated capability manifest, never a sample payload. */
export function CapabilityInputReview({
  capabilityId,
  label,
  expectedViewId,
  expectedEntityId,
  onClose,
  onPrepared,
}: {
  capabilityId: string;
  label: string;
  expectedViewId?: string;
  expectedEntityId?: string;
  onClose: () => void;
  onPrepared: (plan: WorkbenchPlanDetails) => void;
}) {
  const fieldId = useId();
  const [contract, setContract] = useState<Contract | null>(null);
  const [loading, setLoading] = useState(true);
  const [values, setValues] = useState<Record<string, string>>({});
  const [review, setReview] = useState<Record<string, unknown> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const busy = useRef(false);
  const submitted = useRef(false);
  const active = useRef(true);

  async function loadContract(): Promise<Contract> {
    const result = await apiFetch<{
      capabilities?: ActivatedCapabilityDescriptor[];
      activeContext?: Context;
    }>("/api/v1/workbench/capabilities/resolve", {
      method: "POST",
      headers: workbenchTraceHeaders(),
    });
    if (!result || !Array.isArray(result.capabilities))
      throw new Error("Action details are unavailable. Close this review and try again.");
    const capability = resolveCapabilityAgainstManifest(capabilityId, result.capabilities);
    const context = result.activeContext;
    if (
      !capability ||
      !Array.isArray(capability.inputFields) ||
      !capability.inputFields.length ||
      !capability.inputFields.every(
        (field) =>
          field &&
          typeof field.name === "string" &&
          /^[a-zA-Z][a-zA-Z0-9_]*$/.test(field.name) &&
          typeof field.label === "string" &&
          fieldTypes.has(field.type) &&
          (field.type !== "select" ||
            (Array.isArray(field.options) &&
              field.options.every((option) => typeof option === "string")))
      )
    ) {
      throw new Error("This action's input form is unavailable in the current context.");
    }
    if (
      !context ||
      typeof context.contextId !== "string" ||
      !context.contextId.trim() ||
      (expectedViewId && context.viewId !== expectedViewId) ||
      (expectedEntityId && context.entityId !== expectedEntityId)
    ) {
      throw new Error(
        "The active work context has changed. Refresh this view before preparing an action."
      );
    }
    return { capability, context };
  }

  useEffect(() => {
    active.current = true;
    loadContract()
      .then((next) => {
        if (active.current) setContract(next);
      })
      .catch((cause) => {
        if (active.current)
          setError(cause instanceof Error ? cause.message : "Action details are unavailable.");
      })
      .finally(() => {
        if (active.current) setLoading(false);
      });
    return () => {
      active.current = false;
    };
  }, []);

  function reviewInput() {
    if (!contract) return;
    const fields = contract.capability.inputFields!;
    // Empty optional fields and unchosen select options never become a mutation.
    const missing = fields.filter((field) => field.required && !values[field.name]?.trim());
    if (missing.length) {
      setError(
        `${missing.map((field) => field.label).join(", ")} ${missing.length === 1 ? "is" : "are"} required.`
      );
      return;
    }
    if (!Object.values(values).some((value) => value.trim())) {
      setError("Enter at least one value to propose.");
      return;
    }
    const input: Record<string, string> = { ...values };
    for (const field of fields) {
      if (field.type === "datetime" && input[field.name]) {
        const timestamp = new Date(input[field.name]);
        if (Number.isNaN(timestamp.getTime())) {
          setError(`${field.label} must be a valid date and time.`);
          return;
        }
        input[field.name] = timestamp.toISOString();
      }
    }
    const validation = validateAndConstructCapabilityInput(contract.capability, {}, input);
    if (!validation.valid || !validation.input || !Object.keys(validation.input).length) {
      setError(validation.errors.join(" ") || "Enter the required action details.");
      return;
    }
    // The shared validator can normalize values; it must not add an unchosen
    // optional default or derive a second mutation from another input field.
    const explicitInput = Object.fromEntries(
      Object.entries(validation.input).filter(([name]) => values[name]?.trim())
    );
    if (!Object.keys(explicitInput).length) {
      setError("Enter the required action details.");
      return;
    }
    setError(null);
    setReview(explicitInput);
  }

  async function propose() {
    if (!contract || !review || busy.current || submitted.current) return;
    busy.current = true;
    setSubmitting(true);
    setError(null);
    try {
      // Recheck the server-owned target and contract immediately before preparation.
      const current = await loadContract();
      if (!active.current) return;
      if (
        !sameContext(current.context, contract.context) ||
        current.capability.id !== contract.capability.id ||
        JSON.stringify(current.capability.inputFields) !==
          JSON.stringify(contract.capability.inputFields)
      ) {
        throw new Error("The action or target changed. Close this review and prepare it again.");
      }
      const result = await proposeWorkbenchCapability(contract.capability.id, review);
      if (!active.current) return;
      if (
        result.status !== "pending_approval" ||
        typeof result.plan?.id !== "string" ||
        !result.plan.id.trim() ||
        result.plan.status !== "pending_approval" ||
        result.plan.capabilityId !== contract.capability.id ||
        !sameContext(result.plan.context, contract.context) ||
        !sameInput(result.plan.review, review)
      ) {
        throw new Error(
          "The returned plan does not match this review. Approval is unavailable; refresh the action's status."
        );
      }
      submitted.current = true;
      onPrepared(result.plan);
    } catch (cause) {
      if (active.current)
        setError(cause instanceof Error ? cause.message : "The action could not be proposed.");
    } finally {
      busy.current = false;
      if (active.current) setSubmitting(false);
    }
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !busy.current) onClose();
      }}
    >
      <DialogContent
        className="max-h-[85dvh] overflow-y-auto sm:max-w-lg"
        showCloseButton={!submitting}
      >
        <DialogHeader>
          <DialogTitle>{review ? "Review changes" : "Prepare action"}</DialogTitle>
          <DialogDescription>{label}</DialogDescription>
        </DialogHeader>
        {loading && (
          <p role="status" className="text-sm text-muted-foreground">
            Loading action details…
          </p>
        )}
        {contract && (
          <>
            <div className="rounded-lg bg-muted/50 p-3 text-sm">
              <p className="text-xs text-muted-foreground">Target</p>
              <p className="break-words font-medium">
                {contract.context.entityName ||
                  contract.context.entityId ||
                  contract.context.viewId ||
                  "Current work context"}
              </p>
            </div>
            {review ? (
              <dl aria-label="Proposed values" className="space-y-3 rounded-lg border p-3 text-sm">
                {Object.entries(review).map(([name, value]) => (
                  <div key={name} className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-3">
                    <dt className="text-muted-foreground">
                      {contract.capability.inputFields!.find((field) => field.name === name)
                        ?.label || name}
                    </dt>
                    <dd className="break-words whitespace-pre-wrap">{displayValue(value)}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <form
                id={`${fieldId}-form`}
                onSubmit={(event) => {
                  event.preventDefault();
                  reviewInput();
                }}
                noValidate
                className="grid gap-4 sm:grid-cols-2"
              >
                {contract.capability.inputFields!.map((field) => (
                  <div
                    key={field.name}
                    className={
                      field.type === "textarea" ? "space-y-1.5 sm:col-span-2" : "space-y-1.5"
                    }
                  >
                    <label htmlFor={`${fieldId}-${field.name}`} className="text-sm font-medium">
                      {field.label}
                      {field.required ? " *" : ""}
                    </label>
                    {field.type === "textarea" ? (
                      <Textarea
                        id={`${fieldId}-${field.name}`}
                        value={values[field.name] ?? ""}
                        onChange={(event) =>
                          setValues({ ...values, [field.name]: event.target.value })
                        }
                        required={field.required}
                        rows={3}
                      />
                    ) : field.type === "select" ? (
                      <select
                        id={`${fieldId}-${field.name}`}
                        value={values[field.name] ?? ""}
                        onChange={(event) =>
                          setValues({ ...values, [field.name]: event.target.value })
                        }
                        required={field.required}
                        className="h-9 w-full rounded-md border bg-background px-3 text-sm"
                      >
                        <option value="">Choose an option</option>
                        {field.options?.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <Input
                        id={`${fieldId}-${field.name}`}
                        type={
                          field.type === "datetime"
                            ? "datetime-local"
                            : field.type === "email" && !field.multiple
                              ? "email"
                              : "text"
                        }
                        value={values[field.name] ?? ""}
                        onChange={(event) =>
                          setValues({ ...values, [field.name]: event.target.value })
                        }
                        required={field.required}
                      />
                    )}
                  </div>
                ))}
              </form>
            )}
          </>
        )}
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <DialogFooter>
          <Button
            variant="outline"
            disabled={submitting}
            onClick={() => (review ? (setReview(null), setError(null)) : onClose())}
          >
            {review ? "Back" : "Cancel"}
          </Button>
          {contract &&
            (review ? (
              <Button disabled={submitting} onClick={() => void propose()}>
                {submitting ? "Proposing…" : "Propose execution"}
              </Button>
            ) : (
              <Button type="submit" form={`${fieldId}-form`}>
                Review changes
              </Button>
            ))}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
