// Section 08 — Absolute Control: The OODA Gateway

const GATES = [
  {
    letter: "O",
    label: "Observe",
    twin: "Twin surfaces what changed.",
    human: "You decide if it matters.",
  },
  {
    letter: "O",
    label: "Orient",
    twin: "Twin relates the signal to prior work.",
    human: "You confirm the read.",
  },
  {
    letter: "D",
    label: "Decide",
    twin: "Twin proposes the next move.",
    human: "You choose the one to take.",
  },
  {
    letter: "A",
    label: "Act",
    twin: "Twin drafts the action.",
    human: "Nothing leaves without your approval.",
  },
];

const Control = () => {
  return (
    <section
      id="control"
      className="section"
      style={{
        background: "var(--paper-0)",
        borderTop: "1px solid var(--hairline)",
        borderBottom: "1px solid var(--hairline)",
      }}
    >
      <div className="wrap">
        <div style={{ maxWidth: 780 }}>
          <div className="section-index reveal">08 · The gateway</div>
          <h2 className="h-1 reveal reveal-delay-1 mt-16">
            AI prepares.
            <br />
            You decide. You approve.
          </h2>
          <p className="lede reveal reveal-delay-2 mt-24" style={{ maxWidth: 560 }}>
            Twin can notice, understand, and draft the next step. Every consequential action waits
            for a human hand.
          </p>
        </div>

        <div
          className="reveal reveal-delay-3"
          style={{
            marginTop: 64,
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: 16,
          }}
        >
          {GATES.map((g, i) => (
            <div
              key={i}
              style={{
                padding: "28px 24px",
                background: "var(--paper-3)",
                border: "1px solid var(--hairline)",
                borderRadius: 12,
                display: "flex",
                flexDirection: "column",
                gap: 20,
                minHeight: 240,
                position: "relative",
              }}
            >
              <div
                style={{
                  fontSize: 44,
                  fontWeight: 500,
                  letterSpacing: "-0.03em",
                  lineHeight: 1,
                  color: "var(--forest-4)",
                  fontFamily: "var(--font-sans)",
                }}
              >
                {g.letter}
              </div>
              <div>
                <div
                  className="mono"
                  style={{ fontSize: 10, color: "var(--ink-4)", letterSpacing: "0.14em" }}
                >
                  0{i + 1}
                </div>
                <div
                  style={{
                    fontSize: 22,
                    fontWeight: 500,
                    letterSpacing: "-0.016em",
                    marginTop: 6,
                    color: "var(--ink-0)",
                  }}
                >
                  {g.label}
                </div>
              </div>
              <div
                style={{
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  gap: 10,
                  paddingTop: 8,
                }}
              >
                <div>
                  <div
                    className="mono"
                    style={{ fontSize: 10, color: "var(--iw-3)", letterSpacing: "0.12em" }}
                  >
                    TWIN
                  </div>
                  <div className="small mt-8" style={{ color: "var(--ink-1)" }}>
                    {g.twin}
                  </div>
                </div>
                <div>
                  <div
                    className="mono"
                    style={{ fontSize: 10, color: "var(--forest-4)", letterSpacing: "0.12em" }}
                  >
                    YOU
                  </div>
                  <div className="small mt-8" style={{ color: "var(--ink-1)" }}>
                    {g.human}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div
          className="mt-32 reveal"
          style={{
            padding: "20px 24px",
            borderRadius: 10,
            background: "var(--forest-5)",
            color: "var(--paper-1)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 32,
          }}
        >
          <div style={{ fontSize: 15, letterSpacing: "-0.008em" }}>
            Consequential actions — sending, updating, spending, escalating — always wait for you.
          </div>
          <span
            className="mono"
            style={{ fontSize: 11, color: "var(--forest-1)", letterSpacing: "0.12em" }}
          >
            HUMAN AUTHORITY · DEFAULT ON
          </span>
        </div>
      </div>
    </section>
  );
};

window.Control = Control;
