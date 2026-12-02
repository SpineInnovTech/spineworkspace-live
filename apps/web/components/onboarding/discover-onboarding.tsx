"use client";

/** Identity → durable work profile → authorized workspace. */
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ACCOUNT_SUCCESS_RESPONSIBILITIES,
  ROLE_PROJECTION_QUESTIONS,
  WORK_ROLE_OPTIONS,
  isAccountSuccessProjection,
  workProfileFromMetadata,
  safeWorkspacePath,
  estateProjectionIdForLabel,
  WORK_PROJECTIONS,
  CANONICAL_SOLUTION_ENTRIES,
  resolveSolutionEntry,
  resolveOperationalProjection,
  type WorkProfile,
  type WorkRole,
} from "@spineworkspace/workbench-config";
import { domainFromWorkspaceEntryPath } from "@/lib/auth/marketing-entry";
import { onboardingHandoffPath } from "@/lib/auth/handoff-destinations";
import { Button } from "@/components/ui/button";
import { OnboardingShell, type OnboardingShellStep } from "./onboarding-shell";
import { Loader2, ArrowRight, Building2 } from "lucide-react";

interface RoleResponse {
  availableWorkRoles?: WorkRole[];
  workProfile?: WorkProfile | null;
  tenantName?: string | null;
}

export interface DiscoverOnboardingProps {
  nextPath?: string | null;
  entryDomain?: string | null;
  startSetup?: boolean;
}

const BASE_ROLE_BY_PROJECTION: Record<string, WorkRole> = {
  "account-success": "cs-manager",
  "technical-account-success": "tam",
  sales: "sales-rep",
  revops: "revops",
  marketing: "marketing",
  content: "content",
  service: "service",
  support: "support",
  productengineering: "engineering",
  product: "product",
  finance: "finance",
  humanresources: "hr",
  legal: "legal",
  founderops: "founder",
  operations: "operations",
  ops: "ops",
  personal: "personal",
};

const HYPHENATED_SOLUTION_ALIASES: Record<string, string> = {
  "human-resources": "humanresources",
  "product-engineering": "productengineering",
  "founder-ops": "founderops",
};

export const DOMAIN_TO_DEFAULT_ROLE: Record<string, WorkRole> = {
  ...Object.fromEntries(
    CANONICAL_SOLUTION_ENTRIES.flatMap((entry) => {
      const defaultRole = BASE_ROLE_BY_PROJECTION[entry.operationalProjection];
      if (!defaultRole) return [];
      const keys = [
        entry.publicSolutionSlug,
        entry.operationalProjection,
        ...entry.approvedHostnameAliases,
      ];
      return keys.map((key) => [key, defaultRole]);
    })
  ),
  "human-resources": "hr",
  "product-engineering": "engineering",
  "founder-ops": "founder",
  founder: "founder",
  ops: "ops",
};

export function resolveDomainLabel(domain: string): string {
  const normalized = domain.trim().toLowerCase();
  const canonical =
    HYPHENATED_SOLUTION_ALIASES[normalized] ||
    resolveOperationalProjection(domain) ||
    estateProjectionIdForLabel(domain) ||
    domain;
  const entry = resolveSolutionEntry(domain) || resolveSolutionEntry(canonical);
  if (entry?.title) {
    return entry.title.replace(" & ", " ");
  }
  const proj = WORK_PROJECTIONS.find((p) => p.projectionId === canonical || p.label === canonical);
  if (proj?.title) return proj.title;
  return domain.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

class EntryError extends Error {}

function entryTitle(phase: "finding" | "choosing" | "responsibility" | "preparing" | "opening" | "error"): string {
  if (phase === "choosing") return "Where would you like to work?";
  if (phase === "responsibility") return "What are you responsible for?";
  if (phase === "error") return "Let's get you in";
  if (phase === "opening") return "Opening your workbench…";
  return "Preparing your workbench";
}

function entryContext(phase: "finding" | "choosing" | "responsibility" | "preparing" | "opening" | "error"): {
  title: string;
  points: string[];
} {
  if (phase === "responsibility") {
    return {
      title: "What this choice does",
      points: [
        "It opens the Account Success workbench that matches your responsibility.",
        "It does not grant access you do not already have.",
        "Your organization and how the business delivers value come next.",
      ],
    };
  }
  if (phase === "choosing") {
    return {
      title: "What this choice does",
      points: [
        "You pick a workbench your account is already allowed to open.",
        "The choice does not create a second organization.",
        "A saved profile can still resume setup later.",
      ],
    };
  }
  if (phase === "error") {
    return {
      title: "What is saved",
      points: [
        "This step is not finished until the workspace check succeeds.",
        "Try again with the same account.",
        "Sign in again if the session is no longer valid.",
      ],
    };
  }
  if (phase === "opening") {
    return {
      title: "What happens next",
      points: [
        "A new workspace continues with the business profile.",
        "Connecting a source is a separate choice.",
        "You can leave and resume. Nothing connects on its own.",
      ],
    };
  }
  return {
    title: "What we are checking",
    points: [
      "Which workspace this account can open.",
      "Whether a work profile is already saved.",
      "Where to resume if setup is still open.",
    ],
  };
}

/** First-run users finish on the existing workspace setup. A saved profile stays on its workbench. */
function setupDestination(next: string, startSetup: boolean): string {
  if (!startSetup || next.startsWith("/workspace/setup")) return next;
  return `/workspace/setup?${new URLSearchParams({ next })}`;
}

export function DiscoverOnboarding({
  nextPath,
  entryDomain: initialEntryDomain,
  startSetup = false,
}: DiscoverOnboardingProps) {
  const router = useRouter();
  const search = useSearchParams();
  const queryDomain =
    search?.get("solution") || search?.get("entry_domain") || search?.get("domain");
  const [selectedDomain, setSelectedDomain] = useState<string | null>(null);
  const [availableDomains, setAvailableDomains] = useState<string[]>([]);
  const explicitDomain =
    domainFromWorkspaceEntryPath(nextPath) || initialEntryDomain || queryDomain || selectedDomain;
  const [phase, setPhase] = useState<
    "finding" | "choosing" | "responsibility" | "preparing" | "opening" | "error"
  >("finding");
  const [responsibilities, setResponsibilities] = useState<
    (typeof ACCOUNT_SUCCESS_RESPONSIBILITIES)[number][]
  >([]);
  const [domainLabel, setDomainLabel] = useState(
    explicitDomain ? resolveDomainLabel(explicitDomain) : ""
  );
  const [tenantName, setTenantName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [destination, setDestination] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);
  const sequence = useRef(0);
  const signInHref = `/login?${new URLSearchParams({
    next: (onboardingHandoffPath(nextPath) ?? safeWorkspacePath(nextPath)) || "/workspace/my-work",
    ...(explicitDomain ? { entry_domain: explicitDomain } : {}),
  })}`;

  const prepare = useCallback(
    async (signal: AbortSignal, current: number) => {
      const active = () => !signal.aborted && current === sequence.current;
      setPhase("finding");
      setError(null);
      setDestination(null);
      try {
        const response = await fetch("/api/onboarding/start-workspace?mode=entry", {
          cache: "no-store",
          signal,
        });
        if (!active()) return;
        if (response.status === 401) {
          router.replace(signInHref);
          return;
        }
        if (response.status === 409)
          throw new EntryError("Choose your workspace to continue. Sign in again to select it.");
        if (!response.ok)
          throw new EntryError("We couldn't prepare your workspace. Try again in a moment.");
        const data = (await response.json()) as RoleResponse;
        if (!active()) return;
        const existing = workProfileFromMetadata({ work_profile: data.workProfile });
        const permitted = WORK_ROLE_OPTIONS.filter((option) =>
          data.availableWorkRoles?.includes(option.role)
        );
        const domains = [...new Set(permitted.map((option) => option.projectionId))];
        setTenantName(data.tenantName ?? null);
        // Known entry and saved profiles remain automatic. A generic first visit
        // uses the sole authorized domain or lets the user choose once.
        const preferredDomain =
          explicitDomain || existing?.projectionId || (domains.length === 1 ? domains[0] : null);
        if (!preferredDomain) {
          if (!domains.length)
            throw new EntryError(
              "This account doesn't have access to a workbench. Sign in with an authorized account."
            );
          setAvailableDomains(domains);
          setPhase("choosing");
          return;
        }
        const raw = preferredDomain.trim().toLowerCase();
        const canonical =
          HYPHENATED_SOLUTION_ALIASES[raw] ||
          resolveOperationalProjection(raw) ||
          estateProjectionIdForLabel(raw) ||
          raw;
        const sameProfile =
          existing?.projectionId === canonical &&
          permitted.some((option) => option.role === existing.role);
        if (isAccountSuccessProjection(canonical) && !sameProfile) {
          const choices = ACCOUNT_SUCCESS_RESPONSIBILITIES.filter((item) =>
            permitted.some((option) => option.role === item.workRole)
          );
          if (!choices.length) {
            throw new EntryError(
              "This account doesn't have access to this workbench. Sign in with an authorized account."
            );
          }
          setResponsibilities(choices);
          setPhase("responsibility");
          return;
        }
        const role = sameProfile
          ? existing.role
          : permitted.find((option) => option.role === DOMAIN_TO_DEFAULT_ROLE[canonical])?.role ||
            permitted.find((option) => option.projectionId === canonical)?.role;
        setDomainLabel(resolveDomainLabel(canonical));
        if (!role)
          throw new EntryError(
            "This account doesn't have access to this workbench. Sign in with an authorized account."
          );
        const fallback =
          canonical === "personal"
            ? "/workspace/personal/notes"
            : `/workspace/work/${canonical}/${resolveSolutionEntry(canonical)?.defaultView ?? "dashboard"}`;
        const safeNext = onboardingHandoffPath(nextPath) ?? safeWorkspacePath(nextPath);
        const requestedDomain = domainFromWorkspaceEntryPath(safeNext);
        const next =
          safeNext && (!requestedDomain || requestedDomain === canonical) ? safeNext : fallback;
        setPhase("preparing");
        if (!sameProfile) {
          const saved = await fetch("/api/onboarding/start-workspace", {
            method: "POST",
            headers: { "content-type": "application/json" },
            signal,
            // Unknown industry/model remain unset. Carry forward existing context
            // because the Gateway replaces the personal work profile on updates.
            body: JSON.stringify({
              role,
              entryDomain: canonical,
              ...(existing?.industry ? { industry: existing.industry } : {}),
              ...(existing?.organization ? { organization: existing.organization } : {}),
            }),
          });
          if (!active()) return;
          if (saved.status === 401) {
            router.replace(signInHref);
            return;
          }
          const result = (await saved.json().catch(() => null)) as {
            workProfile?: WorkProfile;
          } | null;
          const profile = workProfileFromMetadata({ work_profile: result?.workProfile });
          if (!saved.ok || profile?.role !== role || profile.projectionId !== canonical)
            throw new EntryError("We couldn't save your workspace. Try again to continue.");
        }
        // Refresh signed progress for both first entry and returning users. This
        // also repairs an expired cookie without resaving their preferences.
        const progress = await fetch("/api/onboarding/state", { cache: "no-store", signal });
        if (!active()) return;
        if (progress.status === 401) {
          router.replace(signInHref);
          return;
        }
        const result = (await progress.json().catch(() => null)) as {
          state?: { profileReady?: boolean; profile?: { department?: string } };
        } | null;
        if (
          !progress.ok ||
          !result?.state?.profileReady ||
          result.state.profile?.department !== canonical
        )
          throw new EntryError("We couldn't verify workspace access. Try again or sign in again.");
        if (!active()) return;
        const destination = setupDestination(next, startSetup);
        setDestination(destination);
        setPhase("opening");
        router.replace(destination);
      } catch (failure) {
        if (!active()) return;
        setError(
          failure instanceof EntryError
            ? failure.message
            : "We couldn't reach your workspace. Check your connection and try again."
        );
        setPhase("error");
      }
    },
    [explicitDomain, nextPath, router, signInHref, startSetup]
  );

  useEffect(() => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30000);
    const current = ++sequence.current;
    void prepare(controller.signal, current).finally(() => clearTimeout(timeout));
    const timedOut = () => {
      if (current === sequence.current) {
        setError("This is taking longer than expected. Try again to continue.");
        setPhase("error");
      }
    };
    controller.signal.addEventListener("abort", timedOut);
    return () => {
      sequence.current++;
      controller.signal.removeEventListener("abort", timedOut);
      clearTimeout(timeout);
      controller.abort();
    };
  }, [prepare, retry]);

  const openingSetup = phase === "opening" && Boolean(destination?.startsWith("/workspace/setup"));
  const entrySteps: OnboardingShellStep[] = [
    {
      id: "workbench",
      label: "Your workbench",
      status: phase === "opening" ? "complete" : "current",
    },
    {
      id: "profile",
      label: "Business profile",
      status: openingSetup ? "current" : "upcoming",
    },
    { id: "source", label: "A source you choose", status: "upcoming" },
  ];
  const context = entryContext(phase);

  return (
    <OnboardingShell
      frame="entry"
      steps={entrySteps}
      title={entryTitle(phase)}
      lede={domainLabel || "Your workspace"}
      contextTitle={context.title}
      contextPoints={context.points}
      busy={phase === "finding" || phase === "preparing"}
      footer={
        <>
          {destination ? (
            <a
              href={destination}
              className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-primary underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              Open workbench <ArrowRight className="size-4" aria-hidden="true" />
            </a>
          ) : null}
          <a
            href={`/onboarding/connect?next=${encodeURIComponent(destination || (onboardingHandoffPath(nextPath) ?? safeWorkspacePath(nextPath)) || "/workspace/my-work")}`}
            className="mt-4 block min-h-11 text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Open full onboarding and integrations setup
          </a>
        </>
      }
    >
          {tenantName ? (
            <p className="mb-4 flex items-center gap-2 text-sm text-muted-foreground">
              <Building2 className="size-4" aria-hidden="true" />
              {tenantName}
            </p>
          ) : null}
          {phase === "responsibility" ? (
            <div className="mt-6 grid gap-2">
              <ul className="mb-2 space-y-1 text-sm text-[#526479] dark:text-slate-400">
                {ROLE_PROJECTION_QUESTIONS.map((question) => (
                  <li key={question}>{question}</li>
                ))}
              </ul>
              {responsibilities.map((item) => (
                <Button
                  key={item.id}
                  variant="outline"
                  className="min-h-11 justify-between"
                  onClick={() => {
                    setPhase("preparing");
                    const projectionId = item.projectionId;
                    const fallback = `/workspace/work/${projectionId}/${resolveSolutionEntry(projectionId)?.defaultView ?? "dashboard"}`;
                    const safeNext = onboardingHandoffPath(nextPath) ?? safeWorkspacePath(nextPath);
                    const requestedDomain = domainFromWorkspaceEntryPath(safeNext);
                    const next =
                      safeNext && (!requestedDomain || requestedDomain === projectionId)
                        ? safeNext
                        : fallback;
                    void (async () => {
                      try {
                        const saved = await fetch("/api/onboarding/start-workspace", {
                          method: "POST",
                          headers: { "content-type": "application/json" },
                          body: JSON.stringify({
                            role: item.workRole,
                            entryDomain: projectionId,
                            responsibility: item.id,
                          }),
                        });
                        if (saved.status === 401) {
                          router.replace(signInHref);
                          return;
                        }
                        const result = (await saved.json().catch(() => null)) as {
                          workProfile?: WorkProfile;
                        } | null;
                        const profile = workProfileFromMetadata({ work_profile: result?.workProfile });
                        if (
                          !saved.ok ||
                          profile?.role !== item.workRole ||
                          profile.projectionId !== projectionId ||
                          profile.responsibility !== item.id
                        ) {
                          throw new EntryError("We couldn't save your workspace. Try again to continue.");
                        }
                        const progress = await fetch("/api/onboarding/state", { cache: "no-store" });
                        if (progress.status === 401) {
                          router.replace(signInHref);
                          return;
                        }
                        const confirmed = (await progress.json().catch(() => null)) as {
                          state?: { profileReady?: boolean; profile?: { department?: string } };
                        } | null;
                        if (
                          !progress.ok ||
                          !confirmed?.state?.profileReady ||
                          confirmed.state.profile?.department !== projectionId
                        ) {
                          throw new EntryError(
                            "We couldn't verify workspace access. Try again or sign in again."
                          );
                        }
                        const destination = setupDestination(next, startSetup);
                        setDestination(destination);
                        setPhase("opening");
                        router.replace(destination);
                      } catch (failure) {
                        setError(
                          failure instanceof EntryError
                            ? failure.message
                            : "We couldn't reach your workspace. Check your connection and try again."
                        );
                        setPhase("error");
                      }
                    })();
                  }}
                >
                  {item.label}
                  <ArrowRight className="size-4" aria-hidden />
                </Button>
              ))}
            </div>
          ) : phase === "choosing" ? (
            <div className="mt-6 grid gap-2" aria-label="Available workbenches">
              {availableDomains.map((domain) => (
                <Button
                  key={domain}
                  variant="outline"
                  className="min-h-11 justify-between"
                  onClick={() => setSelectedDomain(domain)}
                >
                  {resolveDomainLabel(domain)}
                  <ArrowRight className="size-4" aria-hidden />
                </Button>
              ))}
            </div>
          ) : phase === "error" ? (
            <div className="mt-7 space-y-5">
              <p
                role="alert"
                className="text-sm leading-relaxed text-[#526479] dark:text-slate-400"
              >
                {error}
              </p>
              <Button className="w-full" onClick={() => setRetry((value) => value + 1)}>
                Try again
              </Button>
              <a
                href={signInHref}
                className="block text-center text-sm text-primary underline underline-offset-4"
              >
                Sign in again
              </a>
            </div>
          ) : (
            <div
              className="mt-8 flex items-center gap-3 text-sm text-[#526479] dark:text-slate-400"
              role="status"
              aria-live="polite"
            >
              <Loader2
                className="size-4 shrink-0 animate-spin text-primary motion-reduce:animate-none"
                aria-hidden="true"
              />
              <span>
                {phase === "finding"
                  ? "Finding your workspace…"
                  : phase === "preparing"
                    ? "Preparing your workbench…"
                    : "Taking you to your work…"}
              </span>
            </div>
          )}
    </OnboardingShell>
  );
}
