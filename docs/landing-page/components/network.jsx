// Section 04 — The Showdown: Interactive Network Graph
// Force-simulated network of tools + customers + people. Hover to highlight.

const NODES = [
  // Tools (outer)
  {
    id: "salesforce",
    label: "Salesforce",
    kind: "tool",
    tool: "salesforce",
    contributes: "Accounts · opportunities · risk flags",
  },
  {
    id: "gmail",
    label: "Gmail",
    kind: "tool",
    tool: "gmail",
    contributes: "Customer threads · sentiment · commitments",
  },
  {
    id: "zendesk",
    label: "Zendesk",
    kind: "tool",
    tool: "zendesk",
    contributes: "Tickets · escalations · SLAs",
  },
  {
    id: "linear",
    label: "Linear",
    kind: "tool",
    tool: "linear",
    contributes: "Engineering work · shipping status",
  },
  {
    id: "slack",
    label: "Slack",
    kind: "tool",
    tool: "slack",
    contributes: "Team decisions · surfaced context",
  },
  {
    id: "github",
    label: "GitHub",
    kind: "tool",
    tool: "github",
    contributes: "Code changes · deploy status",
  },
  {
    id: "notion",
    label: "Notion",
    kind: "tool",
    tool: "notion",
    contributes: "QBRs · playbooks · notes",
  },
  {
    id: "hubspot",
    label: "HubSpot",
    kind: "tool",
    tool: "hubspot",
    contributes: "Marketing engagement · lead source",
  },

  // Customers (mid ring)
  {
    id: "acme",
    label: "Acme Corp",
    kind: "customer",
    contributes: "$184K ARR · Q3 renewal · at risk",
  },
  {
    id: "northwind",
    label: "Northwind",
    kind: "customer",
    contributes: "$92K ARR · healthy · expansion signal",
  },
  {
    id: "globex",
    label: "Globex",
    kind: "customer",
    contributes: "$260K ARR · onboarding · week 3",
  },
  {
    id: "initech",
    label: "Initech",
    kind: "customer",
    contributes: "$48K ARR · silent · 42d no touch",
  },

  // People (inner)
  { id: "priya", label: "Priya M.", kind: "person", contributes: "CSM · owns Acme, Initech" },
  { id: "jordan", label: "Jordan K.", kind: "person", contributes: "Eng · SSO fix in flight" },
  { id: "maya", label: "Maya C.", kind: "person", contributes: "Champion at Acme" },
];

// Edges — which node relates to which
const EDGES = [
  // Acme touches
  ["acme", "salesforce"],
  ["acme", "gmail"],
  ["acme", "zendesk"],
  ["acme", "linear"],
  ["acme", "slack"],
  ["acme", "github"],
  ["acme", "notion"],
  ["acme", "priya"],
  ["acme", "jordan"],
  ["acme", "maya"],
  // Northwind
  ["northwind", "salesforce"],
  ["northwind", "gmail"],
  ["northwind", "hubspot"],
  ["northwind", "notion"],
  // Globex
  ["globex", "salesforce"],
  ["globex", "zendesk"],
  ["globex", "slack"],
  ["globex", "hubspot"],
  ["globex", "priya"],
  // Initech
  ["initech", "salesforce"],
  ["initech", "gmail"],
  ["initech", "priya"],
  // Jordan touches
  ["jordan", "linear"],
  ["jordan", "github"],
  ["jordan", "slack"],
  // Priya touches
  ["priya", "salesforce"],
  ["priya", "notion"],
  ["priya", "gmail"],
  // Maya
  ["maya", "gmail"],
];

const kindStyle = {
  tool: { r: 22, fill: "var(--paper-3)", stroke: "var(--forest-3)", text: "var(--ink-1)" },
  customer: { r: 18, fill: "var(--forest-4)", stroke: "var(--forest-5)", text: "var(--paper-1)" },
  person: { r: 14, fill: "var(--iw-2)", stroke: "var(--iw-3)", text: "var(--paper-1)" },
};

// Simple force sim, O(n^2)
function useForceLayout(nodes, edges, width, height) {
  const [positions, setPositions] = React.useState(() => {
    // seed on a circle
    const cx = width / 2,
      cy = height / 2;
    return nodes.map((n, i) => {
      const a = (i / nodes.length) * Math.PI * 2;
      const rBase = n.kind === "person" ? 90 : n.kind === "customer" ? 180 : 300;
      return {
        id: n.id,
        x: cx + Math.cos(a) * rBase + (Math.random() - 0.5) * 20,
        y: cy + Math.sin(a) * rBase + (Math.random() - 0.5) * 20,
        vx: 0,
        vy: 0,
      };
    });
  });

  const rafRef = React.useRef(null);
  const posRef = React.useRef(positions);
  posRef.current = positions;

  React.useEffect(() => {
    const cx = width / 2,
      cy = height / 2;
    let iter = 0;
    const step = () => {
      const pos = posRef.current.map((p) => ({ ...p }));
      const byId = Object.fromEntries(pos.map((p) => [p.id, p]));

      // Repulsion
      for (let i = 0; i < pos.length; i++) {
        for (let j = i + 1; j < pos.length; j++) {
          const a = pos[i],
            b = pos[j];
          let dx = b.x - a.x,
            dy = b.y - a.y;
          let d2 = dx * dx + dy * dy;
          if (d2 < 1) d2 = 1;
          const d = Math.sqrt(d2);
          const force = 1400 / d2;
          const fx = (dx / d) * force;
          const fy = (dy / d) * force;
          a.vx -= fx;
          a.vy -= fy;
          b.vx += fx;
          b.vy += fy;
        }
      }

      // Spring on edges
      for (const [a, b] of edges) {
        const na = byId[a],
          nb = byId[b];
        if (!na || !nb) continue;
        const dx = nb.x - na.x,
          dy = nb.y - na.y;
        const d = Math.sqrt(dx * dx + dy * dy) || 0.01;
        const target = 130;
        const k = 0.008;
        const f = (d - target) * k;
        const fx = (dx / d) * f;
        const fy = (dy / d) * f;
        na.vx += fx;
        na.vy += fy;
        nb.vx -= fx;
        nb.vy -= fy;
      }

      // Gravity to center + kind-based radial bias
      const nodesById = Object.fromEntries(nodes.map((n) => [n.id, n]));
      for (const p of pos) {
        const n = nodesById[p.id];
        const targetR = n.kind === "person" ? 100 : n.kind === "customer" ? 200 : 320;
        const dx = p.x - cx,
          dy = p.y - cy;
        const r = Math.sqrt(dx * dx + dy * dy) || 0.01;
        const diff = r - targetR;
        p.vx -= (dx / r) * diff * 0.02;
        p.vy -= (dy / r) * diff * 0.02;
      }

      // Integrate + damping + clamp
      const damping = 0.72;
      for (const p of pos) {
        p.vx *= damping;
        p.vy *= damping;
        p.x += Math.max(-6, Math.min(6, p.vx));
        p.y += Math.max(-6, Math.min(6, p.vy));
        // stay in bounds
        const pad = 40;
        p.x = Math.max(pad, Math.min(width - pad, p.x));
        p.y = Math.max(pad, Math.min(height - pad, p.y));
      }

      setPositions(pos);
      iter++;
      if (iter < 300) rafRef.current = requestAnimationFrame(step);
    };
    rafRef.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafRef.current);
  }, [width, height]); // eslint-disable-line

  return positions;
}

const Network = () => {
  const wrapRef = React.useRef(null);
  const [size, setSize] = React.useState({ w: 1000, h: 620 });
  const [hover, setHover] = React.useState(null);
  const [focused, setFocused] = React.useState("acme");

  React.useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const w = entry.contentRect.width;
      const h = Math.min(720, Math.max(520, w * 0.6));
      setSize({ w, h });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const positions = useForceLayout(NODES, EDGES, size.w, size.h);
  const posMap = Object.fromEntries(positions.map((p) => [p.id, p]));

  const active = hover || focused;
  const isRelated = (id) => {
    if (!active) return true;
    if (id === active) return true;
    return EDGES.some(([a, b]) => (a === active && b === id) || (b === active && a === id));
  };

  const activeNode = NODES.find((n) => n.id === active);

  return (
    <section
      id="network"
      className="section"
      style={{
        background: "var(--forest-5)",
        color: "var(--paper-1)",
        padding: "clamp(96px, 12vh, 140px) 0",
      }}
    >
      <div className="wrap">
        <div style={{ maxWidth: 760 }}>
          <div className="section-index reveal" style={{ color: "var(--forest-2)" }}>
            04 · The connected ecosystem
          </div>
          <h2 className="h-1 reveal reveal-delay-1" style={{ color: "var(--paper-1)" }}>
            The shape of your company's work.
          </h2>
          <p
            className="lede reveal reveal-delay-2 mt-24"
            style={{ color: "var(--forest-1)", maxWidth: 620 }}
          >
            Every account, every conversation, every ticket, every ship. Related. Hover a node to
            see what it contributes.
          </p>
        </div>

        <div
          ref={wrapRef}
          className="reveal reveal-delay-3"
          style={{
            marginTop: 56,
            position: "relative",
            height: size.h,
            borderRadius: 20,
            background:
              "radial-gradient(ellipse at center, rgba(63,94,66,0.4) 0%, rgba(20,30,18,0.6) 70%)",
            border: "1px solid rgba(166,181,148,0.15)",
            overflow: "hidden",
          }}
        >
          <svg
            width={size.w}
            height={size.h}
            style={{ position: "absolute", inset: 0, display: "block" }}
          >
            {/* Edges */}
            {EDGES.map(([a, b], i) => {
              const pa = posMap[a],
                pb = posMap[b];
              if (!pa || !pb) return null;
              const isActive = active && (a === active || b === active);
              return (
                <line
                  key={i}
                  x1={pa.x}
                  y1={pa.y}
                  x2={pb.x}
                  y2={pb.y}
                  stroke={isActive ? "rgba(216,223,201,0.9)" : "rgba(166,181,148,0.18)"}
                  strokeWidth={isActive ? 1.4 : 0.7}
                  style={{ transition: "stroke 0.2s, stroke-width 0.2s" }}
                />
              );
            })}
            {/* Nodes */}
            {NODES.map((n) => {
              const p = posMap[n.id];
              if (!p) return null;
              const s = kindStyle[n.kind];
              const related = isRelated(n.id);
              const isActive = active === n.id;
              return (
                <g
                  key={n.id}
                  transform={`translate(${p.x}, ${p.y})`}
                  style={{
                    cursor: "pointer",
                    opacity: related ? 1 : 0.28,
                    transition: "opacity 0.2s",
                  }}
                  onMouseEnter={() => setHover(n.id)}
                  onMouseLeave={() => setHover(null)}
                  onClick={() => setFocused(n.id)}
                >
                  <circle
                    r={s.r + (isActive ? 4 : 0)}
                    fill={s.fill}
                    stroke={s.stroke}
                    strokeWidth={isActive ? 2 : 1}
                    style={{ transition: "r 0.2s, stroke-width 0.2s" }}
                  />
                  {n.kind === "tool" ? (
                    <foreignObject x={-14} y={-14} width={28} height={28}>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          width: "100%",
                          height: "100%",
                          color: "var(--forest-5)",
                        }}
                      >
                        <ToolMark id={n.tool} size={22} mono />
                      </div>
                    </foreignObject>
                  ) : (
                    <text
                      textAnchor="middle"
                      dy={4}
                      fontSize={n.kind === "customer" ? 11 : 10}
                      fontWeight={500}
                      fill={s.text}
                      style={{
                        pointerEvents: "none",
                        fontFamily: "var(--font-sans)",
                        letterSpacing: "-0.005em",
                      }}
                    >
                      {n.kind === "customer"
                        ? n.label.split(" ")[0]
                        : n.label
                            .split(" ")
                            .map((w) => w[0])
                            .join("")}
                    </text>
                  )}
                  {/* Label under node */}
                  {(isActive || n.kind === "customer") && (
                    <text
                      textAnchor="middle"
                      y={s.r + 16}
                      fontSize={11}
                      fill={"var(--paper-1)"}
                      style={{
                        pointerEvents: "none",
                        fontFamily: "var(--font-sans)",
                        letterSpacing: "-0.005em",
                      }}
                    >
                      {n.label}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>

          {/* Side panel */}
          {activeNode && (
            <div
              style={{
                position: "absolute",
                top: 20,
                right: 20,
                width: 300,
                padding: 20,
                background: "rgba(20, 30, 18, 0.72)",
                backdropFilter: "blur(12px)",
                border: "1px solid rgba(216,223,201,0.15)",
                borderRadius: 12,
                color: "var(--paper-1)",
              }}
            >
              <div
                className="mono"
                style={{
                  fontSize: 11,
                  color: "var(--forest-2)",
                  letterSpacing: "0.12em",
                  textTransform: "uppercase",
                }}
              >
                {activeNode.kind}
              </div>
              <div
                style={{ fontSize: 20, fontWeight: 500, marginTop: 6, letterSpacing: "-0.012em" }}
              >
                {activeNode.label}
              </div>
              <div
                style={{ fontSize: 13, color: "var(--forest-1)", marginTop: 10, lineHeight: 1.45 }}
              >
                {activeNode.contributes}
              </div>
              <div
                style={{
                  marginTop: 14,
                  paddingTop: 12,
                  borderTop: "1px solid rgba(216,223,201,0.12)",
                  fontSize: 11,
                  color: "var(--forest-2)",
                }}
              >
                Related · {EDGES.filter(([a, b]) => a === active || b === active).length}{" "}
                connections
              </div>
            </div>
          )}

          {/* Legend */}
          <div
            style={{
              position: "absolute",
              bottom: 20,
              left: 20,
              display: "flex",
              gap: 18,
              fontSize: 12,
              color: "var(--forest-1)",
            }}
          >
            <div className="row gap-8 center">
              <span
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 999,
                  background: "var(--paper-3)",
                  border: "1px solid var(--forest-3)",
                }}
              />{" "}
              Tools
            </div>
            <div className="row gap-8 center">
              <span
                style={{ width: 10, height: 10, borderRadius: 999, background: "var(--forest-4)" }}
              />{" "}
              Customers
            </div>
            <div className="row gap-8 center">
              <span
                style={{ width: 10, height: 10, borderRadius: 999, background: "var(--iw-2)" }}
              />{" "}
              People
            </div>
          </div>
        </div>

        <div
          className="mt-32 reveal"
          style={{ color: "var(--forest-1)", fontSize: 14, maxWidth: 620 }}
        >
          You are looking at the literal shape of your operating rhythm — assembled once, kept
          current by the bridge.
        </div>
      </div>
    </section>
  );
};

window.Network = Network;
