// Section 09 — Compounding Cycle: retained continuity

const Cycle = () => {
  return (
    <section id="cycle" className="section">
      <div className="wrap">
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(0, 440px) 1fr",
            gap: 80,
            alignItems: "center",
          }}
        >
          <div className="reveal">
            <div className="section-index">09 · Continuity</div>
            <h2 className="h-1 mt-16">
              The next piece of work
              <br />
              starts with the context
              <br />
              of the last one.
            </h2>
            <p className="lede mt-24" style={{ maxWidth: 420 }}>
              Every approved message, resolved ticket, and closed thread is folded back into the
              network. The team never restarts from zero.
            </p>
            <div
              className="mt-32 mono"
              style={{ fontSize: 13, color: "var(--forest-4)", letterSpacing: "-0.005em" }}
            >
              STOP STARTING OVER.
            </div>
          </div>

          <div className="reveal reveal-delay-2">
            <Flywheel />
          </div>
        </div>
      </div>
    </section>
  );
};

const Flywheel = () => {
  const stages = [
    { label: "Work happens", detail: "In your existing tools." },
    { label: "Context is captured", detail: "By the continuity bridge." },
    { label: "Twin prepares", detail: "The next piece with all of it." },
    { label: "You approve", detail: "And it becomes the new baseline." },
  ];

  return (
    <div
      style={{
        position: "relative",
        aspectRatio: "1",
        maxWidth: 520,
        margin: "0 auto",
      }}
    >
      <svg
        viewBox="0 0 400 400"
        style={{ width: "100%", height: "100%", position: "absolute", inset: 0 }}
      >
        <defs>
          <marker
            id="arrow"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--forest-3)" />
          </marker>
        </defs>
        <circle
          cx="200"
          cy="200"
          r="140"
          fill="none"
          stroke="var(--forest-2)"
          strokeWidth="1"
          strokeDasharray="4 6"
        />
        <circle cx="200" cy="200" r="160" fill="none" stroke="var(--forest-1)" strokeWidth="1" />
        {/* Rotating arc */}
        <circle
          cx="200"
          cy="200"
          r="140"
          fill="none"
          stroke="var(--forest-4)"
          strokeWidth="2"
          strokeDasharray="140 720"
          style={{
            transformOrigin: "200px 200px",
            animation: "flywheel-spin 14s linear infinite",
          }}
        />
        <text
          x="200"
          y="196"
          textAnchor="middle"
          fontSize="12"
          fill="var(--ink-3)"
          fontFamily="var(--font-mono)"
          letterSpacing="0.14em"
        >
          CONTINUITY
        </text>
        <text
          x="200"
          y="214"
          textAnchor="middle"
          fontSize="14"
          fill="var(--forest-5)"
          fontWeight="500"
          letterSpacing="-0.01em"
        >
          Every loop compounds
        </text>
      </svg>

      {stages.map((s, i) => {
        const angle = (i / stages.length) * Math.PI * 2 - Math.PI / 2;
        const R = 47; // percentage
        const x = 50 + Math.cos(angle) * R;
        const y = 50 + Math.sin(angle) * R;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `${x}%`,
              top: `${y}%`,
              transform: "translate(-50%, -50%)",
              width: 150,
              textAlign: "center",
            }}
          >
            <div
              style={{
                width: 30,
                height: 30,
                borderRadius: 999,
                background: "var(--paper-3)",
                border: "1.5px solid var(--forest-3)",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                color: "var(--forest-5)",
                fontSize: 12,
                fontWeight: 500,
                fontFamily: "var(--font-mono)",
                marginBottom: 8,
              }}
            >
              {i + 1}
            </div>
            <div
              style={{
                fontSize: 14,
                color: "var(--ink-0)",
                fontWeight: 500,
                letterSpacing: "-0.008em",
              }}
            >
              {s.label}
            </div>
            <div className="small mt-8" style={{ color: "var(--ink-3)", fontSize: 12 }}>
              {s.detail}
            </div>
          </div>
        );
      })}

      <style>{`
        @keyframes flywheel-spin {
          0%   { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

window.Cycle = Cycle;
