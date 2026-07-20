/**
 * LandingPage — Canonical marketing surface for IntegrateWise.
 *
 * Route contract:
 *   /  → this component
 *   /login → AppShell auth
 *   /auth/* → AuthCallback
 *
 * Served from `apps/web` only.  `docs/landing-page` remains a standalone
 * marketing preview and is NOT the app source of truth.
 */

import React from "react";
import { landingContent } from "@/content/landing";
import { useEffect } from "react";
import { trackPageView } from "@/lib/marketing-seo";

const BRAND = {
  forest: "#1a3a2a",
  forestBright: "#2f5a3d",
  paper: "#f4f0e8",
  paperDark: "#ece5d8",
  ink: "#1c1917",
  inkMuted: "#57534e",
};

const Nav = () => (
  <nav
    style={{
      position: "sticky",
      top: 0,
      zIndex: 50,
      backdropFilter: "blur(14px)",
      background: "rgba(244,240,232,0.72)",
      borderBottom: "1px solid rgba(28,25,23,0.06)",
    }}
  >
    <div
      style={{
        maxWidth: 1200,
        margin: "0 auto",
        padding: "14px 24px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div
          style={{
            width: 32,
            height: 32,
            borderRadius: 8,
            background: BRAND.forest,
            color: BRAND.paper,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 18,
            lineHeight: 1,
          }}
        >
          IW
        </div>
        <div style={{ fontWeight: 500, letterSpacing: "-0.01em" }}>IntegrateWise</div>
      </div>

      <div style={{ display: "flex", gap: 22, alignItems: "center" }}>
        {[
          "Platform",
          "Workbenches",
          "Capabilities",
          "Ecosystem",
          "Pricing",
          "Docs",
          "Developers",
          "Resources",
        ].map((item) => (
          <a
            key={item}
            href={`/${item.toLowerCase()}`}
            style={{ fontSize: 14, color: BRAND.inkMuted, textDecoration: "none", fontWeight: 400 }}
          >
            {item}
          </a>
        ))}
        <a href="/login" style={{ fontSize: 14, color: BRAND.inkMuted, textDecoration: "none" }}>
          Sign in
        </a>
        <a
          href="https://app.integratewise.ai/app?signup=1"
          style={{
            fontSize: 13,
            fontWeight: 500,
            color: BRAND.paper,
            background: BRAND.forest,
            textDecoration: "none",
            padding: "8px 14px",
            borderRadius: 999,
          }}
        >
          Start Free
        </a>
      </div>
    </div>
  </nav>
);

const Hero = () => (
  <section
    style={{
      padding: "90px 24px 70px",
      background: `linear-gradient(180deg, ${BRAND.paper} 0%, ${BRAND.paperDark} 100%)`,
    }}
  >
    <div
      style={{
        maxWidth: 1200,
        margin: "0 auto",
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: 56,
      }}
    >
      <div>
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            padding: "6px 12px",
            borderRadius: 999,
            border: "1px solid rgba(28,25,23,0.08)",
            background: "rgba(255,255,255,0.55)",
            fontSize: 12,
            fontWeight: 500,
            letterSpacing: "0.08em",
            color: BRAND.inkMuted,
            marginBottom: 22,
          }}
        >
          <span style={{ color: BRAND.forestBright }}>●</span>
          {landingContent.badge}
        </div>

        <h1
          style={{
            margin: 0,
            fontSize: "clamp(38px, 4vw, 62px)",
            lineHeight: 0.96,
            fontWeight: 500,
            letterSpacing: "-0.025em",
            color: BRAND.ink,
          }}
        >
          {landingContent.headline}
        </h1>

        <p
          style={{
            marginTop: 20,
            fontSize: 18,
            color: BRAND.inkMuted,
            lineHeight: 1.45,
            maxWidth: 560,
          }}
        >
          {landingContent.subheadline}
        </p>

        <div style={{ marginTop: 30, display: "flex", gap: 12, alignItems: "center" }}>
          <a
            href="https://app.integratewise.ai/app?signup=1"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "12px 18px",
              borderRadius: 999,
              background: BRAND.forest,
              color: BRAND.paper,
              textDecoration: "none",
              fontSize: 14,
              fontWeight: 500,
            }}
          >
            {landingContent.ctaPrimary.label}
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path
                d="M3 8h10M9 4l4 4-4 4"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            </svg>
          </a>
          <a
            href={landingContent.ctaSecondary.href}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "12px 18px",
              borderRadius: 999,
              border: "1px solid rgba(28,25,23,0.12)",
              color: BRAND.ink,
              textDecoration: "none",
              fontSize: 14,
              fontWeight: 500,
              background: "rgba(255,255,255,0.45)",
            }}
          >
            {landingContent.ctaSecondary.label}
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <polygon points="5,3 13,8 5,15" />
            </svg>
          </a>
        </div>

        <div
          style={{
            marginTop: 30,
            display: "flex",
            gap: 16,
            flexWrap: "wrap",
            color: BRAND.inkMuted,
            fontSize: 13,
          }}
        >
          {landingContent.trust.map((item) => (
            <span key={item} style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
              <span style={{ color: BRAND.forestBright }}>✓</span> {item}
            </span>
          ))}
        </div>
      </div>

      <div
        style={{
          position: "relative",
          padding: 24,
          background: "rgba(28,25,23,0.03)",
          border: "1px solid rgba(28,25,23,0.07)",
          borderRadius: 20,
        }}
      >
        <div style={{ display: "flex", justifyContent: "center", gap: 8, marginBottom: 10 }}>
          {[
            { id: "chatgpt", bg: "#10a37f" },
            { id: "claude", bg: "#d97706" },
            { id: "perplexity", bg: "#1B045D" },
            { id: "hermes", bg: BRAND.ink },
          ].map((a) => (
            <div
              key={a.id}
              style={{
                width: 38,
                height: 38,
                borderRadius: 10,
                background: a.bg,
                color: "white",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 12,
                fontWeight: 600,
                border: "1px solid rgba(255,255,255,0.12)",
              }}
            >
              {a.id[0].toUpperCase()}
            </div>
          ))}
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: 10,
              border: "1px dashed rgba(28,25,23,0.35)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 12,
              color: BRAND.inkMuted,
              letterSpacing: "0.08em",
            }}
          >
            More
          </div>
        </div>

        <div
          style={{
            textAlign: "center",
            margin: "18px 0 14px",
            fontWeight: 500,
            color: BRAND.forest,
            fontSize: 14,
            letterSpacing: "0.06em",
          }}
        >
          UNIVERSAL CAPABILITY FABRIC
          <div style={{ fontSize: 12, color: BRAND.inkMuted, marginTop: 6, fontWeight: 400 }}>
            Human intent → Governed execution
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 8,
            justifyContent: "center",
            color: BRAND.inkMuted,
            fontSize: 12,
          }}
        >
          {landingContent.connectors.map((name) => (
            <span
              key={name}
              style={{
                padding: "6px 10px",
                borderRadius: 999,
                background: "rgba(255,255,255,0.55)",
                border: "1px solid rgba(28,25,23,0.08)",
              }}
            >
              {name}
            </span>
          ))}
        </div>

        <div
          style={{
            marginTop: 16,
            textAlign: "center",
            color: BRAND.inkMuted,
            fontSize: 13,
            display: "flex",
            justifyContent: "center",
            gap: 18,
          }}
        >
          {landingContent.spinePillars.map((item) => (
            <span key={item}>{item}</span>
          ))}
        </div>
      </div>
    </div>
  </section>
);

const Manifesto = () => (
  <section
    style={{
      padding: "70px 24px",
      background: BRAND.paper,
      borderTop: "1px solid rgba(28,25,23,0.07)",
    }}
  >
    <div style={{ maxWidth: 980, margin: "0 auto", textAlign: "center" }}>
      <h2
        style={{ margin: 0, fontSize: "clamp(26px, 3vw, 38px)", fontWeight: 500, color: BRAND.ink }}
      >
        Humans Were Never Meant to Be the Human API. AI Comes to Work With You.
      </h2>
      <p
        style={{
          marginTop: 16,
          color: BRAND.inkMuted,
          lineHeight: 1.6,
          maxWidth: 760,
          marginLeft: "auto",
          marginRight: "auto",
        }}
      >
        IntegrateWise is not another AI chat layer. It is an operational continuity platform that
        brings governed AI into the work you already do: inside your inbox, calendar, CRM, support
        queue, repo, and runway view—without taking your work to AI.
      </p>
      <div
        style={{
          marginTop: 20,
          display: "flex",
          gap: 12,
          justifyContent: "center",
          flexWrap: "wrap",
        }}
      >
        <a
          href={landingContent.ctaPrimary.href}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 10,
            padding: "12px 18px",
            borderRadius: 999,
            background: BRAND.forest,
            color: BRAND.paper,
            textDecoration: "none",
            fontSize: 14,
            fontWeight: 500,
          }}
        >
          {landingContent.ctaPrimary.label}
        </a>
        <a
          href={landingContent.ctaSecondary.href}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 10,
            padding: "12px 18px",
            borderRadius: 999,
            border: "1px solid rgba(28,25,23,0.12)",
            color: BRAND.ink,
            textDecoration: "none",
            fontSize: 14,
            fontWeight: 500,
            background: "rgba(255,255,255,0.45)",
          }}
        >
          {landingContent.ctaSecondary.label}
        </a>
      </div>
    </div>
  </section>
);

const SocialProof = () => (
  <section style={{ padding: "36px 24px", background: BRAND.paperDark }}>
    <div style={{ maxWidth: 1100, margin: "0 auto", textAlign: "center" }}>
      <div
        style={{
          marginBottom: 24,
          fontSize: 13,
          fontWeight: 500,
          letterSpacing: "0.14em",
          color: BRAND.inkMuted,
        }}
      >
        TRUSTED BY INNOVATIVE TEAMS
      </div>
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          gap: 28,
          flexWrap: "wrap",
          opacity: 0.75,
        }}
      >
        {[
          "GrowthX",
          "Rocketlane",
          "Razorpay",
          "Chargebee",
          "RedBus",
          "Postman",
          "Zeta",
          "Whatfix",
        ].map((name) => (
          <div key={name} style={{ fontWeight: 500, color: BRAND.inkMuted }}>
            {name}
          </div>
        ))}
      </div>
    </div>
  </section>
);

const Problem = () => (
  <section
    style={{
      padding: "70px 24px",
      background: BRAND.paper,
      borderTop: "1px solid rgba(28,25,23,0.07)",
    }}
  >
    <div style={{ maxWidth: 1100, margin: "0 auto" }}>
      <div style={{ textAlign: "center", marginBottom: 36 }}>
        <div
          style={{
            marginBottom: 10,
            fontSize: 13,
            fontWeight: 500,
            letterSpacing: "0.12em",
            color: BRAND.forestBright,
          }}
        >
          THE PROBLEM
        </div>
        <h2
          style={{
            margin: 0,
            fontSize: "clamp(26px, 3vw, 38px)",
            fontWeight: 500,
            color: BRAND.ink,
          }}
        >
          Humans have become the system.
        </h2>
        <p
          style={{
            marginTop: 16,
            color: BRAND.inkMuted,
            maxWidth: 720,
            marginLeft: "auto",
            marginRight: "auto",
          }}
        >
          Most organizations still rely on people to be the API, the context engine, the memory
          layer, the integration layer, the decision router, and the AI prompt engineer. That’s not
          scalability. That’s operational debt.
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
        {[
          "Human API",
          "Context Engine",
          "Memory Layer",
          "Integration Layer",
          "Decision Router",
          "AI Prompt Engineer",
        ].map((item) => (
          <div
            key={item}
            style={{
              padding: "18px 20px",
              background: BRAND.paperDark,
              border: "1px solid rgba(28,25,23,0.08)",
              borderRadius: 16,
              color: BRAND.inkMuted,
            }}
          >
            {item}
          </div>
        ))}
      </div>
    </div>
  </section>
);

const Shift = () => (
  <section
    style={{
      padding: "70px 24px",
      background: BRAND.paperDark,
      borderTop: "1px solid rgba(28,25,23,0.07)",
    }}
  >
    <div style={{ maxWidth: 1100, margin: "0 auto", textAlign: "center" }}>
      <div
        style={{
          marginBottom: 10,
          fontSize: 13,
          fontWeight: 500,
          letterSpacing: "0.12em",
          color: BRAND.forestBright,
        }}
      >
        THE SHIFT
      </div>
      <h2
        style={{ margin: 0, fontSize: "clamp(26px, 3vw, 38px)", fontWeight: 500, color: BRAND.ink }}
      >
        Don’t bring work to AI. Bring AI to work with you.
      </h2>
      <p
        style={{
          marginTop: 16,
          color: BRAND.inkMuted,
          maxWidth: 720,
          marginLeft: "auto",
          marginRight: "auto",
        }}
      >
        AI should observe, understand, remember, collaborate, recommend, wait for approval, execute,
        and learn—from inside the work itself.
      </p>

      <div
        style={{
          marginTop: 28,
          display: "flex",
          flexWrap: "wrap",
          gap: 10,
          justifyContent: "center",
        }}
      >
        {[
          "Observe",
          "Understand",
          "Remember",
          "Collaborate",
          "Recommend",
          "Approve",
          "Execute",
          "Learn",
        ].map((step) => (
          <span
            key={step}
            style={{
              padding: "8px 14px",
              borderRadius: 999,
              border: "1px solid rgba(28,25,23,0.12)",
              background: "rgba(255,255,255,0.45)",
              fontSize: 13,
              fontWeight: 500,
              color: BRAND.ink,
            }}
          >
            {step}
          </span>
        ))}
      </div>
    </div>
  </section>
);

const Doctrine = () => (
  <section
    style={{
      padding: "70px 24px",
      background: BRAND.paper,
      borderTop: "1px solid rgba(28,25,23,0.07)",
    }}
  >
    <div style={{ maxWidth: 1100, margin: "0 auto" }}>
      <div style={{ textAlign: "center", marginBottom: 36 }}>
        <div
          style={{
            marginBottom: 10,
            fontSize: 13,
            fontWeight: 500,
            letterSpacing: "0.12em",
            color: BRAND.forestBright,
          }}
        >
          THE INTEGRATEWISE DOCTRINE
        </div>
        <h2
          style={{
            margin: 0,
            fontSize: "clamp(26px, 3vw, 38px)",
            fontWeight: 500,
            color: BRAND.ink,
          }}
        >
          A coherent operating model, not a collection of features.
        </h2>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 16 }}>
        {landingContent.doctrine.map((item) => (
          <div
            key={item.title}
            style={{
              padding: "22px 20px",
              background: BRAND.paperDark,
              border: "1px solid rgba(28,25,23,0.08)",
              borderRadius: 16,
            }}
          >
            <div style={{ fontWeight: 500, color: BRAND.ink }}>{item.title}</div>
            <div style={{ marginTop: 8, fontSize: 14, color: BRAND.inkMuted, lineHeight: 1.5 }}>
              {item.body}
            </div>
          </div>
        ))}
      </div>

      <div
        style={{
          marginTop: 28,
          padding: "22px 24px",
          borderRadius: 16,
          border: "1px solid rgba(28,25,23,0.1)",
          background: "rgba(28,25,23,0.03)",
          color: BRAND.inkMuted,
          lineHeight: 1.6,
        }}
      >
        {landingContent.oneSentence}
      </div>
    </div>
  </section>
);

const Workbenches = () => {
  const ROLES = [
    "Founder",
    "Sales",
    "Marketing",
    "Account Success",
    "Customer Success",
    "Product",
    "Engineering",
    "Operations",
    "Support",
    "Finance",
    "HR",
    "Governance",
  ];

  return (
    <section
      id="workbenches"
      style={{
        padding: "70px 24px",
        background: BRAND.paperDark,
        borderTop: "1px solid rgba(28,25,23,0.07)",
      }}
    >
      <div style={{ maxWidth: 1100, margin: "0 auto", textAlign: "center" }}>
        <div
          style={{
            marginBottom: 10,
            fontSize: 13,
            fontWeight: 500,
            letterSpacing: "0.12em",
            color: BRAND.forestBright,
          }}
        >
          BUILT FOR EVERY WORKBENCH.
        </div>
        <h2
          style={{
            margin: 0,
            fontSize: "clamp(26px, 3vw, 38px)",
            fontWeight: 500,
            color: BRAND.ink,
          }}
        >
          One platform.
          <br />
          Twelve operational workbenches.
        </h2>

        <div
          style={{ marginTop: 44, display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}
        >
          {ROLES.map((role) => (
            <div
              key={role}
              style={{
                padding: "22px 14px",
                background: BRAND.paper,
                border: "1px solid rgba(28,25,23,0.09)",
                borderRadius: 16,
                fontWeight: 500,
                color: BRAND.ink,
                fontSize: 14,
              }}
            >
              {role}
            </div>
          ))}
        </div>

        <div style={{ marginTop: 26 }}>
          <a
            href="/workbenches"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "12px 18px",
              borderRadius: 999,
              border: "1px solid rgba(28,25,23,0.15)",
              color: BRAND.ink,
              textDecoration: "none",
              fontSize: 14,
              fontWeight: 500,
              background: "rgba(255,255,255,0.45)",
            }}
          >
            Explore All Workbenches
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path
                d="M3 8h10M9 4l4 4-4 4"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            </svg>
          </a>
        </div>
      </div>
    </section>
  );
};

const Identity = () => (
  <section
    style={{
      padding: "70px 24px",
      background: BRAND.paper,
      borderTop: "1px solid rgba(28,25,23,0.07)",
    }}
  >
    <div style={{ maxWidth: 1100, margin: "0 auto", textAlign: "center" }}>
      <div
        style={{
          marginBottom: 10,
          fontSize: 13,
          fontWeight: 500,
          letterSpacing: "0.12em",
          color: BRAND.forestBright,
        }}
      >
        ONE IDENTITY
      </div>
      <h2
        style={{ margin: 0, fontSize: "clamp(26px, 3vw, 38px)", fontWeight: 500, color: BRAND.ink }}
      >
        The Last Auth to Your Entire Ecosystem.
      </h2>
      <p
        style={{
          marginTop: 16,
          color: BRAND.inkMuted,
          maxWidth: 720,
          marginLeft: "auto",
          marginRight: "auto",
        }}
      >
        One authentication layer. One identity. One approval model. One trust boundary for users,
        AI, agents, and applications.
      </p>
      <div
        style={{
          marginTop: 26,
          display: "flex",
          gap: 12,
          justifyContent: "center",
          flexWrap: "wrap",
        }}
      >
        {landingContent.pillars.slice(0, 6).map((item) => (
          <div
            key={item.title}
            style={{
              padding: "14px 18px",
              borderRadius: 14,
              border: "1px solid rgba(28,25,23,0.1)",
              background: "rgba(255,255,255,0.45)",
              minWidth: 180,
              textAlign: "left",
            }}
          >
            <div style={{ fontWeight: 500, color: BRAND.ink }}>{item.title}</div>
            <div style={{ marginTop: 6, fontSize: 13, color: BRAND.inkMuted, lineHeight: 1.45 }}>
              {item.body}
            </div>
          </div>
        ))}
      </div>
    </div>
  </section>
);

const Model = () => (
  <section
    style={{
      padding: "70px 24px",
      background: BRAND.paperDark,
      borderTop: "1px solid rgba(28,25,23,0.07)",
    }}
  >
    <div style={{ maxWidth: 1100, margin: "0 auto", textAlign: "center" }}>
      <div
        style={{
          marginBottom: 10,
          fontSize: 13,
          fontWeight: 500,
          letterSpacing: "0.12em",
          color: BRAND.forestBright,
        }}
      >
        PLATFORM MODEL
      </div>
      <h2
        style={{ margin: 0, fontSize: "clamp(26px, 3vw, 38px)", fontWeight: 500, color: BRAND.ink }}
      >
        One operating model across humans, agents, tools, and AI.
      </h2>
      <p
        style={{
          marginTop: 16,
          color: BRAND.inkMuted,
          maxWidth: 780,
          marginLeft: "auto",
          marginRight: "auto",
        }}
      >
        IntegrateWise unifies capability abstraction, shared operational memory, governed execution,
        and continuity so work continues instead of restarting across every handoff.
      </p>

      <div
        style={{
          marginTop: 28,
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: 16,
        }}
      >
        {[
          { title: "Identity", body: "One auth and trust boundary across the whole ecosystem." },
          {
            title: "Capabilities",
            body: "Applications expose what they can do. The platform fulfills it.",
          },
          { title: "AI", body: "Context-aware assistance embedded inside operational work." },
          {
            title: "Agents",
            body: "Coordination through shared operational memory and governed contracts.",
          },
          {
            title: "Governance",
            body: "Explainable, attributable, approved, auditable, and reversible execution.",
          },
          {
            title: "Continuity",
            body: "Operational memory survives model, user, session, and application changes.",
          },
        ].map((item) => (
          <div
            key={item.title}
            style={{
              padding: "22px 20px",
              background: BRAND.paper,
              border: "1px solid rgba(28,25,23,0.08)",
              borderRadius: 16,
            }}
          >
            <div style={{ fontWeight: 500, color: BRAND.ink }}>{item.title}</div>
            <div style={{ marginTop: 8, fontSize: 14, color: BRAND.inkMuted, lineHeight: 1.5 }}>
              {item.body}
            </div>
          </div>
        ))}
      </div>
    </div>
  </section>
);

const FinalCTA = () => (
  <section
    style={{
      padding: "70px 24px",
      background: BRAND.paper,
      borderTop: "1px solid rgba(28,25,23,0.07)",
    }}
  >
    <div style={{ maxWidth: 900, margin: "0 auto", textAlign: "center" }}>
      <h2
        style={{ margin: 0, fontSize: "clamp(26px, 3vw, 38px)", fontWeight: 500, color: BRAND.ink }}
      >
        The platform where AI comes to work with you.
      </h2>
      <p
        style={{
          marginTop: 16,
          color: BRAND.inkMuted,
          maxWidth: 620,
          marginLeft: "auto",
          marginRight: "auto",
        }}
      >
        Move from AI chat to governed operational continuity.
      </p>
      <div
        style={{
          marginTop: 28,
          display: "flex",
          gap: 12,
          justifyContent: "center",
          flexWrap: "wrap",
        }}
      >
        <a
          href="https://app.integratewise.ai/app?signup=1"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            padding: "12px 18px",
            borderRadius: 999,
            background: BRAND.forest,
            color: BRAND.paper,
            textDecoration: "none",
            fontSize: 14,
            fontWeight: 500,
          }}
        >
          Start Free
        </a>
        <a
          href={landingContent.ctaSecondary.href}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            padding: "12px 18px",
            borderRadius: 999,
            border: "1px solid rgba(28,25,23,0.12)",
            color: BRAND.ink,
            textDecoration: "none",
            fontSize: 14,
            fontWeight: 500,
            background: "rgba(255,255,255,0.45)",
          }}
        >
          {landingContent.ctaSecondary.label}
        </a>
      </div>
    </div>
  </section>
);

const LandingPage = () => {
  useEffect(() => {
    trackPageView("/");
  }, []);

  return (
    <div
      style={{
        background: BRAND.paper,
        color: BRAND.ink,
        fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Inter", "Segoe UI"',
      }}
    >
      <Nav />
      <Hero />
      <Manifesto />
      <SocialProof />
      <Problem />
      <Shift />
      <Doctrine />
      <Workbenches />
      <Identity />
      <Model />
      <FinalCTA />
    </div>
  );
};

export default LandingPage;
