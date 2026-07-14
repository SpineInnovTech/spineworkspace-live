// Section 07 — Capability Execution: Unified Action
// Work-semantic action cards. Small tool receipts show what will be touched.

const ACTIONS = [
  {
    title: "Reply to Maya",
    detail: "Confirm the SSO fix ships Wednesday. Offer a Thursday check-in.",
    touches: ["gmail"],
    kind: "communication",
  },
  {
    title: "Update customer risk on Acme",
    detail: "Move the opportunity out of at-risk once the deploy is confirmed.",
    touches: ["salesforce"],
    kind: "system",
  },
  {
    title: "Assign follow-up to Jordan",
    detail: "Deploy verification + customer-side smoke test on the Acme tenant.",
    touches: ["linear", "slack"],
    kind: "delegation",
  },
  {
    title: "Draft the Q3 QBR",
    detail: "Pull in the renewal narrative, resolved risk, and next-quarter plan.",
    touches: ["notion", "salesforce", "zendesk"],
    kind: "document",
  },
];

const kindLabel = {
  communication: "Message",
  system: "Record update",
  delegation: "Handoff",
  document: "Document",
};

const ActionCard = ({ a }) => (
  <div
    style={{
      background: "var(--paper-3)",
      border: "1px solid var(--hairline)",
      borderRadius: 12,
      padding: 24,
      display: "flex",
      flexDirection: "column",
      gap: 16,
      minHeight: 220,
    }}
  >
    <div className="row between" style={{ alignItems: "center" }}>
      <span
        className="mono"
        style={{ fontSize: 10, color: "var(--forest-4)", letterSpacing: "0.14em" }}
      >
        {kindLabel[a.kind].toUpperCase()}
      </span>
      <div className="row" style={{ gap: 4 }}>
        {a.touches.map((t) => (
          <span
            key={t}
            style={{
              width: 22,
              height: 22,
              borderRadius: 6,
              background: "var(--paper-2)",
              border: "1px solid var(--hairline)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "var(--ink-1)",
            }}
            title={TOOLS[t].name}
          >
            <ToolMark id={t} size={12} />
          </span>
        ))}
      </div>
    </div>

    <div style={{ flex: 1 }}>
      <h4
        style={{
          fontSize: 20,
          fontWeight: 500,
          letterSpacing: "-0.016em",
          color: "var(--ink-0)",
          margin: 0,
          lineHeight: 1.2,
        }}
      >
        {a.title}
      </h4>
      <p className="small mt-8" style={{ color: "var(--ink-2)", lineHeight: 1.5 }}>
        {a.detail}
      </p>
    </div>

    <div
      className="row between"
      style={{ alignItems: "center", paddingTop: 12, borderTop: "1px solid var(--hairline)" }}
    >
      <span className="mono" style={{ fontSize: 11, color: "var(--ink-4)" }}>
        Twin prepared · you approve
      </span>
      <button
        style={{
          padding: "6px 12px",
          borderRadius: 999,
          border: "1px solid var(--ink-1)",
          background: "var(--ink-0)",
          color: "var(--paper-1)",
          fontSize: 12,
          fontFamily: "var(--font-sans)",
          cursor: "pointer",
          letterSpacing: "-0.005em",
        }}
      >
        Review →
      </button>
    </div>
  </div>
);

const Capability = () => {
  return (
    <section id="capability" className="section">
      <div className="wrap">
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 64,
            alignItems: "end",
            marginBottom: 56,
          }}
        >
          <div className="reveal">
            <div className="section-index">07 · Unified action</div>
            <h2 className="h-1 mt-16">
              Not read-only.
              <br />
              You get work done.
            </h2>
          </div>
          <div className="reveal reveal-delay-1">
            <p className="lede" style={{ maxWidth: 420 }}>
              The Workbench proposes actions in the words you'd say to a colleague — not the
              commands a system would take. Underneath, the right tools move.
            </p>
          </div>
        </div>

        <div
          className="reveal reveal-delay-2"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: 16,
          }}
        >
          {ACTIONS.map((a, i) => (
            <ActionCard key={i} a={a} />
          ))}
        </div>

        <div
          className="mt-48 reveal"
          style={{
            padding: 24,
            background: "var(--paper-2)",
            border: "1px dashed var(--hairline)",
            borderRadius: 10,
            display: "grid",
            gridTemplateColumns: "1fr 2fr",
            gap: 32,
            alignItems: "center",
          }}
        >
          <div
            className="mono"
            style={{ fontSize: 11, color: "var(--forest-4)", letterSpacing: "0.14em" }}
          >
            WORK SEMANTICS
          </div>
          <div style={{ fontSize: 14, color: "var(--ink-2)" }}>
            You say <span style={{ color: "var(--ink-0)", fontWeight: 500 }}>"Reply to Maya."</span>
            &nbsp;&nbsp;Not{" "}
            <span className="mono" style={{ color: "var(--ink-3)", fontSize: 12 }}>
              gmail.messages.send
            </span>
            . &nbsp;&nbsp;IntegrateWise translates.
          </div>
        </div>
      </div>
    </section>
  );
};

window.Capability = Capability;
