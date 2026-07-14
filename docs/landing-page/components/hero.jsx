// Section 01 — Hero
// Floating tool marks drift, then thin sage threads pull them toward Acme Corp.
// After the "settle" animation, headline appears.

const HERO_TOOLS = [
  { id: "salesforce", x: 12, y: 22, delay: 0.0 },
  { id: "gmail", x: 78, y: 14, delay: 0.4 },
  { id: "zendesk", x: 24, y: 74, delay: 0.8 },
  { id: "linear", x: 84, y: 68, delay: 0.2 },
  { id: "slack", x: 62, y: 84, delay: 1.0 },
  { id: "github", x: 8, y: 52, delay: 0.6 },
  { id: "notion", x: 90, y: 40, delay: 1.2 },
  { id: "jira", x: 40, y: 12, delay: 1.4 },
];

const Hero = () => {
  const [phase, setPhase] = React.useState("drift"); // drift -> settle
  const stageRef = React.useRef(null);

  React.useEffect(() => {
    const t = setTimeout(() => setPhase("settle"), 2400);
    return () => clearTimeout(t);
  }, []);

  // Compute thread endpoints. Center = Acme node.
  const center = { x: 50, y: 50 };

  return (
    <section
      id="hero"
      className="section"
      style={{
        paddingTop: 120,
        paddingBottom: 80,
        minHeight: "92vh",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Ambient stage */}
      <div
        ref={stageRef}
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
        }}
      >
        <svg
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="thread" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="var(--forest-2)" stopOpacity="0.0" />
              <stop offset="50%" stopColor="var(--forest-3)" stopOpacity="0.55" />
              <stop offset="100%" stopColor="var(--forest-4)" stopOpacity="0.7" />
            </linearGradient>
          </defs>
          {HERO_TOOLS.map((t, i) => (
            <line
              key={t.id}
              x1={`${t.x}%`}
              y1={`${t.y}%`}
              x2={`${center.x}%`}
              y2={`${center.y}%`}
              stroke="url(#thread)"
              strokeWidth="1"
              strokeDasharray="240"
              strokeDashoffset={phase === "settle" ? "0" : "240"}
              style={{
                transition: `stroke-dashoffset 1.4s var(--easing) ${0.4 + i * 0.08}s, opacity 0.8s var(--easing)`,
                opacity: phase === "settle" ? 0.85 : 0,
              }}
            />
          ))}
        </svg>

        {/* Floating tool nodes */}
        {HERO_TOOLS.map((t) => (
          <div
            key={t.id}
            className="hero-tool"
            style={{
              position: "absolute",
              left: `${t.x}%`,
              top: `${t.y}%`,
              transform: "translate(-50%, -50%)",
              animation: `hero-drift ${8 + Math.random() * 4}s ease-in-out ${t.delay}s infinite alternate`,
            }}
          >
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 10,
                background: "var(--paper-3)",
                border: "1px solid var(--hairline)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 1px 2px rgba(20,20,15,0.04), 0 8px 24px rgba(20,20,15,0.03)",
                color: "var(--ink-1)",
              }}
            >
              <ToolMark id={t.id} size={22} />
            </div>
          </div>
        ))}

        {/* Center: Acme */}
        <div
          style={{
            position: "absolute",
            left: `${center.x}%`,
            top: `${center.y}%`,
            transform: "translate(-50%, -50%)",
            transition: "opacity 0.9s var(--easing) 1.2s, transform 0.9s var(--easing) 1.2s",
            opacity: phase === "settle" ? 1 : 0,
            zIndex: 2,
          }}
        >
          <div
            style={{
              padding: "10px 16px",
              borderRadius: 999,
              background: "var(--forest-5)",
              color: "var(--paper-1)",
              fontSize: 13,
              fontWeight: 500,
              letterSpacing: "-0.006em",
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              boxShadow: "0 8px 32px rgba(34, 57, 31, 0.18)",
            }}
          >
            <span
              style={{
                width: 6,
                height: 6,
                borderRadius: 999,
                background: "var(--forest-2)",
                boxShadow: "0 0 0 3px rgba(166,181,148,0.25)",
              }}
            />
            Acme Corp
          </div>
        </div>
      </div>

      {/* Headline overlay */}
      <div className="wrap" style={{ position: "relative", zIndex: 3, paddingTop: "24vh" }}>
        <div style={{ maxWidth: 820 }}>
          <div className="eyebrow reveal in">Continuity for the work you already have</div>
          <h1 className="h-display mt-24" style={{ fontWeight: 500 }}>
            <span style={{ display: "block", color: "var(--ink-0)" }}>Keep your tools.</span>
            <span style={{ display: "block", color: "var(--forest-4)" }}>Connect the work.</span>
          </h1>
          <p className="lede mt-24" style={{ maxWidth: 560 }}>
            Every tool knows part of the story. Your team carries the rest. IntegrateWise connects
            the work between them — no new database, no migration.
          </p>
          <div className="row gap-12 mt-32" style={{ alignItems: "center" }}>
            <a className="btn btn-primary" href="#connect">
              Connect your ecosystem
              <svg className="btn-arrow" viewBox="0 0 16 16">
                <path d="M3 8h10M9 4l4 4-4 4" />
              </svg>
            </a>
            <a className="btn btn-ghost" href="#pain">
              See how the work flows
            </a>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes hero-drift {
          0%   { transform: translate(-50%, -50%) translate(0, 0); }
          100% { transform: translate(-50%, -50%) translate(6px, -8px); }
        }
      `}</style>
    </section>
  );
};

window.Hero = Hero;
