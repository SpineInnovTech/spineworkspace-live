// Section 02 — The Pain: One Customer, Seven Systems
// Horizontal panes: each = a tool with one fragment of a customer's story.

const FRAGMENTS = [
  {
    tool: "salesforce",
    kind: "Opportunity",
    when: "14 May",
    who: "Owner · Priya M.",
    title: "Acme Corp — Renewal Q3",
    body: "Stage: Negotiation · $184K ARR · Risk flag added by AE 3d ago.",
    tag: "Deal at risk",
    tone: "amber",
  },
  {
    tool: "gmail",
    kind: "Thread",
    when: "22 May",
    who: "maya.chen@acme.io",
    title: "Re: onboarding call agenda",
    body: '"…and we\'re still blocked on the SSO piece we discussed last quarter. Can you loop in your infra folks?"',
    tag: "3 unread",
    tone: "neutral",
  },
  {
    tool: "zendesk",
    kind: "Ticket #4821",
    when: "27 May",
    who: "Acme Corp",
    title: "SAML metadata mismatch on tenant migration",
    body: "Escalated to Tier 3. Awaiting engineering response since Fri.",
    tag: "Escalated",
    tone: "rust",
  },
  {
    tool: "linear",
    kind: "ENG-2244",
    when: "29 May",
    who: "Assignee · Jordan K.",
    title: "SSO: allow signed AuthnRequest for Acme tenant",
    body: "In Progress · Sprint 42 · No customer link.",
    tag: "In progress",
    tone: "neutral",
  },
  {
    tool: "slack",
    kind: "#cs-acme",
    when: "31 May",
    who: "@priya",
    title: "eng says we can ship the SSO fix Weds",
    body: '"…but nobody\'s told Maya yet. Who owns the comms?"',
    tag: "4 replies",
    tone: "neutral",
  },
  {
    tool: "github",
    kind: "PR #1187",
    when: "2 Jun",
    who: "jordan-k",
    title: "feat(sso): accept signed AuthnRequest",
    body: "Merged to main · linked to ENG-2244 · deploy pending.",
    tag: "Merged",
    tone: "forest",
  },
  {
    tool: "notion",
    kind: "QBR doc",
    when: "5 Jun",
    who: "Draft · Priya M.",
    title: "Acme Corp — Q2 Business Review",
    body: "Empty template. Due Monday. Last touched by Priya at 11:42pm.",
    tag: "Due Mon",
    tone: "amber",
  },
];

const toneColor = {
  amber: "var(--amber)",
  rust: "var(--rust)",
  forest: "var(--forest-4)",
  neutral: "var(--ink-3)",
};

const PainPane = ({ f, i }) => (
  <article
    className="pain-pane"
    style={{
      flex: "0 0 300px",
      background: "var(--paper-3)",
      border: "1px solid var(--hairline)",
      borderRadius: 12,
      padding: 20,
      display: "flex",
      flexDirection: "column",
      minHeight: 260,
      position: "relative",
      boxShadow: "0 1px 2px rgba(20,20,15,0.03)",
    }}
  >
    <div className="row between" style={{ alignItems: "center" }}>
      <div className="row gap-8" style={{ alignItems: "center", color: "var(--ink-1)" }}>
        <ToolMark id={f.tool} size={16} />
        <span style={{ fontSize: 13, fontWeight: 500, color: "var(--ink-1)" }}>
          {TOOLS[f.tool].name}
        </span>
      </div>
      <span className="mono" style={{ fontSize: 11, color: "var(--ink-4)" }}>
        {f.when}
      </span>
    </div>
    <div
      className="mono"
      style={{ fontSize: 11, color: "var(--ink-4)", marginTop: 12, letterSpacing: "0.04em" }}
    >
      {f.kind}
    </div>
    <h3
      style={{
        fontSize: 16,
        fontWeight: 500,
        letterSpacing: "-0.014em",
        lineHeight: 1.25,
        margin: "6px 0 10px",
        color: "var(--ink-0)",
      }}
    >
      {f.title}
    </h3>
    <p className="small" style={{ color: "var(--ink-2)", margin: 0, flexGrow: 1 }}>
      {f.body}
    </p>
    <div
      className="row between mt-16"
      style={{ alignItems: "center", paddingTop: 12, borderTop: "1px dashed var(--hairline)" }}
    >
      <span style={{ fontSize: 11, color: "var(--ink-3)" }}>{f.who}</span>
      <span
        style={{
          fontSize: 11,
          fontWeight: 500,
          color: toneColor[f.tone],
          padding: "2px 8px",
          borderRadius: 999,
          background:
            f.tone === "neutral"
              ? "transparent"
              : `color-mix(in oklch, ${toneColor[f.tone]} 10%, transparent)`,
        }}
      >
        {f.tag}
      </span>
    </div>
  </article>
);

const Pain = () => {
  return (
    <section
      id="pain"
      className="section"
      style={{
        background: "var(--paper-0)",
        borderTop: "1px solid var(--hairline)",
        borderBottom: "1px solid var(--hairline)",
      }}
    >
      <div className="wrap">
        <div style={{ maxWidth: 720 }}>
          <div className="section-index reveal">02 · The operational fracture</div>
          <h2 className="h-1 reveal reveal-delay-1">
            One customer.
            <br />
            Seven systems.
          </h2>
          <p className="lede mt-24 reveal reveal-delay-2" style={{ maxWidth: 560 }}>
            A single account moves through your stack for six weeks. Each tool holds one fragment.
            Nobody holds the whole.
          </p>
        </div>
      </div>

      <div
        className="pain-scroll reveal reveal-delay-3"
        style={{
          marginTop: 56,
          overflowX: "auto",
          overflowY: "hidden",
          paddingBottom: 8,
        }}
      >
        <div
          style={{
            display: "flex",
            gap: 16,
            padding: "0 clamp(24px, 4vw, 56px)",
            width: "max-content",
          }}
        >
          {FRAGMENTS.map((f, i) => (
            <React.Fragment key={f.tool}>
              <PainPane f={f} i={i} />
              {i < FRAGMENTS.length - 1 && (
                <div
                  style={{
                    alignSelf: "center",
                    color: "var(--ink-4)",
                    fontSize: 11,
                    fontFamily: "var(--font-mono)",
                    padding: "0 2px",
                  }}
                >
                  ·
                </div>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      <div className="wrap mt-48">
        <div
          style={{
            borderTop: "1px solid var(--hairline)",
            paddingTop: 32,
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 48,
            maxWidth: 900,
          }}
        >
          <div className="reveal">
            <div
              className="mono"
              style={{ fontSize: 11, color: "var(--forest-4)", letterSpacing: "0.14em" }}
            >
              THE COGNITIVE TAX
            </div>
            <p className="body mt-8" style={{ color: "var(--ink-1)", fontSize: 17 }}>
              Every system knows something.
              <br />
              Your team carries the rest.
            </p>
          </div>
          <div
            className="reveal reveal-delay-1 mono small"
            style={{ color: "var(--ink-3)", fontSize: 12, lineHeight: 1.7 }}
          >
            <div>7 systems opened per account</div>
            <div>~40 tabs across a working day</div>
            <div>Context reassembled by memory, not by system</div>
          </div>
        </div>
      </div>
    </section>
  );
};

window.Pain = Pain;
