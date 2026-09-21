"use client";

import { useMemo, useReducer, useState } from "react";
import { useRouter } from "next/navigation";
import { getDataProvider } from "@/lib/data";
import { traceHeaders } from "@/lib/trace";
import {
  createOnboardingState,
  currentStepId,
  isStepUnlocked,
  onboardingReducer,
} from "@/lib/onboarding/state-machine";
import { ONBOARDING_STEPS, onboardingStepMeta } from "@/lib/onboarding/steps";
import { OnboardingLayout } from "./layout";
import {
  IdentityStep,
  OrganizationStep,
  RoleStep,
  DepartmentStep,
  IndustryStep,
  ConfirmStep,
} from "./steps";
import { ConnectStep } from "./connect-step";
import { DiscoverStep } from "./discover-step";
import { ConfigureStep, type ConfigurePreferences } from "./configure-step";
import { ActivateStep } from "./activate-step";
import { HydrationStep } from "./hydration-step";
import { ProjectionsStep } from "./projections-step";
import type { Department, Industry, Role } from "@/lib/data/types";

interface OnboardingContainerProps {
  userId: string;
  tenantId: string;
  initialName?: string;
  initialEmail?: string;
  /** Plugin-install / SSO entry: tenant already provisioned — confirm, not create. */
  existingTenant?: string | null;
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
}: OnboardingContainerProps) {
  const router = useRouter();
  const [machine, dispatch] = useReducer(onboardingReducer, undefined, createOnboardingState);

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
  const isLast = step === "projections";

  // Internal sub-index for the work-profile panels
  const [workProfilePanel, setWorkProfilePanel] = useState(0);
  const [serverTenantId, setServerTenantId] = useState<string | null>(existingTenant ?? null);
  const [stepError, setStepError] = useState<string | null>(null);
  const [connectedIds, setConnectedIds] = useState<string[]>([]);
  const [preferences, setPreferences] = useState<ConfigurePreferences | null>(null);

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

  function getDomainRouteForRole(role: Role | null): string {
    switch (role) {
      case "founder":
        return "/founder";
      case "sales-rep":
      case "sales-manager":
        return "/sales";
      case "revops":
        return "/revops";
      case "cs-manager":
      case "support":
        return "/customer-success";
      case "marketing":
        return "/marketing";
      case "finance":
        return "/finance";
      case "operations":
        return "/operations";
      case "product":
        return "/products";
      case "engineering":
        return "/engineering";
      case "admin":
        return "/admin";
      case "hr":
      case "legal":
      default:
        return "/workspace";
    }
  }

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

      router.push(targetDomain);
    } catch (error) {
      console.error("[v0] Onboarding submission error:", error);
      setIsSubmitting(false);
    }
  };

  const handleContinue = async () => {
    if (!currentStepValid || isSubmitting) return;
    // The projections step owns its own completion ("Enter Workspace") —
    // submitting from both paths would double-run finalize.
    if (step === "projections") return;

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
          body: JSON.stringify({ name: tenant.trim(), email: email.trim() }),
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
              Existing account routes and governed capabilities will be reused before anything new is connected.
            </p>
          </div>
          <div className="rounded-lg border border-border bg-muted/30 px-4 py-3 text-sm text-muted-foreground">
            Capability resolution is staged for the connected estate. Continue to keep this decision explicit in the onboarding record.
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
          <div>
            <h2 className="text-xl font-semibold">Your common workbench is ready</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              The shared workspace is now the stable surface for governed work. The next step compiles the projections for your role.
            </p>
          </div>
          <div className="rounded-lg border border-border bg-muted/30 px-4 py-3 text-sm text-muted-foreground">
            Business context, personal context, and memory remain separate while working from the same Spine.
          </div>
        </div>
      )}
      {step === "projections" && (
        <ProjectionsStep
          onError={setStepError}
          onComplete={() => {
            setStepError(null);
            dispatch({ type: "complete", step });
            void persistState({
              overrides: { [step]: { completed: true, skipped: false } },
            });
            dispatch({ type: "submit" });
            void finalizeOnboarding();
          }}
        />
      )}
    </OnboardingLayout>
  );
}
