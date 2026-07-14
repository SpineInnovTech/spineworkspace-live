// Closing — Stop Starting Over CTA + footer

const Closing = () => {
  return (
    <section id="connect" className="section" style={{ padding: "clamp(120px, 16vh, 200px) 0" }}>
      <div className="wrap">
        <div style={{ maxWidth: 900, textAlign: "center", margin: "0 auto" }}>
          <div
            className="eyebrow reveal"
            style={{ justifyContent: "center", display: "inline-flex" }}
          >
            <span
              style={{
                width: 6,
                height: 6,
                borderRadius: 999,
                background: "var(--forest-3)",
                marginRight: 10,
              }}
            />
            Ready when you are
          </div>
          <h2
            className="h-display reveal reveal-delay-1 mt-24"
            style={{ letterSpacing: "-0.04em" }}
          >
            <span style={{ display: "block", color: "var(--ink-0)" }}>STOP</span>
            <span style={{ display: "block", color: "var(--forest-4)" }}>STARTING OVER.</span>
          </h2>
          <p
            className="lede reveal reveal-delay-2 mt-24"
            style={{ maxWidth: 520, margin: "24px auto 0" }}
          >
            Keep your tools. Connect the work. Give your team the context they've been carrying.
          </p>
          <div
            className="reveal reveal-delay-3 mt-32 row gap-12"
            style={{ justifyContent: "center" }}
          >
            <a className="btn btn-primary" href="#">
              Connect your ecosystem
              <svg className="btn-arrow" viewBox="0 0 16 16">
                <path d="M3 8h10M9 4l4 4-4 4" />
              </svg>
            </a>
            <a className="btn btn-ghost" href="#">
              Talk to us
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

const Footer = () => (
  <footer
    style={{
      borderTop: "1px solid var(--hairline)",
      padding: "48px 0 40px",
      background: "var(--paper-0)",
    }}
  >
    <div
      className="wrap"
      style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr 1fr 1fr",
        gap: 32,
      }}
    >
      <div>
        <div className="row gap-12" style={{ alignItems: "center" }}>
          <span className="nav-brand-mark" />
          <span style={{ fontWeight: 500, letterSpacing: "-0.018em", fontSize: 17 }}>
            IntegrateWise
          </span>
        </div>
        <p className="small mt-16" style={{ color: "var(--ink-3)", maxWidth: 220 }}>
          The continuity layer beneath your work.
        </p>
      </div>
      {[
        { title: "Product", items: ["The Workbench", "The Bridge", "The Twin", "Governance"] },
        { title: "Company", items: ["About", "Careers", "Customers", "Press"] },
        { title: "Resources", items: ["Documentation", "Security", "Changelog", "Status"] },
      ].map((col) => (
        <div key={col.title}>
          <div
            className="mono"
            style={{ fontSize: 10, color: "var(--ink-4)", letterSpacing: "0.14em" }}
          >
            {col.title.toUpperCase()}
          </div>
          <div style={{ marginTop: 14, display: "flex", flexDirection: "column", gap: 8 }}>
            {col.items.map((i) => (
              <a
                key={i}
                href="#"
                style={{ fontSize: 13, color: "var(--ink-2)", textDecoration: "none" }}
              >
                {i}
              </a>
            ))}
          </div>
        </div>
      ))}
    </div>
    <div
      className="wrap mt-48 row between"
      style={{
        alignItems: "center",
        paddingTop: 20,
        borderTop: "1px solid var(--hairline)",
        fontSize: 12,
        color: "var(--ink-4)",
      }}
    >
      <span>© 2026 IntegrateWise, Inc.</span>
      <span className="mono" style={{ letterSpacing: "0.12em" }}>
        KEEP YOUR TOOLS · CONNECT THE WORK
      </span>
    </div>
  </footer>
);

window.Closing = Closing;
window.Footer = Footer;
