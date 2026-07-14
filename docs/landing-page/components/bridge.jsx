// Section 03 — The Bridge: Non-Invasive Connection
// Existing tools on top row, thin sage line beneath = the bridge, then tools continue.

const BRIDGE_TOOLS = ["salesforce", "gmail", "zendesk", "linear", "slack", "github", "notion"];

const Bridge = () => {
  return (
    <section id="bridge" className="section">
      <div className="wrap">
        <div style={{ maxWidth: 760 }}>
          <div className="section-index reveal">03 · The invisible substrate</div>
          <h2 className="h-1 reveal reveal-delay-1">A thin layer beneath your stack.</h2>
          <p className="lede mt-24 reveal reveal-delay-2" style={{ maxWidth: 580 }}>
            IntegrateWise is not a new system of record. It weaves a thread through the APIs your
            team already uses — nothing to migrate, nothing to abandon.
          </p>
        </div>

        <div className="reveal reveal-delay-3" style={{ marginTop: 72 }}>
          <div
            style={{
              position: "relative",
              padding: "32px 0 40px",
            }}
          >
            {/* Top row: existing tools */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: `repeat(${BRIDGE_TOOLS.length}, 1fr)`,
                gap: 8,
                alignItems: "end",
              }}
            >
              {BRIDGE_TOOLS.map((id) => (
                <div
                  key={id}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 10,
                  }}
                >
                  <div
                    style={{
                      width: 56,
                      height: 56,
                      borderRadius: 12,
                      background: "var(--paper-3)",
                      border: "1px solid var(--hairline)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "var(--ink-1)",
                    }}
                  >
                    <ToolMark id={id} size={26} />
                  </div>
                  <div style={{ fontSize: 12, color: "var(--ink-3)", letterSpacing: "-0.005em" }}>
                    {TOOLS[id].name}
                  </div>
                  {/* connection tick */}
                  <div style={{ width: 1, height: 20, background: "var(--forest-2)" }} />
                </div>
              ))}
            </div>

            {/* Bridge bar */}
            <div
              style={{
                position: "relative",
                margin: "8px 0 0",
                height: 68,
                borderRadius: 14,
                background: "linear-gradient(180deg, var(--forest-1) 0%, var(--forest-0) 100%)",
                border: "1px solid var(--forest-2)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "0 24px",
                overflow: "hidden",
              }}
            >
              {/* faint flowing lines */}
              <svg
                style={{
                  position: "absolute",
                  inset: 0,
                  width: "100%",
                  height: "100%",
                  opacity: 0.4,
                }}
                preserveAspectRatio="none"
              >
                <defs>
                  <linearGradient id="flow" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="var(--forest-3)" stopOpacity="0" />
                    <stop offset="50%" stopColor="var(--forest-3)" stopOpacity="0.6" />
                    <stop offset="100%" stopColor="var(--forest-3)" stopOpacity="0" />
                  </linearGradient>
                </defs>
                {[20, 34, 48].map((y, i) => (
                  <line
                    key={i}
                    x1="0"
                    y1={y}
                    x2="100%"
                    y2={y}
                    stroke="url(#flow)"
                    strokeWidth="1"
                    strokeDasharray="6 8"
                    style={{ animation: `bridge-flow ${8 + i * 2}s linear infinite` }}
                  />
                ))}
              </svg>
              <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 10 }}>
                <div
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: 999,
                    background: "var(--forest-4)",
                    boxShadow: "0 0 0 4px rgba(63,94,66,0.12)",
                  }}
                />
                <span
                  className="mono"
                  style={{
                    fontSize: 12,
                    color: "var(--forest-5)",
                    letterSpacing: "0.12em",
                    fontWeight: 500,
                  }}
                >
                  IW · CONTINUITY BRIDGE
                </span>
              </div>
              <div
                style={{
                  position: "relative",
                  fontSize: 12,
                  color: "var(--forest-4)",
                  display: "flex",
                  gap: 20,
                }}
              >
                <span>read · write · observe</span>
                <span style={{ opacity: 0.6 }}>via existing APIs</span>
              </div>
            </div>

            {/* Bottom labels */}
            <div
              style={{
                marginTop: 24,
                display: "grid",
                gridTemplateColumns: "repeat(3, 1fr)",
                gap: 32,
              }}
            >
              {[
                { k: "No new database", v: "Your systems remain the source of truth." },
                { k: "No forced migration", v: "Nothing moves. Nothing gets replaced." },
                { k: "No new logins", v: "Your team keeps working in the tools they know." },
              ].map((item, i) => (
                <div key={i} style={{ borderTop: "1px solid var(--hairline)", paddingTop: 16 }}>
                  <div
                    style={{
                      fontSize: 15,
                      color: "var(--ink-0)",
                      fontWeight: 500,
                      letterSpacing: "-0.012em",
                    }}
                  >
                    {item.k}
                  </div>
                  <div className="small mt-8" style={{ color: "var(--ink-3)" }}>
                    {item.v}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes bridge-flow {
          0%   { stroke-dashoffset: 0; }
          100% { stroke-dashoffset: -200; }
        }
      `}</style>
    </section>
  );
};

window.Bridge = Bridge;
