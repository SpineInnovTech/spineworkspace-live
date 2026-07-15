// Section 06 — AI as a Consequence: The Ambient Twin
// Inline, context-driven QBR brief. Citations back to source tools.

const Twin = () => {
  return (
    <section
      id="twin"
      className="section"
      style={{
        background: "var(--paper-0)",
        borderTop: "1px solid var(--hairline)",
        borderBottom: "1px solid var(--hairline)",
      }}
    >
      <div className="wrap">
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(0, 380px) 1fr",
            gap: 80,
            alignItems: "start",
          }}
        >
          <div className="reveal">
            <div className="section-index">06 · The ambient twin</div>
            <h2 className="h-1 mt-16">Your AI already has the right context.</h2>
            <p className="lede mt-24" style={{ maxWidth: 340 }}>
              Because the network already knows the shape of your work, Twin doesn't need to be told
              what a customer is.
            </p>
            <p className="body mt-16" style={{ maxWidth: 340, color: "var(--ink-2)" }}>
              It notices. It prepares. It proposes. You still ask, review, decide, and approve.
            </p>

            <div
              className="mt-32"
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 12,
                paddingTop: 20,
                borderTop: "1px solid var(--hairline)",
              }}
            >
              <div className="row gap-12" style={{ alignItems: "flex-start" }}>
                <span
                  style={{
                    marginTop: 6,
                    width: 5,
                    height: 5,
                    borderRadius: 999,
                    background: "var(--forest-3)",
                  }}
                />
                <div>
                  <div style={{ fontSize: 14, color: "var(--ink-0)", fontWeight: 500 }}>
                    Inherited context
                  </div>
                  <div className="small mt-8">
                    Every sentence carries a receipt to its source system.
                  </div>
                </div>
              </div>
              <div className="row gap-12" style={{ alignItems: "flex-start" }}>
                <span
                  style={{
                    marginTop: 6,
                    width: 5,
                    height: 5,
                    borderRadius: 999,
                    background: "var(--forest-3)",
                  }}
                />
                <div>
                  <div style={{ fontSize: 14, color: "var(--ink-0)", fontWeight: 500 }}>
                    No prompt required
                  </div>
                  <div className="small mt-8">
                    The brief is ready the moment you open the account.
                  </div>
                </div>
              </div>
              <div className="row gap-12" style={{ alignItems: "flex-start" }}>
                <span
                  style={{
                    marginTop: 6,
                    width: 5,
                    height: 5,
                    borderRadius: 999,
                    background: "var(--forest-3)",
                  }}
                />
                <div>
                  <div style={{ fontSize: 14, color: "var(--ink-0)", fontWeight: 500 }}>
                    You remain the author
                  </div>
                  <div className="small mt-8">
                    Twin drafts. You edit. Nothing sends without you.
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="reveal reveal-delay-2">
            <QBRBrief />
          </div>
        </div>
      </div>
    </section>
  );
};

const Cite = ({ tool }) => (
  <span
    style={{
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      width: 16,
      height: 16,
      borderRadius: 4,
      background: "var(--paper-3)",
      border: "1px solid var(--hairline)",
      margin: "0 3px",
      verticalAlign: "middle",
      color: "var(--ink-1)",
    }}
    title={TOOLS[tool].name}
  >
    <ToolMark id={tool} size={9} />
  </span>
);

const QBRBrief = () => (
  <div
    style={{
      background: "var(--paper-3)",
      border: "1px solid var(--hairline)",
      borderRadius: 14,
      overflow: "hidden",
      boxShadow: "0 1px 2px rgba(20,20,15,0.03), 0 24px 60px -30px rgba(20,20,15,0.12)",
    }}
  >
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "14px 20px",
        borderBottom: "1px solid var(--hairline)",
        background: "var(--paper-2)",
      }}
    >
      <div className="row gap-8" style={{ alignItems: "center" }}>
        <span
          className="mono"
          style={{ fontSize: 10, color: "var(--iw-3)", letterSpacing: "0.14em" }}
        >
          TWIN · PREPARED
        </span>
        <span style={{ fontSize: 12, color: "var(--ink-3)" }}>Acme Corp — Q3 renewal brief</span>
      </div>
      <span className="mono" style={{ fontSize: 11, color: "var(--ink-4)" }}>
        context assembled · 09:14
      </span>
    </div>

    <div style={{ padding: "28px 32px" }}>
      <div style={{ fontSize: 12, color: "var(--ink-3)" }}>Customer</div>
      <div
        style={{
          fontSize: 24,
          fontWeight: 500,
          letterSpacing: "-0.018em",
          marginTop: 4,
          color: "var(--ink-0)",
        }}
      >
        Acme Corp
      </div>
      <div className="small mt-8" style={{ color: "var(--ink-3)" }}>
        $184K ARR · Renewal Thu 15 Jun · Champion: Maya Chen · Owner: Priya M.
      </div>

      <div
        className="mono mt-32"
        style={{ fontSize: 10, color: "var(--forest-4)", letterSpacing: "0.14em" }}
      >
        WHERE THINGS STAND
      </div>
      <p style={{ fontSize: 15, lineHeight: 1.55, color: "var(--ink-1)", marginTop: 12 }}>
        Acme's renewal has been marked at risk since 27 May
        <Cite tool="salesforce" />, driven by a tenant-migration SSO issue that Maya raised in the
        22 May thread
        <Cite tool="gmail" />. Support escalated the same day
        <Cite tool="zendesk" />, and engineering has the fix in progress
        <Cite tool="linear" />
        <Cite tool="github" />. The PR merged Friday and deploys Wednesday — Maya has not yet been
        told
        <Cite tool="slack" />.
      </p>

      <div
        className="mono mt-32"
        style={{ fontSize: 10, color: "var(--forest-4)", letterSpacing: "0.14em" }}
      >
        WHAT TO DO NEXT
      </div>
      <ul
        style={{
          margin: "12px 0 0",
          padding: 0,
          listStyle: "none",
          display: "flex",
          flexDirection: "column",
          gap: 10,
        }}
      >
        {[
          "Send Maya a short note today: fix ships Weds, invite her to a Thurs check-in.",
          "Update the QBR draft with the resolved risk narrative before the call.",
          "Move the Salesforce opportunity out of risk after Weds deploy confirms.",
        ].map((t, i) => (
          <li
            key={i}
            style={{
              fontSize: 14,
              color: "var(--ink-1)",
              display: "flex",
              gap: 10,
              alignItems: "flex-start",
            }}
          >
            <span className="mono" style={{ color: "var(--forest-4)", fontSize: 12, marginTop: 3 }}>
              0{i + 1}
            </span>
            <span>{t}</span>
          </li>
        ))}
      </ul>

      <div
        style={{
          marginTop: 24,
          padding: "12px 14px",
          background: "var(--iw-1)",
          border: "1px solid color-mix(in oklch, var(--iw-2) 25%, transparent)",
          borderRadius: 8,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 16,
        }}
      >
        <div style={{ fontSize: 13, color: "var(--iw-4)" }}>Draft prepared. Nothing sent.</div>
        <div className="row gap-8">
          <button
            style={{
              padding: "6px 12px",
              borderRadius: 999,
              border: "1px solid transparent",
              background: "transparent",
              color: "var(--iw-3)",
              fontSize: 13,
              cursor: "pointer",
            }}
          >
            Discard
          </button>
          <button
            style={{
              padding: "6px 12px",
              borderRadius: 999,
              border: "1px solid var(--iw-2)",
              background: "var(--iw-2)",
              color: "var(--paper-1)",
              fontSize: 13,
              cursor: "pointer",
            }}
          >
            Open to edit
          </button>
        </div>
      </div>
    </div>
  </div>
);

window.Twin = Twin;
