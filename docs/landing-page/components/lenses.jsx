// Section 10 — Role-Specific Lenses

const LENSES = {
  cs: {
    label: "Customer Success",
    persona: "You own the account.",
    heading: "Acme is at risk today.",
    detail: "SSO ships Weds. Maya doesn't know yet. Renewal call Thursday.",
    metrics: [
      { k: "Risk signal", v: "Rising", tone: "amber" },
      { k: "Days to renewal", v: "3", tone: "neutral" },
      { k: "Open threads", v: "2", tone: "neutral" },
      { k: "Champion sentiment", v: "Cautious", tone: "amber" },
    ],
  },
  manager: {
    label: "CS Manager",
    persona: "You lead the team.",
    heading: "Priya has three at-risk accounts this week.",
    detail: "Load is 20% above her healthy median. Two need a manager touch.",
    metrics: [
      { k: "At-risk under Priya", v: "3", tone: "rust" },
      { k: "Team load index", v: "1.2×", tone: "amber" },
      { k: "Open escalations", v: "5", tone: "neutral" },
      { k: "Coverage gaps", v: "1", tone: "amber" },
    ],
  },
  exec: {
    label: "Executive",
    persona: "You steer the portfolio.",
    heading: "$412K ARR in active risk this quarter.",
    detail: "Concentrated in accounts under 3 CSMs. One product theme dominates.",
    metrics: [
      { k: "ARR at risk", v: "$412K", tone: "rust" },
      { k: "% of book", v: "3.1%", tone: "amber" },
      { k: "Root theme", v: "SSO / auth", tone: "neutral" },
      { k: "Fix in flight", v: "Yes", tone: "forest" },
    ],
  },
};

const toneColorLens = {
  amber: "var(--amber)",
  rust: "var(--rust)",
  forest: "var(--forest-4)",
  neutral: "var(--ink-1)",
};

const Lenses = () => {
  const [role, setRole] = React.useState("cs");
  const L = LENSES[role];

  return (
    <section
      id="lenses"
      className="section"
      style={{ background: "var(--paper-0)", borderTop: "1px solid var(--hairline)" }}
    >
      <div className="wrap">
        <div style={{ maxWidth: 760 }}>
          <div className="section-index reveal">10 · Role lenses</div>
          <h2 className="h-1 reveal reveal-delay-1 mt-16">One network. Different views.</h2>
          <p className="lede reveal reveal-delay-2 mt-24" style={{ maxWidth: 560 }}>
            The same connected work re-organizes for whoever is looking. Customer Success sees risk.
            Managers see load. Executives see the portfolio.
          </p>
        </div>

        <div
          className="reveal reveal-delay-3"
          style={{
            marginTop: 56,
            background: "var(--paper-3)",
            border: "1px solid var(--hairline)",
            borderRadius: 14,
            overflow: "hidden",
          }}
        >
          {/* Role toggle */}
          <div
            style={{
              display: "flex",
              borderBottom: "1px solid var(--hairline)",
              background: "var(--paper-2)",
            }}
          >
            {Object.entries(LENSES).map(([key, l]) => (
              <button
                key={key}
                onClick={() => setRole(key)}
                style={{
                  flex: 1,
                  padding: "18px 24px",
                  border: "none",
                  borderRight: "1px solid var(--hairline)",
                  background: role === key ? "var(--paper-3)" : "transparent",
                  cursor: "pointer",
                  textAlign: "left",
                  fontFamily: "var(--font-sans)",
                  position: "relative",
                }}
              >
                <div
                  className="mono"
                  style={{ fontSize: 10, color: "var(--ink-4)", letterSpacing: "0.14em" }}
                >
                  ROLE
                </div>
                <div
                  style={{
                    fontSize: 16,
                    fontWeight: 500,
                    letterSpacing: "-0.012em",
                    marginTop: 4,
                    color: role === key ? "var(--ink-0)" : "var(--ink-3)",
                  }}
                >
                  {l.label}
                </div>
                {role === key && (
                  <span
                    style={{
                      position: "absolute",
                      bottom: -1,
                      left: 0,
                      right: 0,
                      height: 2,
                      background: "var(--forest-4)",
                    }}
                  />
                )}
              </button>
            ))}
          </div>

          {/* Content */}
          <div
            style={{
              padding: "40px 48px",
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 48,
              alignItems: "start",
            }}
          >
            <div>
              <div
                className="mono"
                style={{ fontSize: 11, color: "var(--forest-4)", letterSpacing: "0.14em" }}
              >
                {L.persona.toUpperCase()}
              </div>
              <h3 className="h-2 mt-16" style={{ color: "var(--ink-0)" }}>
                {L.heading}
              </h3>
              <p className="body mt-16" style={{ color: "var(--ink-2)", maxWidth: 380 }}>
                {L.detail}
              </p>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              {L.metrics.map((m, i) => (
                <div
                  key={i}
                  style={{
                    padding: 16,
                    background: "var(--paper-2)",
                    border: "1px solid var(--hairline)",
                    borderRadius: 10,
                  }}
                >
                  <div
                    className="mono"
                    style={{ fontSize: 10, color: "var(--ink-4)", letterSpacing: "0.1em" }}
                  >
                    {m.k.toUpperCase()}
                  </div>
                  <div
                    style={{
                      fontSize: 24,
                      fontWeight: 500,
                      letterSpacing: "-0.02em",
                      marginTop: 8,
                      color: toneColorLens[m.tone],
                    }}
                  >
                    {m.v}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

window.Lenses = Lenses;
