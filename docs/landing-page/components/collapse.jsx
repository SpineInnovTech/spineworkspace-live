// Section 05 — The Collapse: complexity → Priya's workspace
// The graph shrinks behind, a clean workspace appears in front.

const Collapse = () => {
  return (
    <section
      id="collapse"
      className="section"
      style={{ position: "relative", overflow: "hidden", padding: "clamp(96px, 12vh, 160px) 0" }}
    >
      {/* Faint network echo behind */}
      <div
        aria-hidden
        style={{
          position: "absolute",
          inset: 0,
          opacity: 0.35,
          pointerEvents: "none",
          maskImage: "radial-gradient(ellipse at center, black 0%, transparent 70%)",
          WebkitMaskImage: "radial-gradient(ellipse at center, black 0%, transparent 70%)",
        }}
      >
        <svg width="100%" height="100%" viewBox="0 0 1000 700" preserveAspectRatio="xMidYMid slice">
          {Array.from({ length: 40 }).map((_, i) => {
            const a1 = (i / 40) * Math.PI * 2;
            const a2 = ((i * 3.7) / 40) * Math.PI * 2;
            const r1 = 220 + Math.random() * 60;
            const r2 = 240 + Math.random() * 60;
            const x1 = 500 + Math.cos(a1) * r1;
            const y1 = 350 + Math.sin(a1) * r1;
            const x2 = 500 + Math.cos(a2) * r2;
            const y2 = 350 + Math.sin(a2) * r2;
            return (
              <line
                key={i}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="var(--forest-2)"
                strokeWidth="0.6"
                opacity="0.5"
              />
            );
          })}
          {Array.from({ length: 24 }).map((_, i) => {
            const a = (i / 24) * Math.PI * 2;
            const r = 230 + Math.random() * 70;
            return (
              <circle
                key={i}
                cx={500 + Math.cos(a) * r}
                cy={350 + Math.sin(a) * r}
                r="3"
                fill="var(--forest-3)"
                opacity="0.4"
              />
            );
          })}
        </svg>
      </div>

      <div className="wrap" style={{ position: "relative" }}>
        <div style={{ maxWidth: 780, textAlign: "center", margin: "0 auto" }}>
          <div
            className="section-index reveal"
            style={{ justifyContent: "center", display: "inline-flex" }}
          >
            05 · Cognitive relief
          </div>
          <h2 className="h-1 reveal reveal-delay-1 mt-16">
            Your people don't need to
            <br />
            carry the network.
          </h2>
          <p
            className="lede reveal reveal-delay-2 mt-24"
            style={{ maxWidth: 560, margin: "24px auto 0" }}
          >
            IntegrateWise handles the connections underneath. Your team sees only what matters,
            today.
          </p>
        </div>

        <div
          className="reveal reveal-delay-3"
          style={{ marginTop: 72, maxWidth: 1080, margin: "72px auto 0" }}
        >
          <Workbench />
        </div>
      </div>
    </section>
  );
};

const Workbench = () => (
  <div
    style={{
      background: "var(--paper-3)",
      border: "1px solid var(--hairline)",
      borderRadius: 16,
      overflow: "hidden",
      boxShadow:
        "0 1px 2px rgba(20,20,15,0.04), 0 30px 60px -20px rgba(20,20,15,0.15), 0 20px 40px -20px rgba(63,94,66,0.15)",
    }}
  >
    {/* Window chrome */}
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "14px 18px",
        borderBottom: "1px solid var(--hairline)",
        background: "var(--paper-2)",
      }}
    >
      <div className="row gap-8" style={{ alignItems: "center" }}>
        <span style={{ width: 10, height: 10, borderRadius: 999, background: "#E4C6A0" }} />
        <span style={{ width: 10, height: 10, borderRadius: 999, background: "#D8DFC9" }} />
        <span style={{ width: 10, height: 10, borderRadius: 999, background: "#DDD6C0" }} />
        <span style={{ marginLeft: 16, fontSize: 12, color: "var(--ink-3)" }}>
          iw.workbench / priya
        </span>
      </div>
      <div
        className="row gap-16"
        style={{ alignItems: "center", fontSize: 12, color: "var(--ink-3)" }}
      >
        <span>Mon, 12 Jun · 09:14</span>
        <span
          style={{
            width: 24,
            height: 24,
            borderRadius: 999,
            background: "var(--iw-2)",
            color: "var(--paper-1)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 11,
            fontWeight: 500,
          }}
        >
          P
        </span>
      </div>
    </div>

    <div style={{ display: "grid", gridTemplateColumns: "260px 1fr", minHeight: 460 }}>
      {/* Sidebar */}
      <aside
        style={{
          borderRight: "1px solid var(--hairline)",
          padding: "24px 18px",
          background: "var(--paper-2)",
        }}
      >
        <div
          className="mono"
          style={{ fontSize: 10, color: "var(--ink-4)", letterSpacing: "0.14em" }}
        >
          TODAY
        </div>
        <div style={{ marginTop: 14, display: "flex", flexDirection: "column", gap: 4 }}>
          {[
            { label: "Signals", n: 4, active: true },
            { label: "Follow-ups", n: 7 },
            { label: "Drafts", n: 2 },
            { label: "Waiting on others", n: 3 },
          ].map((s) => (
            <div
              key={s.label}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "8px 10px",
                borderRadius: 8,
                background: s.active ? "var(--paper-3)" : "transparent",
                border: s.active ? "1px solid var(--hairline)" : "1px solid transparent",
                fontSize: 13,
                color: s.active ? "var(--ink-0)" : "var(--ink-2)",
                fontWeight: s.active ? 500 : 400,
              }}
            >
              <span>{s.label}</span>
              <span className="mono" style={{ fontSize: 11, color: "var(--ink-3)" }}>
                {s.n}
              </span>
            </div>
          ))}
        </div>

        <div
          className="mono mt-32"
          style={{ fontSize: 10, color: "var(--ink-4)", letterSpacing: "0.14em" }}
        >
          YOUR ACCOUNTS
        </div>
        <div style={{ marginTop: 14, display: "flex", flexDirection: "column", gap: 8 }}>
          {[
            { name: "Acme Corp", state: "At risk", tone: "amber" },
            { name: "Northwind", state: "Healthy", tone: "forest" },
            { name: "Globex", state: "Onboarding", tone: "iw" },
            { name: "Initech", state: "Silent 42d", tone: "rust" },
          ].map((a) => (
            <div
              key={a.name}
              style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}
            >
              <span style={{ fontSize: 13, color: "var(--ink-1)" }}>{a.name}</span>
              <span
                style={{
                  fontSize: 10,
                  fontFamily: "var(--font-mono)",
                  letterSpacing: "0.06em",
                  color:
                    a.tone === "amber"
                      ? "var(--amber)"
                      : a.tone === "rust"
                        ? "var(--rust)"
                        : a.tone === "iw"
                          ? "var(--iw-2)"
                          : "var(--forest-4)",
                }}
              >
                {a.state.toUpperCase()}
              </span>
            </div>
          ))}
        </div>
      </aside>

      {/* Main */}
      <main style={{ padding: "32px 36px" }}>
        <div style={{ fontSize: 13, color: "var(--ink-3)", letterSpacing: "-0.005em" }}>
          Monday morning
        </div>
        <h3
          style={{
            fontSize: 32,
            fontWeight: 500,
            letterSpacing: "-0.024em",
            margin: "4px 0 0",
            color: "var(--ink-0)",
          }}
        >
          Good morning, Priya.
        </h3>
        <p
          style={{
            fontSize: 15,
            color: "var(--ink-2)",
            marginTop: 10,
            maxWidth: 480,
            lineHeight: 1.5,
          }}
        >
          Four things want your attention today. The rest is under control.
        </p>

        <div style={{ marginTop: 28, display: "flex", flexDirection: "column", gap: 12 }}>
          {[
            {
              account: "Acme Corp",
              tone: "amber",
              signal: "Renewal risk rising",
              why: "SSO fix ships Weds. Maya hasn't been told. Renewal call Thursday.",
              cta: "Prepare a note for Maya",
              sources: ["salesforce", "gmail", "linear", "slack"],
            },
            {
              account: "Globex",
              tone: "iw",
              signal: "Onboarding stalled at day 21",
              why: "Ticket #4990 blocking activation. Waiting on Jordan since Fri.",
              cta: "Ping Jordan",
              sources: ["zendesk", "linear", "slack"],
            },
            {
              account: "Initech",
              tone: "rust",
              signal: "42 days without contact",
              why: "Last thread ended on a question. No follow-up sent.",
              cta: "Reopen the thread",
              sources: ["gmail", "salesforce"],
            },
            {
              account: "Northwind",
              tone: "forest",
              signal: "Expansion signal",
              why: "3 new seats added in-app. Champion asked about the API tier.",
              cta: "Draft an intro to the AE",
              sources: ["hubspot", "gmail", "salesforce"],
            },
          ].map((row, i) => (
            <SignalRow key={i} {...row} />
          ))}
        </div>
      </main>
    </div>
  </div>
);

const SignalRow = ({ account, tone, signal, why, cta, sources }) => {
  const dot =
    tone === "amber"
      ? "var(--amber)"
      : tone === "rust"
        ? "var(--rust)"
        : tone === "iw"
          ? "var(--iw-2)"
          : "var(--forest-4)";
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "auto 1fr auto",
        alignItems: "center",
        gap: 20,
        padding: "16px 18px",
        borderRadius: 10,
        background: "var(--paper-2)",
        border: "1px solid var(--hairline)",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 120 }}>
        <span
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            fontSize: 13,
            color: "var(--ink-1)",
            fontWeight: 500,
          }}
        >
          <span style={{ width: 6, height: 6, borderRadius: 999, background: dot }} />
          {account}
        </span>
        <span
          className="mono"
          style={{ fontSize: 10, color: "var(--ink-4)", letterSpacing: "0.06em" }}
        >
          {sources.map((s) => TOOLS[s].name).join(" · ")}
        </span>
      </div>
      <div>
        <div style={{ fontSize: 14, color: "var(--ink-0)", fontWeight: 500 }}>{signal}</div>
        <div className="small mt-8" style={{ color: "var(--ink-2)" }}>
          {why}
        </div>
      </div>
      <button
        style={{
          border: "1px solid var(--hairline)",
          background: "var(--paper-3)",
          borderRadius: 999,
          padding: "8px 14px",
          fontSize: 13,
          color: "var(--ink-1)",
          cursor: "pointer",
          fontFamily: "var(--font-sans)",
          letterSpacing: "-0.005em",
          whiteSpace: "nowrap",
        }}
      >
        {cta} →
      </button>
    </div>
  );
};

window.Collapse = Collapse;
window.Workbench = Workbench;
