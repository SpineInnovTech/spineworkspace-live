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

const BRAND = {
  forest: "#1a3a2a",
  forestBright: "#2f5a3d",
  forestLight: "#4a7c59",
  paper: "#f4f0e8",
  paperDark: "#ece5d8",
  ink: "#1c1917",
  inkMuted: "#57534e",
  gold: "#c9a84c",
  goldSoft: "rgba(201,168,76,0.18)",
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
        {["Platform", "Workbenches", "Capabilities", "Ecosystem", "Pricing", "Developers", "Resources"].map(
          (item) => (
            <a
              key={item}
              href={`https://app.integratewise.ai/${item.toLowerCase()}`}
              style={{
                fontSize: 14,
                color: BRAND.inkMuted,
                textDecoration: "none",
                fontWeight: 400,
              }}
            >
              {item}
            </a>
          )
        )}
        <a href="https://app.integratewise.ai/login" style={{ fontSize: 14, color: BRAND.inkMuted, textDecoration: "none" }}>
          Sign in
        </a>
        <a
          href="https://app.integratewise.ai/signup"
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
    <div style={{ maxWidth: 1200, margin: "0 auto", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 56 }}>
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
          AI-NATIVE. OPERATIONAL. GOVERNED.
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
          Your <span style={{ color: BRAND.forestBright }}>Last Auth</span>
          <br />
          to Complete Your Ecosystem.
        </h1>

        <p
          style={{
            marginTop: 20,
            fontSize: 18,
            color: BRAND.inkMuted,
            lineHeight: 1.45,
            maxWidth: 500,
          }}
        >
          One authentication. Every capability. Everywhere you work.
        </p>

        <p
          style={{
            marginTop: 14,
            fontSize: 15,
            color: BRAND.inkMuted,
            lineHeight: 1.55,
            maxWidth: 480,
          }}
        >
          Connect your AI, business applications, and teams into a single operational capability
          fabric. Stay in ChatGPT, Claude, or your Workbench while IntegrateWise securely
          executes across your entire ecosystem.
        </p>

        <div style={{ marginTop: 30, display: "flex", gap: 12, alignItems: "center" }}>
          <a
            href="https://app.integratewise.ai/signup"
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
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
          </a>
          <a
            href="https://app.integratewise.ai/demo"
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
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <polygon points="5,3 13,8 5,13" fill="currentColor" />
            </svg>
            Watch Demo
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
          <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
            <span style={{ color: BRAND.forestBright }}>✓</span> Enterprise grade security
          </span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
            <span style={{ color: BRAND.forestBright }}>✓</span> SOC 2
          </span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
            <span style={{ color: BRAND.forestBright }}>✓</span> GDPR
          </span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
            <span style={{ color: BRAND.forestBright }}>✓</span> HIPAA
          </span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
            <span style={{ color: BRAND.forestBright }}>✓</span> ISO 27001
          </span>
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
          {[
            "Salesforce",
            "HubSpot",
            "Slack",
            "Teams",
            "Gmail",
            "Outlook",
            "Notion",
            "Drive",
            "GitHub",
            "Jira",
            "Linear",
            "Confluence",
            "Zoom",
            "Twilio",
            "Aircall",
            "200+ more",
          ].map((name) => (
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
          <span>Memory</span>
          <span>Context</span>
          <span>Intelligence</span>
          <span>Governance</span>
          <span>Continuity</span>
        </div>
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
      <div style={{ display: "flex", justifyContent: "center", gap: 28, flexWrap: "wrap", opacity: 0.75 }}>
        {["GrowthX", "Rocketlane", "Razorpay", "Chargebee", "RedBus", "Postman", "Zeta", "Whatfix"].map((name) => (
          <div key={name} style={{ fontWeight: 500, color: BRAND.inkMuted }}>
            {name}
          </div>
        ))}
      </div>
    </div>
  </section>
);

const IntentExecution = () => (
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
          HUMAN INTENT → EXECUTION
        </div>
        <h2 style={{ margin: 0, fontSize: "clamp(26px, 3vw, 38px)", fontWeight: 500, color: BRAND.ink }}>
          You think in work.
          <br />
          We handle the rest.
        </h2>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: 16,
        }}
      >
        {[
          { title: "Call Sarah", desc: "Best available calling provider", icon: "📞" },
          { title: "Email the customer", desc: "Gmail, Outlook, or CRM Email", icon: "✉️" },
          { title: "Create a task", desc: "Jira, GitHub, Linear, or Notion", icon: "✅" },
          { title: "Find the roadmap", desc: "Notion, Confluence, Google Docs", icon: "🔍" },
          { title: "Schedule follow-up", desc: "Google Calendar or Outlook", icon: "📅" },
          { title: "Approve renewal", desc: "CRM + Governance workflow", icon: "🛡️" },
        ].map((item) => (
          <div
            key={item.title}
            style={{
              padding: "22px 20px",
              background: BRAND.paperDark,
              border: "1px solid rgba(28,25,23,0.08)",
              borderRadius: 16,
            }}
          >
            <div style={{ fontSize: 24, marginBottom: 10 }}>{item.icon}</div>
            <div style={{ fontWeight: 500, color: BRAND.ink }}>{item.title}</div>
            <div style={{ marginTop: 6, fontSize: 14, color: BRAND.inkMuted, lineHeight: 1.5 }}>{item.desc}</div>
            <div
              style={{
                marginTop: 12,
                fontSize: 12,
                fontWeight: 500,
                color: BRAND.forestBright,
                letterSpacing: "0.08em",
              }}
            >
              EXECUTED
            </div>
          </div>
        ))}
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
      style={{ padding: "70px 24px", background: BRAND.paperDark, borderTop: "1px solid rgba(28,25,23,0.07)" }}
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
        <h2 style={{ margin: 0, fontSize: "clamp(26px, 3vw, 38px)", fontWeight: 500, color: BRAND.ink }}>
          One platform.
          <br />
          Twelve operational workbenches.
        </h2>

        <div
          style={{
            marginTop: 44,
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: 14,
          }}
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
            href="https://app.integratewise.ai/workbenches"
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
              <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
          </a>
        </div>
      </div>
    </section>
  );
};

const Why = () => (
  <section
    id="why"
    style={{ padding: "70px 24px", background: BRAND.paper, borderTop: "1px solid rgba(28,25,23,0.08)" }}
  >
    <div style={{ maxWidth: 1100, margin: "0 auto", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 22 }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <div
          style={{
            marginBottom: 6,
            fontSize: 13,
            fontWeight: 500,
            letterSpacing: "0.12em",
            color: BRAND.forestBright,
          }}
        >
          WHY INTEGRATEWISE
        </div>

        {[
          {
            title: "Adaptive Spine",
            body: "A continuously evolving operational memory across your organization.",
          },
          {
            title: "Universal Capability Fabric",
            body: "Translate human intent into governed execution across any system.",
          },
          {
            title: "AI-Native",
            body: "Works where users already work — inside their AI assistants.",
          },
          {
            title: "Enterprise Governance",
            body: "Policies, approvals, audit trails, and operational trust built in.",
          },
        ].map((item) => (
          <div
            key={item.title}
            style={{
              display: "flex",
              gap: 14,
              padding: "18px 18px",
              background: BRAND.paperDark,
              border: "1px solid rgba(28,25,23,0.09)",
              borderRadius: 16,
            }}
          >
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: 10,
                background: "rgba(47,90,61,0.10)",
                border: "1px solid rgba(47,90,61,0.22)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 18,
              }}
            >
              {item.title === "Adaptive Spine" && "🌳"}
              {item.title === "Universal Capability Fabric" && "🔀"}
              {item.title === "AI-Native" && "✨"}
              {item.title === "Enterprise Governance" && "🛡️"}
            </div>
            <div>
              <div style={{ fontWeight: 500, color: BRAND.ink, letterSpacing: "-0.005em" }}>{item.title}</div>
              <div style={{ marginTop: 4, fontSize: 14, color: BRAND.inkMuted, lineHeight: 1.5 }}>{item.body}</div>
            </div>
          </div>
        ))}
      </div>

      <div
        style={{
          padding: "28px 26px",
          background: `linear-gradient(160deg, ${BRAND.forest} 0%, ${BRAND.forestBright} 100%)`,
          borderRadius: 20,
          color: BRAND.paper,
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div style={{ position: "relative", zIndex: 1 }}>
          <div style={{ fontSize: 16, fontWeight: 500, marginBottom: 22 }}>Your data. Your control.</div>
          {[
            "Zero data training",
            "Tenant isolation",
            "Role-based access",
            "Full audit history",
          ].map((line) => (
            <div key={line} style={{ display: "flex", gap: 10, marginBottom: 12, fontSize: 14 }}>
              <span style={{ color: BRAND.gold }}>•</span>
              <span>{line}</span>
            </div>
          ))}
        </div>
      </div>
    </div>

    <div
      style={{
        marginTop: 70,
        padding: "70px 24px",
        background: `linear-gradient(180deg, ${BRAND.forest} 0%, #0f2218 100%)`,
        color: BRAND.paper,
      }}
    >
      <div
        style={{
          maxWidth: 1100,
          margin: "0 auto",
          display: "grid",
          gridTemplateColumns: "1fr 1.2fr 1fr",
          gap: 36,
          alignItems: "center",
        }}
      >
        <div>
          <div
            style={{
              fontSize: "clamp(24px, 2.8vw, 34px)",
              fontStyle: "normal",
              lineHeight: 1.08,
              letterSpacing: "-0.012em",
            }}
          >
            Your AI already knows language.
          </div>
          <div
            style={{
              fontSize: "clamp(24px, 2.8vw, 34px)",
              fontStyle: "normal",
              lineHeight: 1.08,
              letterSpacing: "-0.012em",
              marginTop: 8,
            }}
          >
            Now let it know <span style={{ color: BRAND.gold }}>your business.</span>
          </div>
        </div>

        <div style={{ textAlign: "center" }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: 7,
                background: BRAND.paper,
                color: BRAND.forest,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 600,
                fontSize: 13,
              }}
            >
              IW
            </div>
            <div style={{ fontWeight: 500, fontSize: 15, letterSpacing: "-0.01em" }}>IntegrateWise</div>
          </div>
          <div
            style={{
              marginTop: 16,
              fontSize: 18,
              fontWeight: 500,
              color: BRAND.gold,
              lineHeight: 1.25,
            }}
          >
            Your Last Auth to Complete Your Ecosystem.
          </div>
          <div style={{ marginTop: 10, fontSize: 13, opacity: 0.55, letterSpacing: "0.02em" }}>
            Connect once. Work everywhere.
          </div>
        </div>

        <div style={{ textAlign: "right" }}>
          <a
            href="https://app.integratewise.ai/signup"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "14px 22px",
              borderRadius: 999,
              background: BRAND.forestBright,
              color: BRAND.paper,
              textDecoration: "none",
              fontSize: 15,
              fontWeight: 500,
            }}
          >
            Start Your Free Trial
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
          </a>
          <div
            style={{
              marginTop: 12,
              display: "flex",
              gap: 8,
              alignItems: "center",
              justifyContent: "flex-end",
              opacity: 0.55,
              fontSize: 12,
            }}
          >
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <circle cx="6" cy="6" r="4.5" stroke="currentColor" strokeWidth="0.8" />
              <path d="M4 6l1.5 1.5L8 4" stroke="currentColor" strokeWidth="0.8" />
            </svg>
            No credit card required
          </div>
        </div>
      </div>

      <div
        style={{
          maxWidth: 1100,
          margin: "70px auto 0",
          paddingTop: 16,
          borderTop: "1px solid rgba(255,255,255,0.08)",
          display: "grid",
          gridTemplateColumns: "2fr 1fr 1fr 1fr",
          gap: 36,
          fontSize: 13,
          opacity: 0.7,
        }}
      >
        <div>
          <div style={{ fontWeight: 500, marginBottom: 8 }}>IntegrateWise</div>
          <div style={{ maxWidth: 260, lineHeight: 1.55 }}>
            Your last auth to complete your ecosystem. Connect once. Work everywhere.
          </div>
        </div>
        <div>
          <div style={{ fontSize: 11, letterSpacing: "0.12em", marginBottom: 10, opacity: 0.5 }}>PLATFORM</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
            {["Capability Fabric", "Adaptive Spine", "Workbenches", "Governance"].map((item) => (
              <a key={item} href="https://app.integratewise.ai/auth" style={{ color: BRAND.paper, textDecoration: "none" }}>
                {item}
              </a>
            ))}
          </div>
        </div>
        <div>
          <div style={{ fontSize: 11, letterSpacing: "0.12em", marginBottom: 10, opacity: 0.5 }}>COMPANY</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
            {["About", "Careers", "Customers", "Press"].map((item) => (
              <a key={item} href="https://app.integratewise.ai/auth" style={{ color: BRAND.paper, textDecoration: "none" }}>
                {item}
              </a>
            ))}
          </div>
        </div>
        <div>
          <div style={{ fontSize: 11, letterSpacing: "0.12em", marginBottom: 10, opacity: 0.5 }}>RESOURCES</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
            {["Documentation", "Security", "Changelog", "Status"].map((item) => (
              <a key={item} href="https://app.integratewise.ai/auth" style={{ color: BRAND.paper, textDecoration: "none" }}>
                {item}
              </a>
            ))}
          </div>
        </div>
      </div>

      <div
        style={{
          maxWidth: 1100,
          margin: "18px auto 0",
          paddingTop: 14,
          borderTop: "1px solid rgba(255,255,255,0.07)",
          display: "flex",
          justifyContent: "space-between",
          fontSize: 12,
          opacity: 0.45,
        }}
      >
        <span>© 2026 IntegrateWise, Inc.</span>
        <span style={{ letterSpacing: "0.1em" }}>CONNECT ONCE · WORK EVERYWHERE</span>
      </div>
    </div>
  </section>
);

const LandingPage = () => {
  return (
    <div style={{ background: BRAND.paper, color: BRAND.ink, fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Inter", "Segoe UI"' }}>
      <Nav />
      <Hero />
      <SocialProof />
      <IntentExecution />
      <Workbenches />
      <Why />
    </div>
  );
};

export default LandingPage;
