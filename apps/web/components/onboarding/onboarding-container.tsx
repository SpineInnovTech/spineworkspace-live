"use client";

import { useEffect, useMemo, useReducer, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2 } from "lucide-react";
import { getDataProvider } from "@/lib/data";
import { traceHeaders } from "@/lib/trace";
import {
  createOnboardingState,
  currentStepId,
  isStepUnlocked,
  onboardingReducer,
  resumeOnboarding,
} from "@/lib/onboarding/state-machine";
import {
  ONBOARDING_STEP_ORDER,
  ONBOARDING_STEPS,
  onboardingStepMeta,
  type OnboardingStepId,
} from "@/lib/onboarding/steps";
import { onboardingRouteForStep, onboardingRouteSegmentForStep } from "@/lib/onboarding/routes";
import type { OnboardingServerState } from "@/lib/onboarding/server-state";
import { OnboardingLayout } from "./layout";
import {
  IdentityStep,
  OrganizationStep,
  RoleStep,
  DepartmentStep,
  IndustryStep,
  ConfirmStep,
  ROLES,
  DEPARTMENTS,
  INDUSTRIES,
} from "./steps";
import { ConnectStep } from "./connect-step";
import { DiscoverStep } from "./discover-step";
import { ConfigureStep, type ConfigurePreferences } from "./configure-step";
import { ActivateStep } from "./activate-step";
import { HydrationStep } from "./hydration-step";
import type { Department, Industry, Role } from "@/lib/data/types";

interface OnboardingContainerProps {
  userId: string;
  tenantId: string;
  initialName?: string;
  initialEmail?: string;
  /** Plugin-install / SSO entry: tenant already provisioned — confirm, not create. */
  existingTenant?: string | null;
  /**
   * Frozen step id the canonical /onboarding/<segment> route opened on. The
   * machine bounds it by progress — a gated segment lands on the first
   * incomplete step and the URL re-syncs to its own segment.
   */
  routeStep?: OnboardingStepId;
  /** Return destination forwarded by the workspace guard (?next=). */
  nextPath?: string | null;
}

/**
 * Work Profile is one canon step containing three sub-panels
 * (Role → Department → Industry). The machine sees one step; this constant
 * drives the internal panel sequence.
 */
const WORK_PROFILE_PANELS = ["role", "department", "industry"] as const;

export function OnboardingContainer({
  userId,
  tenantId,
  initialName = "",
  initialEmail = "",
  existingTenant = null,
  routeStep,
  nextPath = null,
}: OnboardingContainerProps) {
  const router = useRouter();
  const [machine, dispatch] = useReducer(onboardingReducer, undefined, createOnboardingState);
  const [restored, setRestored] = useState(false);

  // Form state
  const [name, setName] = useState(initialName);
  const [email, setEmail] = useState(initialEmail);
  const [tenant, setTenant] = useState("");
  const [role, setRole] = useState<Role | null>(null);
  const [department, setDepartment] = useState<Department | null>(null);
  const [industry, setIndustry] = useState<Industry | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const step = currentStepId(machine);
  const meta = onboardingStepMeta(step);
  const isLast = step === "workspace-ready";

  // Internal sub-index for the work-profile panels
  const [workProfilePanel, setWorkProfilePanel] = useState(0);
  const [serverTenantId, setServerTenantId] = useState<string | null>(existingTenant ?? null);
  const [stepError, setStepError] = useState<string | null>(null);
  const [connectedIds, setConnectedIds] = useState<string[]>([]);
  const [preferences, setPreferences] = useState<ConfigurePreferences | null>(null);
  const [hydrationOutcome, setHydrationOutcome] = useState<{
    entitiesTotal: number | null;
    honest: "hydrated" | "partial" | "empty";
  } | null>(null);

  // Restore persisted onboarding state once on mount: resume the machine at
  // the first incomplete step, then open the routed step when progress allows
  // (the reducer's goto bound enforces gating). Form fields prefill from the
  // persisted profile so a resumed flow never re-asks known answers.
  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const res = await fetch("/api/onboarding/state", { headers: traceHeaders("GET") });
        const body = (await res.json().catch(() => null)) as {
          state?: OnboardingServerState | null;
        } | null;
        const persisted = body?.state ?? null;
        if (cancelled) return;
        const completedIds = ONBOARDING_STEP_ORDER.filter(
          (id) => persisted?.steps?.[id]?.completed || persisted?.steps?.[id]?.skipped
        );
        dispatch({ type: "restore", state: resumeOnboarding(completedIds) });
        if (routeStep) dispatch({ type: "goto", step: routeStep });
        const profile = (persisted?.profile ?? {}) as Record<string, unknown>;
        if (typeof profile.name === "string" && profile.name) setName(profile.name);
        if (typeof profile.email === "string" && profile.email) setEmail(profile.email);
        if (typeof profile.role === "string") setRole(profile.role as Role);
        if (typeof profile.department === "string") {
          setDepartment(profile.department as Department);
        }
        if (typeof profile.industry === "string") setIndustry(profile.industry as Industry);
        if (typeof persisted?.tenantId === "string" && persisted.tenantId) {
          setServerTenantId(persisted.tenantId);
        }
        if (typeof profile.connectedConnectors === "string") {
          setConnectedIds(profile.connectedConnectors.split(",").filter(Boolean));
        }
        if (
          typeof profile.hydrationOutcome === "string" &&
          (profile.hydrationOutcome === "hydrated" ||
            profile.hydrationOutcome === "partial" ||
            profile.hydrationOutcome === "empty")
        ) {
          const total = profile.hydratedEntities;
          setHydrationOutcome({
            entitiesTotal: typeof total === "number" ? total : null,
            honest: profile.hydrationOutcome,
          });
        }
        if (profile.governancePosture || profile.projectionDepth || profile.primaryDomain) {
          setPreferences({
            governancePosture:
              (profile.governancePosture as ConfigurePreferences["governancePosture"]) ??
              "standard",
            projectionDepth:
              (profile.projectionDepth as ConfigurePreferences["projectionDepth"]) ?? "standard",
            primaryDomain:
              typeof profile.primaryDomain === "string" ? profile.primaryDomain : undefined,
          });
        }
      } catch {
        // Fail-soft: a missing or unreadable record means a fresh flow.
      } finally {
        if (!cancelled) setRestored(true);
      }
    })();
    return () => {
      cancelled = true;
    };
    // Runs once on mount — routeStep only seeds the initial landing step.
  }, []);

  // Keep the URL on the canonical segment of the step the machine is actually
  // showing (gated deep-links re-route to the reachable segment).
  useEffect(() => {
    if (!restored || !routeStep) return;
    const expected = onboardingRouteSegmentForStep(step);
    if (expected !== onboardingRouteSegmentForStep(routeStep)) {
      router.replace(onboardingRouteForStep(step));
    }
  }, [restored, step, routeStep, router]);

  /** Persist onboarding progress to the signed server state (D2). */
  const persistState = async (partial: {
    tenantId?: string | null;
    completed?: boolean;
    profile?: Record<string, unknown>;
    overrides?: Record<string, { completed: boolean; skipped: boolean }>;
  }) => {
    try {
      const steps: Record<string, { completed: boolean; skipped: boolean }> = {};
      for (const s of ONBOARDING_STEPS) {
        steps[s.id] = partial.overrides?.[s.id] ?? {
          completed: machine.steps[s.id].completed,
          skipped: machine.steps[s.id].skipped,
        };
      }
      const res = await fetch("/api/onboarding/state", {
        method: "POST",
        headers: { "content-type": "application/json", ...traceHeaders("POST") },
        body: JSON.stringify({
          steps,
          ...(partial.tenantId !== undefined ? { tenantId: partial.tenantId } : {}),
          ...(partial.completed !== undefined ? { completed: partial.completed } : {}),
          ...(partial.profile ? { profile: partial.profile } : {}),
        }),
      });
      return res.ok;
    } catch {
      // Fail-soft: the cookie state is the edge guard; a missed sync is
      // retried on the next POST. Never fabricated as success.
      return false;
    }
  };

  // Validation
  const isIdentityValid = name.trim().length > 0 && email.trim().length > 0;
  const isOrganizationValid = Boolean(existingTenant) || tenant.trim().length > 0;
  const isWorkProfileValid = role !== null && department !== null && industry !== null;

  const currentStepValid = useMemo(() => {
    switch (step) {
      case "identity":
        return isIdentityValid;
      case "organization":
        return isOrganizationValid;
      case "work-profile":
        return isWorkProfileValid;
      // Shell steps have no inputs in Phase 1 — valid by construction.
      default:
        return true;
    }
  }, [step, isIdentityValid, isOrganizationValid, isWorkProfileValid]);

  // Stepper model for the layout (numeric contract).
  const layoutSteps = ONBOARDING_STEPS.map((stepMeta, idx) => ({
    id: idx + 1,
    label: stepMeta.label,
    completed: machine.steps[stepMeta.id].completed || machine.steps[stepMeta.id].skipped,
    current: machine.index === idx,
  }));

  const handleBack = () => dispatch({ type: "back" });

  const handleStepEdit = (targetIdx: number) => {
    const target = ONBOARDING_STEPS[targetIdx];
    if (target && isStepUnlocked(machine, target.id)) {
      dispatch({ type: "goto", step: target.id });
      if (target.id === "work-profile") setWorkProfilePanel(0);
    }
  };

  const finalizeOnboarding = async () => {
    setIsSubmitting(true);
    try {
      // Legacy persistence (Phase 2 replaces with server-side onboarding state).
      const provider = getDataProvider();
      const targetDomain = "/workspace";

      const existingProfile = await provider.profiles.get(userId);
      const profileFields = {
        name,
        email,
        role: role!,
        department: department!,
        industry: industry!,
        onboardedAt: new Date().toISOString(),
      };
      if (existingProfile) {
        await provider.profiles.update(userId, profileFields);
      } else {
        await provider.profiles.create({
          userId,
          tenantId,
          ...profileFields,
        });
      }

      await provider.audit.log({
        tenantId,
        actorId: userId,
        action: "onboarding_completed",
        entity: "user_profile",
        entityId: userId,
        metadata: { role, department, industry, primaryDomain: targetDomain },
      });

      router.push(nextPath ?? targetDomain);
    } catch (error) {
      console.error("[v0] Onboarding submission error:", error);
      setIsSubmitting(false);
    }
  };

  const handleContinue = async () => {
    if (!currentStepValid || isSubmitting) return;
    // Work-profile advances through its internal panels first.
    if (step === "work-profile" && workProfilePanel < WORK_PROFILE_PANELS.length - 1) {
      setWorkProfilePanel(workProfilePanel + 1);
      return;
    }

    setStepError(null);

    // Organization: create the tenant through the governed path (D2a direct
    // entry). Plugin-install entry carries `existingTenant` — confirm only.
    if (step === "organization" && !serverTenantId) {
      setIsSubmitting(true);
      try {
        const res = await fetch("/api/onboarding/tenant", {
          method: "POST",
          headers: { "content-type": "application/json", ...traceHeaders("POST") },
          body: JSON.stringify({
            name: tenant.trim(),
            slug:
              tenant
                .trim()
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, "-")
                .replace(/^-+|-+$/g, "")
                .slice(0, 40) || "org",
            email: email.trim(),
          }),
        });
        const payload: { error?: string; tenant?: { id: string } } = await res
          .json()
          .catch(() => ({}) as { error?: string });
        if (!res.ok || !payload?.tenant?.id) {
          setStepError(payload?.error || "Tenant creation failed. Please try again.");
          setIsSubmitting(false);
          return;
        }
        setServerTenantId(payload.tenant.id);
        dispatch({ type: "complete", step });
        await persistState({
          tenantId: payload.tenant.id,
          overrides: { [step]: { completed: true, skipped: false } },
        });
      } catch {
        setStepError("Tenant creation failed. Please try again.");
        setIsSubmitting(false);
        return;
      }
      setIsSubmitting(false);
    } else {
      dispatch({ type: "complete", step });
      if (step === "organization") {
        await persistState({
          tenantId: serverTenantId,
          overrides: { [step]: { completed: true, skipped: false } },
        });
      } else if (step === "work-profile") {
        await persistState({
          profile: {
            name,
            email,
            role: role ?? undefined,
            department: department ?? undefined,
            industry: industry ?? undefined,
          },
          overrides: { [step]: { completed: true, skipped: false } },
        });
      } else {
        await persistState({
          overrides: { [step]: { completed: true, skipped: false } },
        });
      }
    }

    if (isLast) {
      dispatch({ type: "submit" });
      await persistState({
        completed: true,
        overrides: { [step]: { completed: true, skipped: false } },
      });
      void finalizeOnboarding();
      return;
    }
    dispatch({ type: "next" });
  };

  const handleSkip = async () => {
    if (!meta.skippable) return;
    dispatch({ type: "skip", step });
    await persistState({
      overrides: { [step]: { completed: false, skipped: true } },
    });
    dispatch({ type: "next" });
  };

  if (!restored) {
    return (
      <div role="status" className="flex min-h-[40vh] items-center justify-center">
        <p className="text-sm text-muted-foreground">Restoring your onboarding progress…</p>
      </div>
    );
  }

  return (
    <OnboardingLayout
      steps={layoutSteps}
      currentStep={machine.index + 1}
      onBack={handleBack}
      onContinue={handleContinue}
      continueDisabled={!currentStepValid || isSubmitting}
      onSkip={meta.skippable ? handleSkip : undefined}
      onStepEdit={handleStepEdit}
    >
      {stepError && (
        <div className="mb-6 rounded-lg border border-destructive/50 bg-destructive/10 px-4 py-3">
          <p className="text-sm text-destructive">{stepError}</p>
        </div>
      )}

      {step === "identity" && (
        <IdentityStep
          name={name}
          email={email}
          onNameChange={setName}
          onEmailChange={setEmail}
          isValid={isIdentityValid}
        />
      )}

      {step === "organization" && (
        <OrganizationStep
          tenant={tenant}
          onTenantChange={setTenant}
          isValid={isOrganizationValid}
          existingTenant={existingTenant ?? serverTenantId}
        />
      )}

      {step === "work-profile" && (
        <>
          {WORK_PROFILE_PANELS[workProfilePanel] === "role" && (
            <RoleStep selectedRole={role} onRoleSelect={setRole} />
          )}
          {WORK_PROFILE_PANELS[workProfilePanel] === "department" && (
            <DepartmentStep selectedDepartment={department} onDepartmentSelect={setDepartment} />
          )}
          {WORK_PROFILE_PANELS[workProfilePanel] === "industry" && (
            <IndustryStep selectedIndustry={industry} onIndustrySelect={setIndustry} />
          )}
        </>
      )}

      {step === "connect" && (
        <ConnectStep
          onError={setStepError}
          onComplete={(connected, selected) => {
            setConnectedIds(connected);
            setStepError(null);
            dispatch({ type: "complete", step });
            void persistState({
              overrides: { [step]: { completed: true, skipped: false } },
              profile: {
                connectedConnectors: connected.join(","),
                selectedConnectors: selected.join(","),
              },
            });
            dispatch({ type: "next" });
          }}
        />
      )}
      {step === "discover" && (
        <DiscoverStep
          connectedIds={connectedIds}
          onError={setStepError}
          onComplete={() => {
            setStepError(null);
            dispatch({ type: "complete", step });
            void persistState({
              overrides: { [step]: { completed: true, skipped: false } },
            });
            dispatch({ type: "next" });
          }}
        />
      )}
      {step === "resolve" && (
        <div className="flex flex-col gap-6">
          <div>
            <h2 className="text-xl font-semibold">Resolve accounts and capabilities</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Existing account routes and governed capabilities will be reused before anything new
              is connected.
            </p>
          </div>
          <div className="rounded-lg border border-border bg-muted/30 px-4 py-3 text-sm text-muted-foreground">
            Capability resolution is staged for the connected estate. Continue to keep this decision
            explicit in the onboarding record.
          </div>
        </div>
      )}
      {step === "configure" && (
        <div className="space-y-8">
          <ConfigureStep
            department={department ?? undefined}
            initial={preferences}
            onComplete={(prefs) => {
              setPreferences(prefs);
              setStepError(null);
              dispatch({ type: "complete", step });
              void persistState({
                overrides: { [step]: { completed: true, skipped: false } },
                profile: {
                  governancePosture: prefs.governancePosture,
                  projectionDepth: prefs.projectionDepth,
                  primaryDomain: prefs.primaryDomain,
                },
              });
              dispatch({ type: "next" });
            }}
          />
          <div className="border-t border-border pt-6">
            <ConfirmStep
              name={name}
              tenant={existingTenant ?? serverTenantId ?? tenant}
              role={role}
              department={department}
              industry={industry}
              onEdit={handleStepEdit}
            />
          </div>
        </div>
      )}
      {step === "activate" && (
        <ActivateStep
          onComplete={() => {
            dispatch({ type: "complete", step });
            void persistState({
              overrides: { [step]: { completed: true, skipped: false } },
              profile: { activationRequested: true },
            });
            dispatch({ type: "next" });
          }}
        />
      )}
      {step === "hydration" && (
        <HydrationStep
          onError={setStepError}
          onComplete={(outcome) => {
            setStepError(null);
            setHydrationOutcome(outcome);
            dispatch({ type: "complete", step });
            void persistState({
              overrides: { [step]: { completed: true, skipped: false } },
              profile: {
                hydrationOutcome: outcome.honest,
                hydratedEntities: outcome.entitiesTotal ?? 0,
              },
            });
            dispatch({ type: "next" });
          }}
        />
      )}
      {step === "workspace-ready" && (
        <div className="flex flex-col gap-6">
          {isSubmitting ? (
            <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
              <Loader2 className="size-6 animate-spin text-primary" aria-hidden="true" />
              <p className="text-sm font-medium text-foreground">Launching your workspace…</p>
              <p className="text-xs text-muted-foreground">
                Finishing setup and opening the Workbench.
              </p>
            </div>
          ) : (
            <>
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-md border border-primary/40 bg-primary/10 text-primary">
                  <CheckCircle2 className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-xl font-semibold text-foreground">
                    Your common workbench is ready
                  </h2>
                  <p className="mt-2 text-sm text-muted-foreground">
                    The shared workspace is now the stable surface for governed work. Your
                    projection resolves continuously from your role, work, context, policy, and
                    capabilities.
                  </p>
                </div>
              </div>

              <div className="divide-y divide-border rounded-lg border border-border">
                {[
                  { label: "Organization", value: existingTenant ?? serverTenantId ?? tenant },
                  { label: "Role", value: ROLES.find((r) => r.id === role)?.name ?? "—" },
                  {
                    label: "Department",
                    value: DEPARTMENTS.find((d) => d.id === department)?.name ?? "—",
                  },
                  { label: "Industry", value: INDUSTRIES.find((i) => i.id === industry)?.name ?? "—" },
                  {
                    label: "Connected sources",
                    value:
                      connectedIds.length > 0
                        ? `${connectedIds.length} connected`
                        : "None connected yet",
                  },
                  {
                    label: "Business Context Spine",
                    value:
                      hydrationOutcome?.honest === "hydrated"
                        ? `${hydrationOutcome.entitiesTotal ?? 0} entities hydrated`
                        : hydrationOutcome?.honest === "partial"
                          ? `${hydrationOutcome.entitiesTotal ?? 0} entities so far — still syncing`
                          : "No entities yet — still awaiting sources",
                  },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center justify-between gap-4 px-4 py-3 text-sm"
                  >
                    <span className="text-muted-foreground">{row.label}</span>
                    <span className="font-medium text-foreground">{row.value || "—"}</span>
                  </div>
                ))}
              </div>

              <div className="rounded-lg border border-border bg-muted/30 px-4 py-3 text-sm text-muted-foreground">
                Business context, personal context, and memory remain separate while working from
                the same Spine.
              </div>
            </>
          )}
        </div>
      )}
    </OnboardingLayout>
  );
}
