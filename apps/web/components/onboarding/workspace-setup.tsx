"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { SharedConnectionsLink } from "@/components/platform/shared-connections-link";
import type { WorkProfile } from "@spineworkspace/workbench-config";
import { workProfileFromMetadata } from "@spineworkspace/workbench-config";
import { useConnectedEcosystem } from "@/lib/platform/connected-ecosystem-client";
import { ProviderAuthorizationPanel } from "@/components/connections/provider-authorization-panel";
import { WorkspaceInitialData } from "./workspace-initial-data";
import { OnboardingShell, type OnboardingShellStep } from "./onboarding-shell";
import { resolveDomainLabel } from "./discover-onboarding";

type Category = "product" | "services";
interface Profile {
  profile_id: string;
  primary_category: Category;
  industry?: string;
}
function readProfile(value: unknown): Profile | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const profile = value as Partial<Profile>;
  return typeof profile.profile_id === "string" &&
    Boolean(profile.profile_id.trim()) &&
    (profile.primary_category === "product" || profile.primary_category === "services")
    ? (profile as Profile)
    : null;
}

// Tenants provisioned before the Gateway stopped naming them after the sign-in
// address still carry an email as their name. An address is not an organization
// name, so leave the field empty and let the person answer the question.
function defaultOrganizationName(tenantName: string | null): string {
  const candidate = tenantName?.trim() ?? "";
  return candidate.includes("@") ? "" : candidate;
}

export function WorkspaceSetup({
  scope,
  nextPath,
  workProfile,
  tenantName,
  canManageProfile,
}: {
  scope: string;
  nextPath: string;
  workProfile: WorkProfile;
  tenantName: string | null;
  canManageProfile: boolean;
}) {
  const ecosystem = useConnectedEcosystem();
  const [step, setStep] = useState("profile");
  const [navigationReady, setNavigationReady] = useState(false);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [profileState, setProfileState] = useState<"loading" | "ready" | "error">("loading");
  const [category, setCategory] = useState<Category | "">("");
  const [organization, setOrganization] = useState(
    workProfile.organization ?? defaultOrganizationName(tenantName)
  );
  const [industry, setIndustry] = useState(workProfile.industry ?? "");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [showInlineProviders, setShowInlineProviders] = useState(false);
  const savingRef = useRef(false);
  const sequence = useRef(0);
  const lifecycle = useRef<AbortController | null>(null);
  useEffect(() => {
    const restore = () => {
      const hash = window.location.hash.replace("#setup-", "");
      if (["profile", "connection", "data"].includes(hash)) setStep(hash);
    };
    restore();
    setNavigationReady(true);
    window.addEventListener("hashchange", restore);
    return () => window.removeEventListener("hashchange", restore);
  }, []);
  const goTo = (next: string) => {
    setStep(next);
    window.history.replaceState(null, "", `#setup-${next}`);
  };

  const loadProfile = useCallback(async (signal: AbortSignal) => {
    const response = await fetch("/api/spine/organization/profile", {
      cache: "no-store",
      signal: AbortSignal.any([signal, AbortSignal.timeout(15000)]),
    });
    if (!response.ok) throw new Error("profile_unavailable");
    const data: unknown = await response.json();
    if (!data || typeof data !== "object" || !("profile" in data))
      throw new Error("invalid_profile");
    const raw = (data as { profile: unknown }).profile;
    const saved = readProfile(raw);
    if (raw !== null && !saved) throw new Error("invalid_profile");
    return saved;
  }, []);
  const refreshProfile = useCallback(
    async (signal: AbortSignal) => {
      const request = ++sequence.current;
      setProfileState("loading");
      try {
        const saved = await loadProfile(signal);
        if (signal.aborted || sequence.current !== request) return;
        setProfile(saved);
        setCategory(saved?.primary_category ?? "");
        if (saved?.industry) setIndustry(saved.industry);
        setProfileState("ready");
      } catch {
        if (!signal.aborted && sequence.current === request) {
          setProfile(null);
          setProfileState("error");
        }
      }
    },
    [loadProfile]
  );
  useEffect(() => {
    const controller = new AbortController();
    lifecycle.current = controller;
    void refreshProfile(controller.signal);
    return () => {
      controller.abort();
      sequence.current++;
    };
  }, [refreshProfile]);

  const saveProfile = async (event: FormEvent) => {
    event.preventDefault();
    if (!category || !canManageProfile || savingRef.current || !lifecycle.current) return;
    const signal = lifecycle.current.signal;
    savingRef.current = true;
    setSaving(true);
    setMessage(null);
    try {
      const response = await fetch("/api/onboarding/start-workspace", {
        method: "POST",
        headers: { "content-type": "application/json" },
        signal: AbortSignal.any([signal, AbortSignal.timeout(30000)]),
        body: JSON.stringify({
          role: workProfile.role,
          entryDomain: workProfile.projectionId,
          organization: organization.trim(),
          ...(industry.trim() ? { industry: industry.trim() } : {}),
          operatingProfile: {
            primary_category: category,
            active_categories: [category],
            ...(industry.trim() ? { industry: industry.trim() } : {}),
          },
        }),
      });
      if (response.status === 401 || response.status === 403) throw new Error("permission");
      if (!response.ok) throw new Error("save");
      const receipt: unknown = await response.json();
      const confirmed = workProfileFromMetadata({
        work_profile:
          receipt && typeof receipt === "object" && "workProfile" in receipt
            ? receipt.workProfile
            : null,
      });
      if (
        confirmed?.role !== workProfile.role ||
        confirmed.projectionId !== workProfile.projectionId ||
        confirmed.organization !== organization.trim() ||
        (industry.trim() && confirmed.industry !== industry.trim())
      )
        throw new Error("readback");
      const saved = await loadProfile(signal);
      if (!saved || saved.primary_category !== category) throw new Error("readback");
      if (!signal.aborted) {
        setProfile(saved);
        setProfileState("ready");
        setMessage("Business profile saved and checked. Next, connect a source.");
      }
    } catch (error) {
      if (!signal.aborted)
        setMessage(
          error instanceof Error && error.message === "permission"
            ? "Your session cannot save this profile. An organization owner or admin can complete this step."
            : "We couldn't confirm that your profile was saved. Your answers are still here; try again."
        );
    } finally {
      savingRef.current = false;
      if (!signal.aborted) setSaving(false);
    }
  };
  const estate = ecosystem.data?.estate;
  const observed = !ecosystem.loading && !ecosystem.error && Boolean(estate);
  const verified = observed && estate?.bindings.some((binding) => binding.status === "verified");
  const connectedProviderCount = observed ? (estate?.providers?.length ?? 0) : 0;
  const verifiedBindingCount = observed
    ? (estate?.bindings.filter((binding) => binding.status === "verified").length ?? 0)
    : 0;
  const setupSteps: OnboardingShellStep[] = (
    [
      ["profile", "Business profile"],
      ["connection", "Connect a source"],
      ["data", "First data"],
    ] as const
  ).map(([id, label]) => ({
    id,
    label,
    disabled: !navigationReady,
    onSelect: () => goTo(id),
    status: step === id ? "current" : id === "profile" && profile ? "complete" : id === "connection" && verified ? "complete" : "upcoming",
  }));
  const setupContext =
    step === "connection"
      ? {
          title: "How a source connects",
          points: [
            "Provider sign-in stays in the Integration Console.",
            "This workbench does not ask for a connector password.",
            "A verified connection still needs a first-data check.",
          ],
        }
      : step === "data"
        ? {
            title: "What first data means",
            points: [
              "A connection is not the same as records in the workbench.",
              "The check uses the source you authorized.",
              "You can open the workbench and finish this later.",
            ],
          }
        : {
            title: "What this profile changes",
            points: [
              "Organization and product or services set the workbench context.",
              "It does not create account records.",
              "An owner or admin saves the shared profile. Members can continue.",
            ],
          };
  return (
    <OnboardingShell
      frame="embedded"
      steps={setupSteps}
      title="Bring your workspace to life"
      lede={`${resolveDomainLabel(workProfile.projectionId)}. Your account is ready. These three steps bring business context and tools into the workbench.`}
      contextTitle={setupContext.title}
      contextPoints={setupContext.points}
    >
      <section
        hidden={step !== "profile"}
        id="setup-profile"
        aria-labelledby="setup-profile-title"
        className="space-y-4 rounded-2xl border bg-card p-5 sm:p-7"
      >
        <p className="text-xs font-medium text-muted-foreground">
          Step 1 ·{" "}
          {profileState === "loading"
            ? "Checking"
            : profileState === "error"
              ? "Unable to check"
              : profile
                ? "Saved"
                : "Not set up"}
        </p>
        <h2 id="setup-profile-title" className="text-lg font-semibold">
          Tell us about your business
        </h2>
        <p className="text-sm text-muted-foreground">
          This gives your team's goals and measures the right business context. It does not add
          account records.
        </p>
        {profileState === "error" ? (
          <div className="space-y-3">
            <p role="alert" className="text-sm">
              We couldn't load your business profile.
            </p>
            <button
              className="min-h-11 rounded-lg border px-4 text-sm"
              onClick={() => lifecycle.current && void refreshProfile(lifecycle.current.signal)}
            >
              Retry profile check
            </button>
          </div>
        ) : profileState === "loading" ? (
          <p role="status" className="text-sm">
            Checking your saved profile…
          </p>
        ) : !canManageProfile ? (
          <p className="text-sm text-muted-foreground">
            {profile
              ? "Your organization has a saved business profile."
              : "Ask your organization owner or admin to set the business profile. You can continue to the connection step."}
          </p>
        ) : (
          <form onSubmit={saveProfile} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-2 text-sm font-medium">
                <span>Organization name</span>
                <input
                  required
                  maxLength={120}
                  value={organization}
                  onChange={(event) => setOrganization(event.target.value)}
                  className="min-h-12 w-full rounded-lg border bg-background px-3 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </label>
              <label className="space-y-2 text-sm font-medium">
                <span>Industry (optional)</span>
                <input
                  maxLength={80}
                  value={industry}
                  onChange={(event) => setIndustry(event.target.value)}
                  className="min-h-12 w-full rounded-lg border bg-background px-3 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </label>
            </div>
            <fieldset className="space-y-2">
              <legend className="text-sm font-medium">How does your business deliver value?</legend>
              <div className="grid gap-3 sm:grid-cols-2">
                {(
                  [
                    ["product", "Product or software"],
                    ["services", "Services or consulting"],
                  ] as const
                ).map(([value, label]) => (
                  <label
                    key={value}
                    className="flex min-h-14 cursor-pointer items-center gap-3 rounded-lg border p-3 text-sm"
                  >
                    <input
                      type="radio"
                      name="business-model"
                      value={value}
                      checked={category === value}
                      onChange={() => setCategory(value)}
                      required
                    />
                    {label}
                  </label>
                ))}
              </div>
            </fieldset>
            <button
              disabled={saving || !category || !organization.trim()}
              className="min-h-11 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground disabled:opacity-50"
            >
              {saving ? "Saving and checking…" : "Save business profile"}
            </button>
            {message && (
              <p role="status" className="text-sm">
                {message}
              </p>
            )}
          </form>
        )}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
          <p className="text-xs text-muted-foreground">Your setup resumes from saved data.</p>
          <button
            type="button"
            onClick={() => goTo("connection")}
            className="min-h-11 rounded-lg border px-4 text-sm font-medium"
          >
            {profile ? "Continue to connections" : "Set up connections first"}
          </button>
        </div>
      </section>
      <section
        hidden={step !== "connection"}
        id="setup-connection"
        aria-labelledby="setup-connection-title"
        className="space-y-4 rounded-2xl border bg-card p-5 sm:p-7"
      >
        <p className="text-xs font-medium text-muted-foreground">
          Step 2 ·{" "}
          {ecosystem.loading
            ? "Checking"
            : !observed
              ? "Unable to check"
              : verified
                ? "Connection verified"
                : "Not connected"}
        </p>
        <h2 id="setup-connection-title" className="text-lg font-semibold">
          Connect a source for your work
        </h2>
        <p className="text-sm text-muted-foreground">
          Open the Integration Console to browse your tools, connect your own accounts, and review
          permissions. You can also connect hosts such as ChatGPT or Claude from the Console.
        </p>
        <a
          href="/auth/platform?target=marketplace"
          className="inline-flex min-h-11 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground"
        >
          Browse tools and connect your accounts
        </a>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => ecosystem.refetch()}
            className="min-h-11 rounded-lg border px-4 text-sm font-medium"
          >
            Check connection
          </button>
          <button
            type="button"
            onClick={() => setShowInlineProviders((open) => !open)}
            className="min-h-11 rounded-lg border px-4 text-sm font-medium"
          >
            {showInlineProviders ? "Hide provider authorization" : "Authorize SaaS providers inline"}
          </button>
          <Link
            href={`/onboarding/connect?next=${encodeURIComponent(nextPath)}`}
            className="inline-flex min-h-11 items-center rounded-lg border px-4 text-sm font-medium"
          >
            Guided host & app onboarding
          </Link>
        </div>
        <p role="status" className="text-sm">
          {ecosystem.loading
            ? "Checking your connections…"
            : !observed
              ? "Connection status is unavailable. Check again after setup."
              : verified
                ? "A connection is verified. Check your first data before relying on dashboard metrics."
                : "No verified connection has been reported yet."}
        </p>
        {observed ? (
          <div className="rounded-lg border border-border bg-muted/30 px-4 py-3 text-xs text-muted-foreground">
            Observed estate: {connectedProviderCount} provider{connectedProviderCount === 1 ? "" : "s"}, {verifiedBindingCount} verified host binding{verifiedBindingCount === 1 ? "" : "s"}.{" "}
            <Link href="/platform/connector-marketplace" className="text-primary underline underline-offset-4">
              In-app Connector Marketplace
            </Link>{" "}
            ·{" "}
            <SharedConnectionsLink className="text-primary underline underline-offset-4">
              In-app Integration Manager
            </SharedConnectionsLink>
          </div>
        ) : null}
        {showInlineProviders ? (
          <div className="rounded-xl border border-border bg-background p-4">
            <ProviderAuthorizationPanel browseCatalog />
          </div>
        ) : null}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
          <Link
            href="/auth/platform?target=connections"
            className="inline-flex min-h-11 items-center text-sm text-primary underline underline-offset-4"
          >
            Review existing connections
          </Link>
          <button
            type="button"
            onClick={() => goTo("data")}
            className="min-h-11 rounded-lg border px-4 text-sm font-medium"
          >
            Check first data
          </button>
        </div>
      </section>
      {step === "data" && (
        <WorkspaceInitialData scope={scope} nextPath={nextPath} presentation="setup" />
      )}
      <Link
        href={nextPath}
        className="inline-flex min-h-11 items-center text-sm font-medium text-primary underline underline-offset-4"
      >
        Explore the workbench and finish setup later
      </Link>
    </OnboardingShell>
  );
}
