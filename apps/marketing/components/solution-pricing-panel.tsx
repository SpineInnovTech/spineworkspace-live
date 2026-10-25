"use client";

import { useMemo, useState } from "react";
import { ArrowRight, Check, HelpCircle, Layers, Shield, Sparkles, Zap } from "lucide-react";
import Link from "next/link";
import {
  calculateWorkspaceEstimate,
  formatCurrency,
} from "@spineworkspace/workbench-config";

import { apexMarketingUrl } from "@/lib/marketing-apex-url";
import { lensSignInUrl, lensSignUpUrl } from "@/lib/workspace-lenses";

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
  const signInHref = hostLabel
    ? lensSignInUrl(hostLabel)
    : "https://app.spineworkspace.com/login";
  const contactHref = apexMarketingUrl(
    `/contact?topic=pricing&workflow=${encodeURIComponent(workflowParam)}`,
  );

  return (
    <section id="pricing" className="ws-home-section ws-home-section-soft" aria-labelledby="solution-pricing-heading">
      <div className="ws-section-intro">
        <p className="ws-eyebrow">GOVERNED DOMAIN PRICING</p>
        <h2 id="solution-pricing-heading">{solutionName} Workspace Investment</h2>
        <p className="ws-lead">
          Predictable seat and capacity pricing anchored to your systems of record, AI Twin proposals, and governed workflows.
        </p>
      </div>

      {/* Domain pricing criteria callout */}
      <div
        style={{
          border: "1px solid var(--ws-border, #e5e7eb)",
          borderRadius: "0.75rem",
          padding: "1.25rem 1.5rem",
          background: "var(--ws-bg-card, #ffffff)",
          marginBottom: "2rem",
          display: "flex",
          gap: "1rem",
          alignItems: "flex-start",
        }}
      >
        <Shield size={22} style={{ color: "var(--ws-accent, #2563eb)", flexShrink: 0, marginTop: "0.2rem" }} aria-hidden="true" />
        <div>
          <h3 style={{ margin: 0, fontSize: "1rem", fontWeight: 600 }}>Domain-Specific Governance & Systems of Record</h3>
          <p style={{ margin: "0.35rem 0 0", fontSize: "0.9rem", color: "var(--ws-text-muted, #4b5563)", lineHeight: 1.5 }}>
            Each {solutionName} workspace connects securely to your authoritative domain tools. Spine never duplicates your database of record; it extracts live business context, verifies authority, and gates AI actions behind minted approvals.
          </p>
        </div>
      </div>

      {/* Monthly / Annual toggle */}
      <div style={{ display: "flex", justifyContent: "center", marginBottom: "2.5rem" }}>
        <div
          role="radiogroup"
          aria-label="Billing frequency"
          style={{
            display: "inline-flex",
            alignItems: "center",
            background: "var(--ws-bg-subtle, #f3f4f6)",
            padding: "0.25rem",
            borderRadius: "9999px",
            border: "1px solid var(--ws-border, #e5e7eb)",
          }}
        >
          <button
            type="button"
            role="radio"
            aria-checked={!isAnnual}
            onClick={() => setIsAnnual(false)}
            style={{
              padding: "0.5rem 1.25rem",
              borderRadius: "9999px",
              border: "none",
              background: !isAnnual ? "var(--ws-bg-card, #ffffff)" : "transparent",
              color: !isAnnual ? "var(--ws-text, #111827)" : "var(--ws-text-muted, #6b7280)",
              fontWeight: 500,
              fontSize: "0.875rem",
              boxShadow: !isAnnual ? "0 1px 3px rgba(0,0,0,0.1)" : "none",
              cursor: "pointer",
            }}
          >
            Monthly billing
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={isAnnual}
            onClick={() => setIsAnnual(true)}
            style={{
              padding: "0.5rem 1.25rem",
              borderRadius: "9999px",
              border: "none",
              background: isAnnual ? "var(--ws-bg-card, #ffffff)" : "transparent",
              color: isAnnual ? "var(--ws-text, #111827)" : "var(--ws-text-muted, #6b7280)",
              fontWeight: 500,
              fontSize: "0.875rem",
              boxShadow: isAnnual ? "0 1px 3px rgba(0,0,0,0.1)" : "none",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "0.35rem",
            }}
          >
            <span>Annual billing</span>
            <span
              style={{
                fontSize: "0.725rem",
                fontWeight: 600,
                color: "#16a34a",
                background: "#dcfce7",
                padding: "0.1rem 0.5rem",
                borderRadius: "9999px",
              }}
            >
              Save 20%
            </span>
          </button>
        </div>
      </div>

      {/* 4-Tier Grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
          gap: "1.5rem",
          marginBottom: "3rem",
        }}
      >
        {/* Tier 1: Free */}
        <div
          style={{
            border: "1px solid var(--ws-border, #e5e7eb)",
            borderRadius: "0.75rem",
            background: "var(--ws-bg-card, #ffffff)",
            padding: "1.75rem",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <h3 style={{ margin: "0 0 0.5rem", fontSize: "1.25rem", fontWeight: 600 }}>Free</h3>
          <p style={{ margin: "0 0 1rem", fontSize: "0.875rem", color: "var(--ws-text-muted, #6b7280)" }}>
            For individual evaluation and read-only observation.
          </p>
          <div style={{ margin: "1rem 0", display: "flex", alignItems: "baseline", gap: "0.25rem" }}>
            <span style={{ fontSize: "2.25rem", fontWeight: 700 }}>$0</span>
            <span style={{ color: "var(--ws-text-muted, #6b7280)", fontSize: "0.875rem" }}>/month</span>
          </div>
          <ul style={{ listStyle: "none", padding: 0, margin: "1rem 0 2rem", display: "flex", flexDirection: "column", gap: "0.75rem", fontSize: "0.875rem" }}>
            <li style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
              <Check size={16} style={{ color: "#16a34a", flexShrink: 0 }} /> 1 seat included
            </li>
            <li style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
              <Check size={16} style={{ color: "#16a34a", flexShrink: 0 }} /> 2 connected domain systems
            </li>
            <li style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
              <Check size={16} style={{ color: "#16a34a", flexShrink: 0 }} /> 1 sync stream included
            </li>
            <li style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
              <Check size={16} style={{ color: "#16a34a", flexShrink: 0 }} /> 25 AI Twin proposals / month
            </li>
            <li style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
              <Check size={16} style={{ color: "#16a34a", flexShrink: 0 }} /> Read-only audit log
            </li>
          </ul>
          <div style={{ marginTop: "auto" }}>
            <Link className="ws-btn ws-btn-secondary" style={{ width: "100%", justifyContent: "center" }} href={signUpHref}>
              Start free
            </Link>
          </div>
        </div>

        {/* Tier 2: User Pro */}
        <div
          style={{
            border: "1px solid var(--ws-border, #e5e7eb)",
            borderRadius: "0.75rem",
            background: "var(--ws-bg-card, #ffffff)",
            padding: "1.75rem",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <h3 style={{ margin: "0 0 0.5rem", fontSize: "1.25rem", fontWeight: 600 }}>User Pro</h3>
          <p style={{ margin: "0 0 1rem", fontSize: "0.875rem", color: "var(--ws-text-muted, #6b7280)" }}>
            For solo practitioners and power users who need active Twin preparation.
          </p>
          <div style={{ margin: "1rem 0", display: "flex", alignItems: "baseline", gap: "0.25rem" }}>
            <span style={{ fontSize: "2.25rem", fontWeight: 700 }}>{isAnnual ? "$15.20" : "$19.00"}</span>
            <span style={{ color: "var(--ws-text-muted, #6b7280)", fontSize: "0.875rem" }}>/month</span>
          </div>
          {isAnnual && (
            <p style={{ fontSize: "0.8rem", color: "var(--ws-text-muted, #6b7280)", margin: "-0.5rem 0 0.5rem" }}>
              $182.40/yr invoiced annually
            </p>
          )}
          <ul style={{ listStyle: "none", padding: 0, margin: "1rem 0 2rem", display: "flex", flexDirection: "column", gap: "0.75rem", fontSize: "0.875rem" }}>
            <li style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
              <Check size={16} style={{ color: "#16a34a", flexShrink: 0 }} /> 1 seat included
            </li>
            <li style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
              <Check size={16} style={{ color: "#16a34a", flexShrink: 0 }} /> 5 connected domain systems
            </li>
            <li style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
              <Check size={16} style={{ color: "#16a34a", flexShrink: 0 }} /> 3 sync streams included
            </li>
            <li style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
              <Check size={16} style={{ color: "#16a34a", flexShrink: 0 }} /> 250 AI Twin proposals / month
            </li>
            <li style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
              <Check size={16} style={{ color: "#16a34a", flexShrink: 0 }} /> Personal workspace & Twin memory
            </li>
          </ul>
          <div style={{ marginTop: "auto" }}>
            <Link className="ws-btn ws-btn-secondary" style={{ width: "100%", justifyContent: "center" }} href={signUpHref}>
              Start User Pro
            </Link>
          </div>
        </div>

        {/* Tier 3: Team (Highlighted) */}
        <div
          style={{
            border: "2px solid var(--ws-accent, #2563eb)",
            borderRadius: "0.75rem",
            background: "var(--ws-bg-card, #ffffff)",
            padding: "1.75rem",
            display: "flex",
            flexDirection: "column",
            position: "relative",
            boxShadow: "0 10px 25px -5px rgba(37,99,235,0.1)",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: "-0.85rem",
              left: "50%",
              transform: "translateX(-50%)",
              background: "var(--ws-accent, #2563eb)",
              color: "#ffffff",
              fontSize: "0.75rem",
              fontWeight: 600,
              padding: "0.2rem 0.75rem",
              borderRadius: "9999px",
              textTransform: "uppercase",
              letterSpacing: "0.05em",
            }}
          >
            Recommended for Teams
          </div>
          <h3 style={{ margin: "0 0 0.5rem", fontSize: "1.25rem", fontWeight: 600 }}>Team</h3>
          <p style={{ margin: "0 0 1rem", fontSize: "0.875rem", color: "var(--ws-text-muted, #6b7280)" }}>
            Full team collaboration with governed approval workflows and continuity bridge.
          </p>
          <div style={{ margin: "1rem 0", display: "flex", alignItems: "baseline", gap: "0.25rem" }}>
            <span style={{ fontSize: "2.25rem", fontWeight: 700 }}>{isAnnual ? "$199.20" : "$249.00"}</span>
            <span style={{ color: "var(--ws-text-muted, #6b7280)", fontSize: "0.875rem" }}>/month for 5 seats</span>
          </div>
          {isAnnual && (
            <p style={{ fontSize: "0.8rem", color: "var(--ws-text-muted, #6b7280)", margin: "-0.5rem 0 0.5rem" }}>
              $2,390.40/yr invoiced annually
            </p>
          )}
          <p style={{ fontSize: "0.8rem", color: "var(--ws-text-muted, #6b7280)", margin: "-0.25rem 0 1rem" }}>
            +$29.00/month per additional seat ($23.20 billed annually)
          </p>
          <ul style={{ listStyle: "none", padding: 0, margin: "0 0 2rem", display: "flex", flexDirection: "column", gap: "0.75rem", fontSize: "0.875rem" }}>
            <li style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
              <Check size={16} style={{ color: "#16a34a", flexShrink: 0 }} /> 5 seats included (expandable)
            </li>
            <li style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
              <Check size={16} style={{ color: "#16a34a", flexShrink: 0 }} /> 15 connected domain systems included
            </li>
            <li style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
              <Check size={16} style={{ color: "#16a34a", flexShrink: 0 }} /> 10 sync streams included (pooled)
            </li>
            <li style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
              <Check size={16} style={{ color: "#16a34a", flexShrink: 0 }} /> 1,500 AI Twin proposals / month (workspace credit pool)
            </li>
            <li style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
              <Check size={16} style={{ color: "#16a34a", flexShrink: 0 }} /> Governed approval workflows & tokens
            </li>
            <li style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
              <Check size={16} style={{ color: "#16a34a", flexShrink: 0 }} /> Team Continuity Bridge & memory
            </li>
          </ul>
          <div style={{ marginTop: "auto" }}>
            <Link className="ws-btn ws-btn-primary" style={{ width: "100%", justifyContent: "center" }} href={signUpHref}>
              Start {solutionName} Workspace <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Tier 4: Organization */}
        <div
          style={{
            border: "1px solid var(--ws-border, #e5e7eb)",
            borderRadius: "0.75rem",
            background: "var(--ws-bg-card, #ffffff)",
            padding: "1.75rem",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <h3 style={{ margin: "0 0 0.5rem", fontSize: "1.25rem", fontWeight: 600 }}>Organization</h3>
          <p style={{ margin: "0 0 1rem", fontSize: "0.875rem", color: "var(--ws-text-muted, #6b7280)" }}>
            Enterprise compliance, custom security boundary, and bespoke connector integrations.
          </p>
          <div style={{ margin: "1rem 0", display: "flex", alignItems: "baseline", gap: "0.25rem" }}>
            <span style={{ fontSize: "2.25rem", fontWeight: 700 }}>Custom</span>
            <span style={{ color: "var(--ws-text-muted, #6b7280)", fontSize: "0.875rem" }}>annual agreement</span>
          </div>
          <ul style={{ listStyle: "none", padding: 0, margin: "1rem 0 2rem", display: "flex", flexDirection: "column", gap: "0.75rem", fontSize: "0.875rem" }}>
            <li style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
              <Check size={16} style={{ color: "#16a34a", flexShrink: 0 }} /> Custom seat count & volume discounts
            </li>
            <li style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
              <Check size={16} style={{ color: "#16a34a", flexShrink: 0 }} /> Enterprise SAML SSO & SCIM
            </li>
            <li style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
              <Check size={16} style={{ color: "#16a34a", flexShrink: 0 }} /> Dedicated tenant data isolation
            </li>
            <li style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
              <Check size={16} style={{ color: "#16a34a", flexShrink: 0 }} /> Governed private LLM routing
            </li>
            <li style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
              <Check size={16} style={{ color: "#16a34a", flexShrink: 0 }} /> 99.9% uptime SLA & priority support
            </li>
          </ul>
          <div style={{ marginTop: "auto" }}>
            <Link className="ws-btn ws-btn-secondary" style={{ width: "100%", justifyContent: "center" }} href={contactHref}>
              Contact for Enterprise
            </Link>
          </div>
        </div>
      </div>

      {/* Interactive Capacity & Tool Estimator */}
      <div
        style={{
          border: "1px solid var(--ws-border, #e5e7eb)",
          borderRadius: "0.75rem",
          background: "var(--ws-bg-card, #ffffff)",
          padding: "2rem",
          marginTop: "2rem",
        }}
      >
        <div style={{ marginBottom: "1.5rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <Zap size={20} style={{ color: "var(--ws-accent, #2563eb)" }} />
            <h3 style={{ margin: 0, fontSize: "1.25rem", fontWeight: 600 }}>Interactive Capacity & Tool Estimator</h3>
          </div>
          <p style={{ margin: "0.35rem 0 0", fontSize: "0.9rem", color: "var(--ws-text-muted, #6b7280)" }}>
            Configure your {solutionName} team size, systems of record, and sync velocity to estimate your monthly plan.
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "2rem" }}>
          {/* Controls Column */}
          <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
            {/* Design Partner Cohort Preview */}
            <div
              style={{
                padding: "0.75rem 1rem",
                borderRadius: "0.5rem",
                background: isDesignPartnerPreview ? "rgba(37,99,235,0.06)" : "var(--ws-bg-subtle, #f9fafb)",
                border: isDesignPartnerPreview ? "1px solid var(--ws-accent, #2563eb)" : "1px solid var(--ws-border, #e5e7eb)",
              }}
            >
              <label
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: "0.5rem",
                  cursor: "pointer",
                  fontSize: "0.85rem",
                  fontWeight: 600,
                  color: isDesignPartnerPreview ? "var(--ws-accent, #2563eb)" : "var(--ws-text, #111827)",
                }}
              >
                <input
                  type="checkbox"
                  checked={isDesignPartnerPreview}
                  onChange={(e) => setIsDesignPartnerPreview(e.target.checked)}
                  style={{ marginTop: "0.15rem", accentColor: "var(--ws-accent, #2563eb)" }}
                />
                <span>
                  Design Partner Cohort Estimate Preview (Subject to Eligibility Approval)
                  <span
                    style={{
                      display: "block",
                      fontSize: "0.75rem",
                      fontWeight: 400,
                      color: "var(--ws-text-muted, #6b7280)",
                      marginTop: "0.15rem",
                    }}
                  >
                    6-month evaluation program at $149.00/mo (Team allowances: 5 seats, 10 streams, 1,500 proposals/mo). Converts to standard Team at Month 7.
                  </span>
                </span>
              </label>
            </div>

            {/* Systems of Record selector */}
            <div>
              <label style={{ display: "block", fontSize: "0.875rem", fontWeight: 600, marginBottom: "0.5rem" }}>
                Active Systems of Record ({selectedSystems.length} selected)
              </label>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
                {availableSystems.map((sys) => {
                  const active = selectedSystems.includes(sys);
                  return (
                    <button
                      key={sys}
                      type="button"
                      onClick={() => toggleSystem(sys)}
                      style={{
                        padding: "0.35rem 0.75rem",
                        borderRadius: "0.375rem",
                        fontSize: "0.8rem",
                        border: active ? "1px solid var(--ws-accent, #2563eb)" : "1px solid var(--ws-border, #e5e7eb)",
                        background: active ? "rgba(37,99,235,0.08)" : "var(--ws-bg, #ffffff)",
                        color: active ? "var(--ws-accent, #2563eb)" : "var(--ws-text, #374151)",
                        cursor: "pointer",
                        fontWeight: active ? 600 : 400,
                        display: "flex",
                        alignItems: "center",
                        gap: "0.35rem",
                      }}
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
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
                <label style={{ fontSize: "0.875rem", fontWeight: 600 }}>Team Seats</label>
                <span style={{ fontSize: "0.875rem", fontWeight: 700, color: "var(--ws-accent, #2563eb)" }}>
                  {seats} {seats === 1 ? "seat" : "seats"}
                </span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                <input
                  type="range"
                  min={5}
                  max={50}
                  step={1}
                  value={seats}
                  onChange={(e) => setSeats(Number(e.target.value))}
                  style={{ flex: 1, accentColor: "var(--ws-accent, #2563eb)" }}
                />
                <div style={{ display: "flex", alignItems: "center", gap: "0.25rem" }}>
                  <button
                    type="button"
                    onClick={() => setSeats((s) => Math.max(5, s - 1))}
                    disabled={seats <= 5}
                    style={{
                      width: "1.75rem",
                      height: "1.75rem",
                      borderRadius: "0.25rem",
                      border: "1px solid var(--ws-border, #e5e7eb)",
                      background: "var(--ws-bg-subtle, #f9fafb)",
                      cursor: seats <= 5 ? "not-allowed" : "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    -
                  </button>
                  <button
                    type="button"
                    onClick={() => setSeats((s) => Math.min(50, s + 1))}
                    disabled={seats >= 50}
                    style={{
                      width: "1.75rem",
                      height: "1.75rem",
                      borderRadius: "0.25rem",
                      border: "1px solid var(--ws-border, #e5e7eb)",
                      background: "var(--ws-bg-subtle, #f9fafb)",
                      cursor: seats >= 50 ? "not-allowed" : "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    +
                  </button>
                </div>
              </div>
              <p style={{ margin: "0.25rem 0 0", fontSize: "0.75rem", color: "var(--ws-text-muted, #6b7280)" }}>
                Team base includes 5 seats. Additional seats: ${isAnnual && !isDesignPartnerPreview ? "23.20" : "29.00"}/seat/month.
              </p>
            </div>

            {/* Sync Streams Stepper */}
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
                <label style={{ fontSize: "0.875rem", fontWeight: 600 }}>Active Sync Streams</label>
                <span style={{ fontSize: "0.875rem", fontWeight: 700, color: "var(--ws-accent, #2563eb)" }}>
                  {syncStreams} concurrent {syncStreams === 1 ? "stream" : "streams"}
                </span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                <input
                  type="range"
                  min={10}
                  max={30}
                  step={1}
                  value={syncStreams}
                  onChange={(e) => setSyncStreams(Number(e.target.value))}
                  style={{ flex: 1, accentColor: "var(--ws-accent, #2563eb)" }}
                />
                <div style={{ display: "flex", alignItems: "center", gap: "0.25rem" }}>
                  <button
                    type="button"
                    onClick={() => setSyncStreams((s) => Math.max(10, s - 1))}
                    disabled={syncStreams <= 10}
                    style={{
                      width: "1.75rem",
                      height: "1.75rem",
                      borderRadius: "0.25rem",
                      border: "1px solid var(--ws-border, #e5e7eb)",
                      background: "var(--ws-bg-subtle, #f9fafb)",
                      cursor: syncStreams <= 10 ? "not-allowed" : "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    -
                  </button>
                  <button
                    type="button"
                    onClick={() => setSyncStreams((s) => Math.min(30, s + 1))}
                    disabled={syncStreams >= 30}
                    style={{
                      width: "1.75rem",
                      height: "1.75rem",
                      borderRadius: "0.25rem",
                      border: "1px solid var(--ws-border, #e5e7eb)",
                      background: "var(--ws-bg-subtle, #f9fafb)",
                      cursor: syncStreams >= 30 ? "not-allowed" : "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    +
                  </button>
                </div>
              </div>
              <p style={{ margin: "0.25rem 0 0", fontSize: "0.75rem", color: "var(--ws-text-muted, #6b7280)" }}>
                10 streams included (pooled). Additional standard streams: ${isAnnual && !isDesignPartnerPreview ? "6.40" : "8.00"}/stream/month.
              </p>
            </div>

            {/* AI Twin Proposal Packs */}
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
                <label style={{ fontSize: "0.875rem", fontWeight: 600 }}>Additional AI Proposal Packs</label>
                <span style={{ fontSize: "0.875rem", fontWeight: 700, color: "var(--ws-accent, #2563eb)" }}>
                  +{proposalPacks * 1000} proposals
                </span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                <input
                  type="range"
                  min={0}
                  max={10}
                  step={1}
                  value={proposalPacks}
                  onChange={(e) => setProposalPacks(Number(e.target.value))}
                  style={{ flex: 1, accentColor: "var(--ws-accent, #2563eb)" }}
                />
                <div style={{ display: "flex", alignItems: "center", gap: "0.25rem" }}>
                  <button
                    type="button"
                    onClick={() => setProposalPacks((p) => Math.max(0, p - 1))}
                    disabled={proposalPacks <= 0}
                    style={{
                      width: "1.75rem",
                      height: "1.75rem",
                      borderRadius: "0.25rem",
                      border: "1px solid var(--ws-border, #e5e7eb)",
                      background: "var(--ws-bg-subtle, #f9fafb)",
                      cursor: proposalPacks <= 0 ? "not-allowed" : "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    -
                  </button>
                  <button
                    type="button"
                    onClick={() => setProposalPacks((p) => Math.min(10, p + 1))}
                    disabled={proposalPacks >= 10}
                    style={{
                      width: "1.75rem",
                      height: "1.75rem",
                      borderRadius: "0.25rem",
                      border: "1px solid var(--ws-border, #e5e7eb)",
                      background: "var(--ws-bg-subtle, #f9fafb)",
                      cursor: proposalPacks >= 10 ? "not-allowed" : "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    +
                  </button>
                </div>
              </div>
              <p style={{ margin: "0.25rem 0 0", fontSize: "0.75rem", color: "var(--ws-text-muted, #6b7280)" }}>
                1,500 proposals included in Team. Packs of 1,000: ${isAnnual && !isDesignPartnerPreview ? "16.00" : "20.00"}/pack/month.
              </p>
            </div>
          </div>

          {/* Estimate Summary Box */}
          <div
            style={{
              background: "var(--ws-bg-subtle, #f9fafb)",
              borderRadius: "0.5rem",
              padding: "1.5rem",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              border: "1px solid var(--ws-border, #e5e7eb)",
            }}
          >
            <div>
              <p style={{ margin: "0 0 0.5rem", fontSize: "0.8rem", textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--ws-text-muted, #6b7280)" }}>
                Estimated Monthly Investment
              </p>
              <div style={{ display: "flex", alignItems: "baseline", gap: "0.5rem", marginBottom: "0.5rem" }}>
                <span style={{ fontSize: "2.5rem", fontWeight: 800, color: "var(--ws-text, #111827)" }}>
                  {estimate.display.monthlyEquivalentFormatted}
                </span>
                <span style={{ fontSize: "0.875rem", color: "var(--ws-text-muted, #6b7280)" }}>
                  /month {isAnnual && !isDesignPartnerPreview ? `(billed annually as ${estimate.display.totalInvoicedFormatted})` : "(billed monthly)"}
                </span>
              </div>
              {estimate.display.previewNotice && (
                <div style={{ margin: "0 0 1rem", padding: "0.5rem 0.75rem", background: "#fef3c7", borderRadius: "0.375rem", border: "1px solid #fde68a" }}>
                  <span style={{ fontSize: "0.75rem", fontWeight: 600, color: "#92400e" }}>
                    {estimate.display.previewNotice}
                  </span>
                </div>
              )}

              <div style={{ borderTop: "1px solid var(--ws-border, #e5e7eb)", paddingTop: "1rem", display: "flex", flexDirection: "column", gap: "0.5rem", fontSize: "0.875rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: "var(--ws-text-muted, #4b5563)" }}>
                    {isDesignPartnerPreview ? "Design Partner Cohort (5 seats):" : "Base Team Package (5 seats):"}
                  </span>
                  <span style={{ fontWeight: 600 }}>{estimate.display.baseFormatted}/mo</span>
                </div>
                {estimate.seats.additional > 0 && (
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span style={{ color: "var(--ws-text-muted, #4b5563)" }}>{estimate.seats.additional} Additional Seats:</span>
                    <span style={{ fontWeight: 600 }}>{estimate.display.seatsFormatted}/mo</span>
                  </div>
                )}
                {estimate.streams.excessStandard > 0 && (
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span style={{ color: "var(--ws-text-muted, #4b5563)" }}>{estimate.streams.excessStandard} Extra Sync Streams:</span>
                    <span style={{ fontWeight: 600 }}>{estimate.display.streamsFormatted}/mo</span>
                  </div>
                )}
                {estimate.proposals.additionalPacks > 0 && (
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span style={{ color: "var(--ws-text-muted, #4b5563)" }}>{estimate.proposals.additionalPacks} Twin Proposal Packs:</span>
                    <span style={{ fontWeight: 600 }}>{estimate.display.proposalsFormatted}/mo</span>
                  </div>
                )}
                <div style={{ display: "flex", justifyContent: "space-between", marginTop: "0.5rem", paddingTop: "0.5rem", borderTop: "1px dashed var(--ws-border, #e5e7eb)" }}>
                  <span style={{ color: "var(--ws-text-muted, #4b5563)" }}>Connected Systems:</span>
                  <span style={{ fontWeight: 600 }}>{selectedSystems.length} included</span>
                </div>
              </div>
            </div>

            <div style={{ marginTop: "1.5rem", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              <Link className="ws-btn ws-btn-primary" style={{ width: "100%", justifyContent: "center" }} href={signUpHref}>
                Start {solutionName} Workspace <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "0.8rem", color: "var(--ws-text-muted, #6b7280)" }}>
                <span>Already have a tenant?</span>
                <Link href={signInHref} style={{ color: "var(--ws-accent, #2563eb)", textDecoration: "underline" }}>
                  Sign in
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
