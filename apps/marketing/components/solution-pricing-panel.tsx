"use client";

import { useId, useMemo, useState } from "react";
import { ArrowRight, Check, ChevronDown, Shield, Zap } from "lucide-react";
import Link from "@/components/marketing-link";
import {
  calculateWorkspaceEstimate,
} from "@spineworkspace/workbench-config";

import { apexMarketingUrl } from "@/lib/marketing-apex-url";
import { lensSignInUrl, lensSignUpUrl } from "@/lib/workspace-lenses";
import { MagicCard } from "@/components/ui/magic-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type SolutionPricingPanelProps = {
  solutionName: string;
  workflowParam: string;
  hostLabel?: string;
};

const DOMAIN_SYSTEMS_MAP: Record<string, string[]> = {
  "account-success": ["Salesforce", "HubSpot", "Zendesk", "Stripe", "Jira", "Slack", "Gainsight", "Intercom"],
  "technical-account-success": ["Jira", "GitHub", "PagerDuty", "Datadog", "Zendesk", "Salesforce", "CloudWatch", "Slack"],
  sales: ["Salesforce", "HubSpot", "Gong", "Outreach", "DocuSign", "Stripe", "LinkedIn Sales Nav", "Slack"],
  revops: ["Salesforce", "HubSpot", "Stripe", "Chargebee", "NetSuite", "Looker", "BigQuery", "Snowflake"],
  marketing: ["HubSpot", "Google Ads", "Marketo", "Google Analytics", "LinkedIn Ads", "Webflow", "Segment", "Slack"],
  content: ["Webflow", "WordPress", "Notion", "Google Docs", "Figma", "Contentful", "GitHub", "Slack"],
  service: ["Asana", "Monday.com", "Jira", "Harvest", "Google Workspace", "Slack", "DocuSign", "Stripe"],
  support: ["Zendesk", "Intercom", "Freshdesk", "Jira Service Desk", "Salesforce Service Cloud", "Slack", "PagerDuty", "Discord"],
  productengineering: ["GitHub", "GitLab", "Jira", "Linear", "Sentry", "Datadog", "Figma", "AWS"],
  finance: ["QuickBooks", "NetSuite", "Stripe", "Xero", "Brex", "Bill.com", "Carta", "Gusto"],
  humanresources: ["Workday", "Gusto", "BambooHR", "Greenhouse", "Lever", "Rippling", "Slack", "CultureAmp"],
  legal: ["Ironclad", "DocuSign", "Carta", "Google Drive", "SharePoint", "Salesforce", "OneTrust", "Slack"],
  founderops: ["Stripe", "QuickBooks", "Google Workspace", "GitHub", "Slack", "Notion", "Brex", "Carta"],
  operations: ["Jira", "Salesforce", "Stripe", "Slack", "Zendesk", "Google Workspace", "NetSuite", "GitHub"],
};

export function SolutionPricingPanel({
  solutionName,
  workflowParam,
  hostLabel,
}: SolutionPricingPanelProps) {
  const controlId = useId();
  const [isAnnual, setIsAnnual] = useState(true);
  const [seats, setSeats] = useState(5);
  const [syncStreams, setSyncStreams] = useState(10);
  const [proposalPacks, setProposalPacks] = useState(0);
  const [isDesignPartnerPreview, setIsDesignPartnerPreview] = useState(false);

  const effectiveDomain = (hostLabel || workflowParam || "operations").toLowerCase();
  const availableSystems = useMemo(() => {
    if (
      Object.prototype.hasOwnProperty.call(DOMAIN_SYSTEMS_MAP, effectiveDomain) &&
      Array.isArray(DOMAIN_SYSTEMS_MAP[effectiveDomain])
    ) {
      return DOMAIN_SYSTEMS_MAP[effectiveDomain];
    }
    return DOMAIN_SYSTEMS_MAP["operations"];
  }, [effectiveDomain]);

  const [selectedSystems, setSelectedSystems] = useState<string[]>(() =>
    availableSystems.slice(0, 4),
  );

  const toggleSystem = (sys: string) => {
    setSelectedSystems((prev) =>
      prev.includes(sys) ? prev.filter((s) => s !== sys) : [...prev, sys],
    );
  };

  const estimate = useMemo(() => {
    return calculateWorkspaceEstimate({
      tier: "team",
      billingInterval: isAnnual ? "annual" : "monthly",
      seats,
      standardStreams: syncStreams,
      proposals: 1500 + proposalPacks * 1000,
      isDesignPartnerPreview,
    });
  }, [isAnnual, seats, syncStreams, proposalPacks, isDesignPartnerPreview]);

  const signUpHref = hostLabel
    ? lensSignUpUrl(hostLabel)
    : apexMarketingUrl(`/get-started?workflow=${encodeURIComponent(workflowParam)}`);
  const signInHref = lensSignInUrl(hostLabel || workflowParam);
  const contactHref = apexMarketingUrl(
    `/contact?topic=pricing&workflow=${encodeURIComponent(workflowParam)}`,
  );

  return (
    <section id="pricing" className="relative overflow-hidden border-t border-[var(--iw-border-accent)] bg-[var(--iw-ice)] py-12 md:py-16" aria-labelledby="solution-pricing-heading">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
        <div className="text-center max-w-3xl mx-auto mb-6">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[var(--iw-border-accent)] bg-[#EAF5FC] px-3 py-0.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--iw-primary-hover)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--iw-primary)]" />
            PRICING
          </div>
          <h2 id="solution-pricing-heading" className="text-[length:min(28px,var(--marketing-heading-size))] font-semibold leading-[1.15] tracking-[-0.03em] text-[var(--iw-text-primary)] sm:text-[length:min(34px,var(--marketing-heading-size))]">
            Start small. Grow with your team.
          </h2>
          <p className="mt-3 text-[16px] leading-[1.65] text-[var(--iw-text-secondary)]">
            Plans for your {solutionName} workspace.
          </p>
        </div>

        <div className="mx-auto mb-6 flex max-w-3xl items-start gap-2.5 text-sm leading-relaxed text-[var(--iw-text-secondary)]">
          <Shield size={18} className="mt-0.5 shrink-0 text-[var(--iw-primary-hover)]" aria-hidden="true" />
          <p>
            Sources stay authoritative. Available context, actions and outcome verification depend on authorized hosts and are confirmed during evaluation.
          </p>
        </div>

        {/* Monthly / Annual toggle */}
        <div className="mb-8 flex justify-center">
          <div
            role="radiogroup"
            aria-label="Billing frequency"
            className="inline-flex items-center rounded-full border border-[var(--iw-border-accent)] bg-[var(--iw-ice)] p-1"
          >
            {([false, true] as const).map((annual) => (
              <label key={String(annual)} className="relative cursor-pointer rounded-full">
                <input type="radio" name={`${controlId}-billing`} value={annual ? "annual" : "monthly"}
                  checked={isAnnual === annual} onChange={() => setIsAnnual(annual)}
                  className="peer absolute inset-0 h-full w-full cursor-pointer opacity-0" />
                <span className={cn(
                  "flex items-center gap-2 rounded-full px-5 py-2 text-sm font-medium transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--iw-primary-hover)]",
                  isAnnual === annual ? "bg-white text-[var(--iw-text-primary)] shadow-sm font-semibold" : "text-[var(--iw-text-secondary)] hover:text-[var(--iw-text-primary)]",
                )}>
                  {annual ? "Annual billing" : "Monthly billing"}
                  {annual && <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">Save 20%</span>}
                </span>
              </label>
            ))}
          </div>
        </div>

        {/* 4-Tier Grid */}
        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {/* Tier 1: Free */}
          <MagicCard className="p-5 md:p-6" innerClassName="justify-between">
            <div>
              <h3 className="text-xl font-semibold text-[var(--iw-text-primary)]">Free</h3>
              <p className="mt-1 text-sm text-[var(--iw-text-secondary)]">
                Explore with read-only access.
              </p>
              <div className="my-4 flex flex-wrap items-baseline gap-1">
                <span className="text-4xl font-bold text-[var(--iw-text-primary)]">$0</span>
                <span className="text-sm text-[var(--iw-text-secondary)]">/month</span>
              </div>
              <ul className="my-3 space-y-2 text-sm text-[var(--iw-text-secondary)]">
                <li className="flex items-center gap-2">
                  <Check size={16} className="text-emerald-600 shrink-0" /> 1 seat included
                </li>
                <li className="flex items-center gap-2">
                  <Check size={16} className="text-emerald-600 shrink-0" /> 2 domain system allowances
                </li>
                <li className="flex items-center gap-2">
                  <Check size={16} className="text-emerald-600 shrink-0" /> 1 sync stream included
                </li>
                <li className="flex items-center gap-2">
                  <Check size={16} className="text-emerald-600 shrink-0" /> 25 AI Twin proposals / month
                </li>
                <li className="flex items-center gap-2">
                  <Check size={16} className="text-emerald-600 shrink-0" /> Read-only audit log
                </li>
              </ul>
            </div>
            <div className="pt-4">
              <Button variant="outline" className="w-full rounded-xl border-[var(--iw-border-accent)] text-[var(--iw-text-primary)] hover:bg-[var(--iw-ice)]" asChild>
                <a href={signUpHref}>Start free</a>
              </Button>
            </div>
          </MagicCard>

          {/* Tier 2: User Pro */}
          <MagicCard className="p-5 md:p-6" innerClassName="justify-between">
            <div>
              <h3 className="text-xl font-semibold text-[var(--iw-text-primary)]">User Pro</h3>
              <p className="mt-1 text-sm text-[var(--iw-text-secondary)]">
                Your personal workspace and Twin.
              </p>
              <div className="my-4 flex flex-wrap items-baseline gap-1">
                <span className="text-4xl font-bold text-[var(--iw-text-primary)]">{isAnnual ? "$15.20" : "$19.00"}</span>
                <span className="text-sm text-[var(--iw-text-secondary)]">/month</span>
              </div>
              {isAnnual && (
                <p className="text-xs text-[var(--iw-text-secondary)] -mt-3 mb-2">
                  $182.40/yr invoiced annually
                </p>
              )}
              <ul className="my-3 space-y-2 text-sm text-[var(--iw-text-secondary)]">
                <li className="flex items-center gap-2">
                  <Check size={16} className="text-emerald-600 shrink-0" /> 1 seat included
                </li>
                <li className="flex items-center gap-2">
                  <Check size={16} className="text-emerald-600 shrink-0" /> 5 domain system allowances
                </li>
                <li className="flex items-center gap-2">
                  <Check size={16} className="text-emerald-600 shrink-0" /> 3 sync streams included
                </li>
                <li className="flex items-center gap-2">
                  <Check size={16} className="text-emerald-600 shrink-0" /> 250 AI Twin proposals / month
                </li>
                <li className="flex items-center gap-2">
                  <Check size={16} className="text-emerald-600 shrink-0" /> Personal workspace & Twin memory
                </li>
              </ul>
            </div>
            <div className="pt-4">
              <Button variant="outline" className="w-full rounded-xl border-[var(--iw-border-accent)] text-[var(--iw-text-primary)] hover:bg-[var(--iw-ice)]" asChild>
                <a href={signUpHref}>Start User Pro</a>
              </Button>
            </div>
          </MagicCard>

          {/* Tier 3: Team (Highlighted) */}
          <MagicCard className="relative border-2 border-[var(--iw-primary)] p-5 shadow-[0_10px_30px_rgba(0,111,232,0.12)] md:p-6" innerClassName="justify-between">
            <div>
              <h3 className="text-xl font-semibold text-[var(--iw-text-primary)]">Team</h3>
              <p className="mt-1 text-sm text-[var(--iw-text-secondary)]">
                Shared work, approvals and continuity.
              </p>
              <div className="my-4 flex flex-wrap items-baseline gap-1">
                <span className="text-4xl font-bold text-[var(--iw-text-primary)]">{isAnnual ? "$199.20" : "$249.00"}</span>
                <span className="text-sm text-[var(--iw-text-secondary)]">/month for 5 seats</span>
              </div>
              {isAnnual && (
                <p className="text-xs text-[var(--iw-text-secondary)] -mt-3 mb-1">
                  $2,390.40/yr invoiced annually
                </p>
              )}
              <p className="text-xs text-[var(--iw-text-secondary)] mb-4">
                +$29.00/month per additional seat ($23.20 billed annually)
              </p>
              <ul className="my-3 space-y-2 text-sm text-[var(--iw-text-secondary)]">
                <li className="flex items-center gap-2">
                  <Check size={16} className="text-emerald-600 shrink-0" /> 5 seats included (expandable)
                </li>
                <li className="flex items-center gap-2">
                  <Check size={16} className="text-emerald-600 shrink-0" /> 15 domain system allowances included
                </li>
                <li className="flex items-center gap-2">
                  <Check size={16} className="text-emerald-600 shrink-0" /> 10 sync streams included (pooled)
                </li>
                <li className="flex items-center gap-2">
                  <Check size={16} className="text-emerald-600 shrink-0" /> 1,500 AI Twin proposals / month (workspace credit pool)
                </li>
                <li className="flex items-center gap-2">
                  <Check size={16} className="text-emerald-600 shrink-0" /> Governed approval workflows & tokens
                </li>
                <li className="flex items-center gap-2">
                  <Check size={16} className="text-emerald-600 shrink-0" /> Team Continuity Bridge & memory
                </li>
              </ul>
            </div>
            <div className="pt-4">
              <Button className="w-full rounded-xl bg-gradient-to-b from-[var(--iw-primary)] to-[var(--iw-primary-hover)] text-white shadow-sm hover:from-[var(--iw-primary-hover)] hover:to-[var(--iw-primary-hover)]" asChild>
                <a href={signUpHref}>
                  Start Team <ArrowRight size={16} aria-hidden="true" className="ml-1" />
                </a>
              </Button>
            </div>
          </MagicCard>

          {/* Tier 4: Organization */}
          <MagicCard className="p-5 md:p-6" innerClassName="justify-between">
            <div>
              <h3 className="text-xl font-semibold text-[var(--iw-text-primary)]">Organization</h3>
              <p className="mt-1 text-sm text-[var(--iw-text-secondary)]">
                Custom security and integration needs.
              </p>
              <div className="my-4 flex flex-wrap items-baseline gap-1">
                <span className="text-4xl font-bold text-[var(--iw-text-primary)]">Custom</span>
                <span className="text-sm text-[var(--iw-text-secondary)]">annual agreement</span>
              </div>
              <ul className="my-3 space-y-2 text-sm text-[var(--iw-text-secondary)]">
                <li className="flex items-center gap-2">
                  <Check size={16} className="text-emerald-600 shrink-0" /> Custom seat count & volume discounts
                </li>
                <li className="flex items-center gap-2">
                  <Check size={16} className="text-emerald-600 shrink-0" /> Enterprise SAML SSO & SCIM
                </li>
                <li className="flex items-center gap-2">
                  <Check size={16} className="text-emerald-600 shrink-0" /> Dedicated tenant data isolation
                </li>
                <li className="flex items-center gap-2">
                  <Check size={16} className="text-emerald-600 shrink-0" /> Governed private LLM routing
                </li>
                <li className="flex items-center gap-2">
                  <Check size={16} className="text-emerald-600 shrink-0" /> 99.9% uptime SLA & priority support
                </li>
              </ul>
            </div>
            <div className="pt-4">
              <Button variant="outline" className="w-full rounded-xl border-[var(--iw-border-accent)] text-[var(--iw-text-primary)] hover:bg-[var(--iw-ice)]" asChild>
                <Link href={contactHref}>Contact for Enterprise</Link>
              </Button>
            </div>
          </MagicCard>
        </div>

        <details className="group/estimate rounded-2xl border border-[var(--iw-border-accent)] bg-white shadow-xs">
          <summary className="flex cursor-pointer list-none items-center gap-3 rounded-2xl px-5 py-5 text-[var(--iw-text-primary)] outline-offset-4 focus-visible:outline-2 focus-visible:outline-[var(--iw-primary-hover)] md:px-6 [&::-webkit-details-marker]:hidden">
            <Zap size={20} className="shrink-0 text-[var(--iw-primary-hover)]" aria-hidden="true" />
            <span className="flex-1 text-base font-semibold">Estimate your team’s capacity</span>
            <ChevronDown size={18} className="shrink-0 transition-transform group-open/estimate:rotate-180" aria-hidden="true" />
          </summary>
          <div className="border-t border-[var(--iw-border-accent)] p-5 md:p-6">
          <div className="mb-6">
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-semibold text-[var(--iw-text-primary)]">Interactive Capacity & Tool Estimator</h3>
            </div>
            <p className="mt-1 text-sm text-[var(--iw-text-secondary)]">
              Adjust seats, sync streams and proposals to estimate your plan.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Controls Column */}
            <div className="flex flex-col gap-6">
              {/* Design Partner Cohort Preview */}
              <div
                className={cn(
                  "p-4 rounded-xl border transition-colors",
                  isDesignPartnerPreview
                    ? "border-[var(--iw-primary)] bg-[var(--iw-ice)]"
                    : "border-[var(--iw-border-accent)] bg-[var(--iw-ice)]",
                )}
              >
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isDesignPartnerPreview}
                    onChange={(e) => setIsDesignPartnerPreview(e.target.checked)}
                    className="mt-1 h-4 w-4 rounded border-[var(--iw-border-accent)] text-[var(--iw-primary-hover)] accent-[var(--iw-primary)]"
                  />
                  <div>
                    <span className="block text-sm font-semibold text-[var(--iw-text-primary)]">
                      Design Partner Cohort Estimate Preview (Subject to Eligibility Approval)
                    </span>
                    <span className="block text-xs text-[var(--iw-text-secondary)] mt-1 leading-relaxed">
                      6-month evaluation program at $149.00/mo (Team allowances: 5 seats, 10 streams, 1,500 proposals/mo). Converts to standard Team at Month 7.
                    </span>
                  </div>
                </label>
              </div>

              {/* Systems of Record selector */}
              <div>
                <label className="block text-sm font-semibold text-[var(--iw-text-primary)] mb-2">
                  Systems to discuss ({selectedSystems.length} selected)
                </label>
                <p className="mb-2 text-xs text-[var(--iw-text-muted)]">Selecting a system does not connect it or confirm support; available capabilities come from your authorized hosts.</p>
                <div className="flex flex-wrap gap-2" role="group" aria-label="Systems to discuss">
                  {availableSystems.map((sys) => {
                    const active = selectedSystems.includes(sys);
                    return (
                      <button
                        key={sys}
                        type="button"
                        onClick={() => toggleSystem(sys)}
                        aria-pressed={active}
                        className={cn(
                          "cursor-pointer flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs transition-colors",
                          active
                            ? "border border-[var(--iw-primary)] bg-[var(--iw-ice)] text-[var(--iw-primary-hover)] font-semibold"
                            : "border border-[var(--iw-border-accent)] bg-white text-[var(--iw-text-secondary)] hover:bg-[var(--iw-ice)]",
                        )}
                      >
                        {active && <Check size={12} />}
                        {sys}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Seats Slider & Stepper */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label htmlFor={`${controlId}-seats`} className="text-sm font-semibold text-[var(--iw-text-primary)]">Team Seats</label>
                  <span className="text-sm font-bold text-[var(--iw-primary-hover)]">
                    {seats} {seats === 1 ? "seat" : "seats"}
                  </span>
                </div>
                <div className="flex items-center gap-4">
                  <input
                    type="range"
                    min={5}
                    max={50}
                    step={1}
                    id={`${controlId}-seats`}
                    value={seats}
                    onChange={(e) => setSeats(Number(e.target.value))}
                    className="flex-1 accent-[var(--iw-primary)]"
                  />
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      aria-label="Decrease team seats"
                      onClick={() => setSeats((s) => Math.max(5, s - 1))}
                      disabled={seats <= 5}
                      className="cursor-pointer h-7 w-7 rounded border border-[var(--iw-border-accent)] bg-[var(--iw-ice)] flex items-center justify-center text-sm font-semibold text-[var(--iw-text-primary)] disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[var(--iw-ice)]"
                    >
                      -
                    </button>
                    <button
                      type="button"
                      aria-label="Increase team seats"
                      onClick={() => setSeats((s) => Math.min(50, s + 1))}
                      disabled={seats >= 50}
                      className="cursor-pointer h-7 w-7 rounded border border-[var(--iw-border-accent)] bg-[var(--iw-ice)] flex items-center justify-center text-sm font-semibold text-[var(--iw-text-primary)] disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[var(--iw-ice)]"
                    >
                      +
                    </button>
                  </div>
                </div>
                <p className="mt-1 text-xs text-[var(--iw-text-muted)]">
                  Team base includes 5 seats. Additional seats: ${isAnnual && !isDesignPartnerPreview ? "23.20" : "29.00"}/seat/month.
                </p>
              </div>

              {/* Sync Streams Stepper */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label htmlFor={`${controlId}-streams`} className="text-sm font-semibold text-[var(--iw-text-primary)]">Active Sync Streams</label>
                  <span className="text-sm font-bold text-[var(--iw-primary-hover)]">
                    {syncStreams} concurrent {syncStreams === 1 ? "stream" : "streams"}
                  </span>
                </div>
                <div className="flex items-center gap-4">
                  <input
                    type="range"
                    min={10}
                    max={30}
                    step={1}
                    id={`${controlId}-streams`}
                    value={syncStreams}
                    onChange={(e) => setSyncStreams(Number(e.target.value))}
                    className="flex-1 accent-[var(--iw-primary)]"
                  />
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      aria-label="Decrease sync streams"
                      onClick={() => setSyncStreams((s) => Math.max(10, s - 1))}
                      disabled={syncStreams <= 10}
                      className="cursor-pointer h-7 w-7 rounded border border-[var(--iw-border-accent)] bg-[var(--iw-ice)] flex items-center justify-center text-sm font-semibold text-[var(--iw-text-primary)] disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[var(--iw-ice)]"
                    >
                      -
                    </button>
                    <button
                      type="button"
                      aria-label="Increase sync streams"
                      onClick={() => setSyncStreams((s) => Math.min(30, s + 1))}
                      disabled={syncStreams >= 30}
                      className="cursor-pointer h-7 w-7 rounded border border-[var(--iw-border-accent)] bg-[var(--iw-ice)] flex items-center justify-center text-sm font-semibold text-[var(--iw-text-primary)] disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[var(--iw-ice)]"
                    >
                      +
                    </button>
                  </div>
                </div>
                <p className="mt-1 text-xs text-[var(--iw-text-muted)]">
                  10 streams included (pooled). Additional standard streams: ${isAnnual && !isDesignPartnerPreview ? "6.40" : "8.00"}/stream/month.
                </p>
              </div>

              {/* AI Twin Proposal Packs */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label htmlFor={`${controlId}-proposals`} className="text-sm font-semibold text-[var(--iw-text-primary)]">Additional AI Proposal Packs</label>
                  <span className="text-sm font-bold text-[var(--iw-primary-hover)]">
                    +{proposalPacks * 1000} proposals
                  </span>
                </div>
                <div className="flex items-center gap-4">
                  <input
                    type="range"
                    min={0}
                    max={10}
                    step={1}
                    id={`${controlId}-proposals`}
                    value={proposalPacks}
                    onChange={(e) => setProposalPacks(Number(e.target.value))}
                    className="flex-1 accent-[var(--iw-primary)]"
                  />
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      aria-label="Decrease proposal packs"
                      onClick={() => setProposalPacks((p) => Math.max(0, p - 1))}
                      disabled={proposalPacks <= 0}
                      className="cursor-pointer h-7 w-7 rounded border border-[var(--iw-border-accent)] bg-[var(--iw-ice)] flex items-center justify-center text-sm font-semibold text-[var(--iw-text-primary)] disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[var(--iw-ice)]"
                    >
                      -
                    </button>
                    <button
                      type="button"
                      aria-label="Increase proposal packs"
                      onClick={() => setProposalPacks((p) => Math.min(10, p + 1))}
                      disabled={proposalPacks >= 10}
                      className="cursor-pointer h-7 w-7 rounded border border-[var(--iw-border-accent)] bg-[var(--iw-ice)] flex items-center justify-center text-sm font-semibold text-[var(--iw-text-primary)] disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[var(--iw-ice)]"
                    >
                      +
                    </button>
                  </div>
                </div>
                <p className="mt-1 text-xs text-[var(--iw-text-muted)]">
                  1,500 proposals included in Team. Packs of 1,000: ${isAnnual && !isDesignPartnerPreview ? "16.00" : "20.00"}/pack/month.
                </p>
              </div>
            </div>

            {/* Estimate Summary Box */}
            <div className="flex flex-col justify-between rounded-xl border border-[var(--iw-border-accent)] bg-[var(--iw-ice)] p-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--iw-text-muted)] mb-2">
                  Estimated Monthly Investment
                </p>
                <div className="flex flex-wrap items-baseline gap-2 mb-3">
                  <span className="text-4xl font-extrabold text-[var(--iw-text-primary)]">
                    {estimate.display.monthlyEquivalentFormatted}
                  </span>
                  <span className="text-sm text-[var(--iw-text-muted)]">
                    /month {isAnnual && !isDesignPartnerPreview ? `(billed annually as ${estimate.display.totalInvoicedFormatted})` : "(billed monthly)"}
                  </span>
                </div>
                {estimate.display.previewNotice && (
                  <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 p-2.5">
                    <span className="text-xs font-semibold text-amber-900">
                      {estimate.display.previewNotice}
                    </span>
                  </div>
                )}

                <div className="border-t border-[var(--iw-border-accent)] pt-4 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-[var(--iw-text-secondary)]">
                      {isDesignPartnerPreview ? "Design Partner Cohort (5 seats):" : "Base Team Package (5 seats):"}
                    </span>
                    <span className="font-semibold text-[var(--iw-text-primary)]">{estimate.display.baseFormatted}/mo</span>
                  </div>
                  {estimate.seats.additional > 0 && (
                    <div className="flex justify-between">
                      <span className="text-[var(--iw-text-secondary)]">{estimate.seats.additional} Additional Seats:</span>
                      <span className="font-semibold text-[var(--iw-text-primary)]">{estimate.display.seatsFormatted}/mo</span>
                    </div>
                  )}
                  {estimate.streams.excessStandard > 0 && (
                    <div className="flex justify-between">
                      <span className="text-[var(--iw-text-secondary)]">{estimate.streams.excessStandard} Extra Sync Streams:</span>
                      <span className="font-semibold text-[var(--iw-text-primary)]">{estimate.display.streamsFormatted}/mo</span>
                    </div>
                  )}
                  {estimate.proposals.additionalPacks > 0 && (
                    <div className="flex justify-between">
                      <span className="text-[var(--iw-text-secondary)]">{estimate.proposals.additionalPacks} Twin Proposal Packs:</span>
                      <span className="font-semibold text-[var(--iw-text-primary)]">{estimate.display.proposalsFormatted}/mo</span>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-dashed border-[var(--iw-border-accent)] pt-2 mt-2">
                    <span className="text-[var(--iw-text-secondary)]">Connected Systems:</span>
                    <span className="font-semibold text-[var(--iw-text-primary)]">{selectedSystems.length} included</span>
                  </div>
                </div>
              </div>

              <div className="mt-8 space-y-3">
                <Button className="w-full rounded-xl bg-gradient-to-b from-[var(--iw-primary)] to-[var(--iw-primary-hover)] text-white shadow-sm hover:from-[var(--iw-primary-hover)] hover:to-[var(--iw-primary-hover)]" asChild>
                  <a href={signUpHref}>
                    Start Team <ArrowRight size={16} aria-hidden="true" className="ml-1.5" />
                  </a>
                </Button>
                <div className="flex justify-between items-center text-xs text-[var(--iw-text-muted)]">
                  <span>Already have an account?</span>
                  <a href={signInHref} className="text-[var(--iw-primary-hover)] underline font-medium hover:text-[var(--iw-primary-hover)]">
                    Sign in
                  </a>
                </div>
              </div>
            </div>
          </div>
          </div>
        </details>
      </div>
    </section>
  );
}
