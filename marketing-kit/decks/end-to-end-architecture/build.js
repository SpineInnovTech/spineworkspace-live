const pptxgen = require("pptxgenjs");

const p = new pptxgen();
p.layout = "LAYOUT_WIDE";
p.author = "Nirmal";
p.company = "SpineWorkspace";
p.title = "SpineWorkspace — Full End-to-End Architecture";
p.subject = "Founder full end-to-end framing, 2026-09-03";

// ---------- design tokens: @spineworkspace/design-system v2, dark theme (--iw-*) ----------
const C = {
  bg: "0F1115",
  surface: "161A22",
  surface2: "1C212B",
  line: "262B35",
  primary: "00A1E0",
  s1: "38BDF8",
  accent: "F59E0B",
  danger: "EF4444",
  text: "E6E8EC",
  muted: "9AA3B2",
  faint: "6E7686",
};
const F = { body: "Segoe UI", mono: "Consolas" };
const W = 13.33;
const TOTAL = 25;

const tx = (s, t, o) =>
  s.addText(
    t,
    Object.assign({ fontFace: F.body, color: C.text, margin: 0, valign: "top", align: "left" }, o)
  );
const mx = (s, t, o) =>
  s.addText(
    t,
    Object.assign({ fontFace: F.mono, color: C.muted, margin: 0, valign: "top", align: "left" }, o)
  );
const rrect = (s, o) =>
  s.addShape(
    p.shapes.ROUNDED_RECTANGLE,
    Object.assign(
      { rectRadius: 0.11, fill: { color: C.surface }, line: { color: C.line, width: 0.75 } },
      o
    )
  );
const hline = (s, x, y, w, color) =>
  s.addShape(p.shapes.LINE, { x, y, w, h: 0, line: { color: color || C.line, width: 0.75 } });
const varr = (s, x, y, h, o) =>
  s.addShape(
    p.shapes.LINE,
    Object.assign(
      {
        x,
        y,
        w: 0,
        h,
        line: Object.assign({ color: C.muted, width: 1.25, endArrowType: "triangle" }, o || {}),
      },
      {}
    )
  );
const harrow = (s, x, y, w, o) =>
  s.addShape(
    p.shapes.LINE,
    Object.assign(
      {
        x,
        y,
        w,
        h: 0,
        line: Object.assign({ color: C.muted, width: 1.25, endArrowType: "triangle" }, o || {}),
      },
      {}
    )
  );
const node = (s, x, y, w, h, label, o = {}) => {
  s.addShape(p.shapes.ROUNDED_RECTANGLE, {
    x,
    y,
    w,
    h,
    rectRadius: 0.08,
    fill: { color: o.fill || C.surface },
    line: { color: o.line || C.line, width: o.lw || 0.75 },
  });
  tx(s, label, {
    x,
    y,
    w,
    h,
    fontSize: o.fs || 12.5,
    bold: !!o.bold,
    color: o.color || C.text,
    align: "center",
    valign: "middle",
    fontFace: o.font || F.mono,
    lineSpacingMultiple: 0.98,
  });
};
const vchain = (s, items, x, y, w, h, pitch, o = {}) =>
  items.forEach((t, i) => {
    node(s, x, y + i * pitch, w, h, t, o);
    if (i < items.length - 1) varr(s, x + w / 2, y + i * pitch + h, pitch - h);
  });

function base(num, kicker, kcolor) {
  const s = p.addSlide();
  s.background = { color: C.bg };
  if (kicker)
    mx(s, kicker, {
      x: 0.55,
      y: 0.42,
      w: 10.5,
      h: 0.3,
      fontSize: 12.5,
      color: kcolor || C.faint,
      charSpacing: 1.5,
    });
  mx(s, String(num).padStart(2, "0") + " / " + TOTAL, {
    x: 12.0,
    y: 7.05,
    w: 0.8,
    h: 0.26,
    fontSize: 12,
    color: C.faint,
    align: "right",
  });
  return s;
}
function title(s, t, size) {
  tx(s, t, { x: 0.55, y: 0.78, w: 12.2, h: 0.52, fontSize: size || 28, bold: true });
}

function network(s, nodes, edges) {
  edges.forEach(([a, b]) => {
    const A = nodes[a],
      B = nodes[b];
    s.addShape(p.shapes.LINE, {
      x: Math.min(A[0], B[0]),
      y: Math.min(A[1], B[1]),
      w: Math.abs(A[0] - B[0]),
      h: Math.abs(A[1] - B[1]),
      flipV: (A[0] - B[0]) * (A[1] - B[1]) < 0,
      line: { color: C.line, width: 0.75, transparency: 25 },
    });
  });
  nodes.forEach((n) => {
    s.addShape(p.shapes.OVAL, {
      x: n[0] - n[2],
      y: n[1] - n[2],
      w: n[2] * 2,
      h: n[2] * 2,
      fill: { color: n[3] },
      line: { type: "none" },
    });
    if (n[3] === C.accent)
      s.addShape(p.shapes.OVAL, {
        x: n[0] - n[2] - 0.06,
        y: n[1] - n[2] - 0.06,
        w: n[2] * 2 + 0.12,
        h: n[2] * 2 + 0.12,
        fill: { type: "none" },
        line: { color: C.accent, width: 1, transparency: 45 },
      });
  });
}

// =========================================================
// S1 — COVER
// =========================================================
{
  const s = p.addSlide();
  s.background = { color: C.bg };
  mx(s, "$ spineworkspace --end-to-end --architecture --planes 9", {
    x: 0.6,
    y: 1.3,
    w: 8.5,
    h: 0.3,
    fontSize: 13,
    color: C.faint,
  });
  tx(
    s,
    [
      {
        text: "Full End-to-End",
        options: { fontSize: 56, bold: true, color: C.primary, breakLine: true },
      },
      {
        text: "from business objective to organizational memory",
        options: { fontSize: 20, color: C.text },
      },
    ],
    { x: 0.6, y: 1.8, w: 10.8, h: 2.0, lineSpacingMultiple: 1.15 }
  );
  tx(
    s,
    "The organizational continuity platform for the human\u2013AI enterprise \u2014 two dimensions, one loop: what the system accomplishes, and the machine that makes it happen.",
    { x: 0.62, y: 4.05, w: 8.4, h: 0.9, fontSize: 15, color: C.muted, lineSpacingMultiple: 1.2 }
  );
  rrect(s, { x: 0.62, y: 5.35, w: 7.1, h: 1.0 });
  tx(
    s,
    [
      {
        text: "Humans and AI should not have to reconstruct the organization every time they need to do work.",
        options: { fontSize: 14, bold: true, color: C.accent, breakLine: true },
      },
      {
        text: "the deepest invariant \u00B7 founder framing \u00B7 2026-09-03",
        options: { fontFace: F.mono, fontSize: 12, color: C.muted },
      },
    ],
    { x: 0.87, y: 5.52, w: 6.7, h: 0.72, lineSpacingMultiple: 1.2 }
  );
  network(
    s,
    [
      [9.9, 1.4, 0.07, C.primary],
      [11.4, 1.0, 0.08, C.primary],
      [12.6, 1.7, 0.06, C.s1],
      [10.5, 2.6, 0.1, C.primary],
      [12.0, 3.1, 0.07, C.accent],
      [9.7, 3.7, 0.07, C.s1],
      [11.2, 4.3, 0.09, C.primary],
      [12.6, 4.5, 0.06, C.s1],
      [10.2, 5.2, 0.05, C.s1],
      [11.9, 5.4, 0.07, C.primary],
    ],
    [
      [0, 1],
      [1, 2],
      [1, 3],
      [3, 4],
      [2, 4],
      [3, 5],
      [5, 6],
      [4, 6],
      [6, 7],
      [5, 8],
      [6, 8],
      [6, 9],
    ]
  );
  s.addNotes(
    "Founder full end-to-end framing, 2026-09-03. This deck is a visualization of that framing - not canon (canon changes require ADRs). Two dimensions: the organizational lifecycle (what) and the technical execution stack (how)."
  );
}

// =========================================================
// S2 — TWO DIMENSIONS
// =========================================================
{
  const s = base(2, "> THE FRAME \u00B7 TWO DIMENSIONS", C.faint);
  title(s, "What it accomplishes \u00D7 how it makes it happen");
  rrect(s, { x: 0.55, y: 1.6, w: 6.0, h: 4.5 });
  mx(s, "DIMENSION 1 \u00B7 ORGANIZATIONAL LIFECYCLE", {
    x: 0.85,
    y: 1.8,
    w: 5.4,
    h: 0.26,
    fontSize: 12,
    color: C.primary,
    charSpacing: 1,
  });
  mx(s, "what the system accomplishes", {
    x: 0.85,
    y: 2.08,
    w: 5.4,
    h: 0.24,
    fontSize: 12,
    color: C.faint,
  });
  ["Business Context", "Work", "Outcome", "Continuity"].forEach((t, i) => {
    node(s, 1.35, 2.5 + i * 0.88, 4.4, 0.52, t, {
      fill: C.surface2,
      line: C.primary,
      lw: i === 0 || i === 3 ? 1.25 : 0.75,
      fs: 14,
      bold: true,
      font: F.body,
    });
    if (i < 3) varr(s, 3.55, 3.02 + i * 0.88, 0.36);
  });
  rrect(s, { x: 6.78, y: 1.6, w: 6.0, h: 4.5 });
  mx(s, "DIMENSION 2 \u00B7 TECHNICAL EXECUTION STACK", {
    x: 7.08,
    y: 1.8,
    w: 5.4,
    h: 0.26,
    fontSize: 12,
    color: C.accent,
    charSpacing: 1,
  });
  mx(s, "how the system makes it happen", {
    x: 7.08,
    y: 2.08,
    w: 5.4,
    h: 0.24,
    fontSize: 12,
    color: C.faint,
  });
  const stack = [
    "Identity",
    "Ecosystem",
    "Discovery / Activation",
    "Ingestion",
    "Spine",
    "Projection",
    "Twin",
    "Capability",
    "Governance",
    "Execution",
    "Reconciliation",
  ];
  stack.forEach((t, i) => {
    const col = i < 6 ? 0 : 1,
      row = i % 6;
    node(s, 7.08 + col * 2.95, 2.5 + row * 0.56, 2.75, 0.42, t, { fs: 12, font: F.body });
  });
  tx(
    s,
    [
      { text: "The first is ", options: { color: C.muted, breakLine: false } },
      { text: "what", options: { color: C.primary, bold: true, breakLine: false } },
      {
        text: " the system accomplishes. The second is ",
        options: { color: C.muted, breakLine: false },
      },
      { text: "how", options: { color: C.accent, bold: true, breakLine: false } },
      {
        text: " it makes it happen. The two dimensions must not be collapsed.",
        options: { color: C.muted },
      },
    ],
    { x: 0.55, y: 6.32, w: 12.2, h: 0.58, fontSize: 14.5, align: "center" }
  );
  s.addNotes(
    "The organizing frame of this deck: dimension 1 is the business-level loop; dimension 2 is the full technical machine underneath. Every later slide sits in one of the two dimensions."
  );
}

// =========================================================
// S3 — BUSINESS-LEVEL LOOP
// =========================================================
{
  const s = base(3, "> DIMENSION 1 \u00B7 THE BUSINESS-LEVEL LOOP", C.primary);
  title(s, "The business-level loop", 28);
  node(
    s,
    3.67,
    1.5,
    6.0,
    0.72,
    "ORGANIZATION\nGoals \u00B7 Objectives \u00B7 KPI \u00B7 Strategy \u00B7 People \u00B7 Customers \u00B7 Processes \u00B7 Policies",
    { fill: C.surface2, fs: 12, bold: false }
  );
  varr(s, W / 2, 2.22, 0.24);
  node(
    s,
    3.67,
    2.46,
    6.0,
    0.72,
    "BUSINESS CONTEXT\nBusiness reality \u00B7 Work \u00B7 Decisions \u00B7 Relationships \u00B7 Knowledge \u00B7 Evidence \u00B7 Outcomes \u00B7 Continuity",
    { line: C.primary, lw: 1.5, fs: 12, bold: false }
  );
  s.addShape(p.shapes.LINE, {
    x: 3.4,
    y: 3.18,
    w: 3.26,
    h: 0.42,
    flipV: true,
    line: { color: C.muted, width: 1.25 },
  });
  s.addShape(p.shapes.LINE, {
    x: 6.67,
    y: 3.18,
    w: 3.26,
    h: 0.42,
    line: { color: C.muted, width: 1.25 },
  });
  node(s, 1.4, 3.6, 4.0, 0.5, "HUMAN PARTICIPANT", { fs: 13, bold: true });
  node(s, 7.93, 3.6, 4.0, 0.5, "AI PARTICIPANT", { fs: 13, bold: true });
  varr(s, 3.4, 4.1, 0.28);
  varr(s, 9.93, 4.1, 0.28);
  node(s, 1.4, 4.38, 4.0, 0.5, "Personal Contextual Memory", {
    fs: 12,
    color: C.s1,
    line: C.s1,
    lw: 1,
  });
  node(s, 7.93, 4.38, 4.0, 0.5, "AI Continuity Memory", { fs: 12, color: C.s1, line: C.s1, lw: 1 });
  s.addShape(p.shapes.LINE, {
    x: 3.4,
    y: 4.88,
    w: 3.26,
    h: 0.36,
    line: { color: C.muted, width: 1.25 },
  });
  s.addShape(p.shapes.LINE, {
    x: 6.67,
    y: 4.88,
    w: 3.26,
    h: 0.36,
    flipV: true,
    line: { color: C.muted, width: 1.25 },
  });
  node(s, 4.92, 5.24, 3.5, 0.5, "SHARED WORK", { fill: C.surface2, fs: 14, bold: true });
  varr(s, W / 2, 5.74, 0.26);
  node(s, 4.92, 6.0, 3.5, 0.45, "OUTCOME", { fs: 13, bold: true });
  varr(s, W / 2, 6.45, 0.24);
  node(s, 4.92, 6.69, 3.5, 0.45, "SPINE CONTINUITY", {
    line: C.accent,
    lw: 1.5,
    color: C.accent,
    fs: 13,
    bold: true,
  });
  s.addNotes(
    "Dimension 1 in full: organization feeds business context; human and AI participants receive it through their own continuity; shared work produces outcomes that close into spine continuity."
  );
}

// =========================================================
// S4 — IDENTITY → AUTHORITY
// =========================================================
{
  const s = base(4, "> STACK 1 \u00B7 IDENTITY \u2192 AUTHORITY", C.accent);
  title(s, "Everything begins with One Auth");
  node(s, 5.17, 1.6, 3.0, 0.55, "IW ONE AUTH", {
    fill: C.surface2,
    line: C.primary,
    lw: 1.5,
    fs: 15,
    bold: true,
  });
  [
    ["Human", 1.9],
    ["Twin", 5.47],
    ["Agent", 9.03],
  ].forEach((ch) => {
    s.addShape(p.shapes.LINE, {
      x: Math.min(6.67, ch[1] + 1.2),
      y: 2.15,
      w: Math.abs(6.67 - (ch[1] + 1.2)),
      h: 0.45,
      flipV: ch[1] + 1.2 < 6.67,
      line: { color: C.muted, width: 1.25 },
    });
    node(s, ch[1], 2.6, 2.4, 0.5, ch[0], { fs: 13, bold: true });
  });
  s.addShape(p.shapes.LINE, {
    x: 3.1,
    y: 3.1,
    w: 3.57,
    h: 0.35,
    flipV: true,
    line: { color: C.muted, width: 1.25 },
  });
  s.addShape(p.shapes.LINE, {
    x: 6.67,
    y: 3.1,
    w: 0,
    h: 0.35,
    line: { color: C.muted, width: 1.25 },
  });
  s.addShape(p.shapes.LINE, {
    x: 6.67,
    y: 3.1,
    w: 3.56,
    h: 0.35,
    line: { color: C.muted, width: 1.25 },
  });
  node(s, 4.92, 3.45, 3.5, 0.5, "Tenant / Workspace / Role", { fs: 13 });
  varr(s, W / 2, 3.95, 0.3);
  node(s, 4.92, 4.25, 3.5, 0.5, "Scope / Consent / Authority", { fs: 13 });
  varr(s, W / 2, 4.75, 0.3);
  node(s, 4.92, 5.05, 3.5, 0.5, "Delegation", {
    line: C.accent,
    lw: 1.5,
    color: C.accent,
    fs: 13,
    bold: true,
  });
  tx(
    s,
    [
      { text: "One Auth establishes ", options: { color: C.text, breakLine: false } },
      { text: "who", options: { color: C.primary, bold: true, breakLine: false } },
      { text: ", ", options: { color: C.text, breakLine: false } },
      { text: "where", options: { color: C.primary, bold: true, breakLine: false } },
      { text: ", and ", options: { color: C.text, breakLine: false } },
      { text: "under what authority", options: { color: C.primary, bold: true, breakLine: false } },
      { text: ".", options: { color: C.text, breakLine: false } },
    ],
    { x: 0.55, y: 6.0, w: 12.2, h: 0.35, fontSize: 15, align: "center" }
  );
  tx(s, "The downstream system must not reconstruct authority independently.", {
    x: 0.55,
    y: 6.45,
    w: 12.2,
    h: 0.3,
    fontSize: 13,
    italic: true,
    color: C.muted,
    align: "center",
  });
  s.addNotes(
    "Identity precedes everything: one auth fans out to human, Twin and agent, resolves tenant/workspace/role, then scope, consent, authority and delegation."
  );
}

// =========================================================
// S5 — ECOSYSTEM → DISCOVERY → THE QUESTION CHAIN
// =========================================================
{
  const s = base(5, "> STACK 2\u20133 \u00B7 ECOSYSTEM \u00B7 DISCOVERY", C.primary);
  title(s, "Connect the organization, then understand what exists", 26);
  node(s, 0.55, 1.55, 2.3, 0.5, "INTEGRATION\nMANAGER", {
    fill: C.surface2,
    line: C.primary,
    lw: 1.25,
    fs: 11.5,
    bold: true,
  });
  harrow(s, 2.85, 1.8, 0.35);
  node(s, 3.2, 1.55, 2.7, 0.5, "Connectors \u2192 SaaS", { fs: 12 });
  node(s, 6.1, 1.55, 2.7, 0.5, "APIs \u2192 systems & data", { fs: 12 });
  node(s, 9.0, 1.55, 2.7, 0.5, "MCP \u2192 MCP servers", { fs: 12 });
  node(s, 12.0, 1.55, 0.78, 0.5, "\u2026", { fs: 12, color: C.faint });
  harrow(s, 11.7, 1.8, 0.3);
  harrow(s, 8.8, 1.8, 0.3);
  harrow(s, 5.9, 1.8, 0.3);
  node(
    s,
    3.2,
    2.25,
    8.5,
    0.42,
    "CONNECTED ECOSYSTEM \u2014 SaaS \u00B7 APIs \u00B7 databases \u00B7 files \u00B7 email \u00B7 comms \u00B7 internal systems \u00B7 external agents \u00B7 plugins",
    { fill: C.bg, fs: 11.5, color: C.muted }
  );
  node(s, 0.55, 2.95, 2.3, 0.5, "DISCOVERY", {
    fill: C.surface2,
    line: C.primary,
    lw: 1.25,
    fs: 12.5,
    bold: true,
  });
  harrow(s, 2.85, 3.2, 0.35);
  ["Systems / data", "Capabilities", "Schemas", "Agents", "MCP", "Models"].forEach((t, i) =>
    node(s, 3.2 + i * 1.62, 2.95, 1.5, 0.5, t, { fs: 11.5 })
  );
  node(s, 3.2, 3.65, 9.58, 0.42, "AVAILABLE WORLD", {
    fill: C.bg,
    line: C.s1,
    lw: 1,
    color: C.s1,
    fs: 12,
    bold: true,
  });
  mx(s, "the canonical separation \u2014 required by the canon", {
    x: 0.55,
    y: 4.35,
    w: 12.2,
    h: 0.26,
    fontSize: 12,
    color: C.accent,
    align: "center",
  });
  const q = [
    ["What exists?", "Discovery"],
    ["How can it be performed?", "Capability Fabric"],
    ["May it be performed?", "Governance"],
    ["How do we coordinate it?", "Hermes"],
    ["Perform it.", "Execution Provider"],
    ["What actually happened?", "Verification"],
    ["What becomes state?", "Reconciliation"],
  ];
  q.forEach((it, i) => {
    const x = 0.55 + i * 1.765;
    rrect(s, {
      x,
      y: 4.7,
      w: 1.66,
      h: 1.3,
      rectRadius: 0.08,
      fill: { color: i === 2 ? C.surface2 : C.surface },
      line: { color: i === 2 ? C.accent : C.line, width: i === 2 ? 1.25 : 0.75 },
    });
    tx(s, it[0], {
      x: x + 0.08,
      y: 4.84,
      w: 1.5,
      h: 0.72,
      fontSize: 12,
      color: C.text,
      align: "center",
      lineSpacingMultiple: 1.02,
    });
    mx(s, it[1], {
      x: x + 0.06,
      y: 5.62,
      w: 1.54,
      h: 0.32,
      fontSize: 11.5,
      bold: true,
      color: i === 2 ? C.accent : C.primary,
      align: "center",
    });
    if (i < 6) harrow(s, x + 1.66, 5.35, 0.105, { width: 1 });
  });
  tx(
    s,
    "The Integration Manager manages the ecosystem \u2014 it does not become the organizational source of truth.",
    { x: 0.55, y: 6.35, w: 12.2, h: 0.3, fontSize: 13.5, color: C.text, align: "center" }
  );
  tx(
    s,
    "Discovery never answers \u201Cmay it\u201D, Governance never answers \u201Chow\u201D \u2014 each question has exactly one owner.",
    {
      x: 0.55,
      y: 6.72,
      w: 12.2,
      h: 0.3,
      fontSize: 12.5,
      italic: true,
      color: C.muted,
      align: "center",
    }
  );
  s.addNotes(
    "Ecosystem then discovery produce the available world. The seven-question chain is the canonical separation: discovery, capability, governance, hermes, provider, verification, reconciliation."
  );
}

// =========================================================
// S6 — CONFIGURATION → ACTIVATION
// =========================================================
{
  const s = base(6, "> STACK 4 \u00B7 CONFIGURATION \u2192 ACTIVATION", C.primary);
  title(s, "Activation is a compiler boundary");
  vchain(s, ["ACTIVATION MANAGER", "ACTIVATION BRIDGE"], 0.55, 1.7, 3.1, 0.5, 0.85, {
    fs: 12.5,
    bold: true,
    fill: C.surface2,
  });
  mx(s, "compile", {
    x: 0.7,
    y: 3.18,
    w: 2.8,
    h: 0.24,
    fontSize: 12,
    color: C.faint,
    align: "center",
  });
  varr(s, 2.1, 3.05, 0.35);
  node(s, 0.55, 3.5, 7.0, 2.15, "", { line: C.primary, lw: 1.5, fill: C.surface2 });
  tx(s, "ACTIVE OPERATING ENVIRONMENT", {
    x: 0.55,
    y: 3.66,
    w: 7.0,
    h: 0.3,
    fontFace: F.mono,
    fontSize: 13.5,
    bold: true,
    color: C.primary,
    align: "center",
  });
  const env = [
    "Identity",
    "Tenant",
    "Workspace",
    "Role",
    "Connections",
    "Policies",
    "Data",
    "Capabilities",
    "Agents",
    "Readiness",
    "Runtime configuration",
  ];
  env.forEach((t, i) => {
    const col = i < 6 ? 0 : 1,
      row = i % 6;
    mx(s, "\u2022 " + t, {
      x: 1.0 + col * 3.3,
      y: 4.05 + row * 0.26,
      w: 3.2,
      h: 0.24,
      fontSize: 12,
      color: C.text,
    });
  });
  varr(s, 4.05, 5.65, 0.3);
  node(s, 2.55, 5.95, 3.0, 0.5, "ACTIVE WORKSPACE", {
    line: C.primary,
    lw: 1.5,
    fs: 13.5,
    bold: true,
  });
  rrect(s, { x: 8.15, y: 1.7, w: 4.65, h: 4.75, rectRadius: 0.11 });
  tx(s, "Not an onboarding UI.", {
    x: 8.45,
    y: 1.92,
    w: 4.1,
    h: 0.35,
    fontSize: 15.5,
    bold: true,
    color: C.accent,
  });
  tx(s, "When the environment changes, the active environment is recompiled:", {
    x: 8.45,
    y: 2.35,
    w: 4.1,
    h: 0.55,
    fontSize: 12.5,
    color: C.muted,
    lineSpacingMultiple: 1.12,
  });
  [
    "connector added",
    "role changed",
    "policy changed",
    "MCP activated",
    "capability installed",
    "provider disabled",
    "workspace configuration changed",
  ].forEach((t, i) => {
    s.addShape(p.shapes.RECTANGLE, {
      x: 8.45,
      y: 3.02 + i * 0.42 + 0.07,
      w: 0.1,
      h: 0.1,
      fill: { color: C.accent },
      line: { type: "none" },
    });
    mx(s, t, { x: 8.68, y: 3.02 + i * 0.42, w: 4.0, h: 0.3, fontSize: 12.5, color: C.text });
  });
  s.addNotes(
    "Discovery says what exists; configuration selects; activation compiles the active operating environment. Any environment change triggers recompilation."
  );
}

// =========================================================
// S7 — INGESTION
// =========================================================
{
  const s = base(7, "> STACK 5 \u00B7 INGESTION", C.primary);
  title(s, "Reality enters the Spine through a governed path", 26);
  vchain(
    s,
    [
      "External Reality",
      "Gateway",
      "Loader Runtime",
      "Normalizer",
      "Triage",
      "Governed Spine Writers",
      "ADAPTIVE SPINE",
    ],
    0.7,
    1.6,
    3.0,
    0.5,
    0.73,
    { fs: 12.5 }
  );
  node(s, 7, 6.0 - 0.55 + 0.5 - 0.5, 3.0, 0.5, "ADAPTIVE SPINE", {
    line: C.primary,
    lw: 1.75,
    color: C.primary,
    fs: 13,
    bold: true,
    fill: C.surface2,
  });
  const flows = [
    ["Flow A \u2014 structured operational", 2.55],
    ["Flow B \u2014 unstructured context", 3.13],
    ["Flow C \u2014 AI / cognitive continuity", 3.71],
    ["Flow D \u2014 platform / control", 4.29],
  ];
  flows.forEach((f) => {
    s.addShape(p.shapes.LINE, {
      x: 3.7,
      y: 2.98,
      w: 0.4,
      h: f[1] + 0.21 - 2.98,
      line: { color: C.faint, width: 1 },
    });
    node(s, 4.1, f[1], 2.75, 0.42, f[0], { fs: 11.5, color: C.muted });
  });
  rrect(s, {
    x: 7.15,
    y: 1.6,
    w: 5.65,
    h: 2.6,
    rectRadius: 0.11,
    line: { color: C.accent, width: 1.25 },
  });
  tx(
    s,
    "\u201CTriage classifies. Governance decides. Pipeline promotes. Spine owns organizational memory. Twin consumes the governed result.\u201D",
    {
      x: 7.42,
      y: 1.85,
      w: 5.1,
      h: 1.55,
      fontSize: 15,
      bold: true,
      color: C.text,
      lineSpacingMultiple: 1.2,
    }
  );
  tx(s, "the canonical ingestion rule", {
    x: 7.42,
    y: 3.55,
    w: 5.1,
    h: 0.28,
    fontSize: 12,
    color: C.faint,
  });
  tx(
    s,
    "This prevents an arbitrary connector, agent, or AI model from declaring organizational truth.",
    { x: 7.15, y: 4.5, w: 5.65, h: 0.6, fontSize: 13, color: C.muted, lineSpacingMultiple: 1.15 }
  );
  tx(
    s,
    "Flows: A structured operational \u00B7 B unstructured context \u00B7 C AI / cognitive continuity \u00B7 D platform / control state",
    { x: 0.55, y: 6.5, w: 12.2, h: 0.28, fontSize: 12, color: C.faint, align: "center" }
  );
  s.addNotes(
    "Four loader flows feed one governed path: gateway, loader, normalizer, triage, governed writers, adaptive spine. The canonical rule keeps truth-authority out of reach of connectors and models."
  );
}

// =========================================================
// S8 — BASE SPINE → ADAPTIVE SPINE
// =========================================================
{
  const s = base(8, "> STACK 6 \u00B7 BASE SPINE \u2192 ADAPTIVE SPINE", C.accent);
  title(s, "The Base Spine is mandatory. Expansion is additive only.");
  node(s, 0.55, 1.7, 5.4, 0.85, "MANDATORY BASE SPINE\nthe minimum valid operating contract", {
    line: C.accent,
    lw: 1.5,
    fs: 14,
    bold: true,
    fill: C.surface2,
  });
  const ex = [
    "Department expansion",
    "Industry expansion",
    "Role expansion",
    "Connector expansion",
    "Tenant expansion",
    "Contextual expansion",
  ];
  ex.forEach((t, i) =>
    node(s, 0.55 + (i % 3) * 1.87, 2.85 + Math.floor(i / 3) * 0.6, 1.72, 0.46, t, {
      fs: 11.5,
      color: C.muted,
    })
  );
  ["+", "+", "", "+", "+"].forEach(() => {});
  tx(s, "=", {
    x: 6.1,
    y: 3.6,
    w: 0.6,
    h: 0.6,
    fontSize: 40,
    bold: true,
    color: C.faint,
    align: "center",
  });
  node(
    s,
    6.9,
    3.2,
    5.9,
    1.5,
    "EFFECTIVE SPINE\none operating model \u2014 projected per role, per context",
    { line: C.primary, lw: 1.75, fs: 17, bold: true, fill: C.surface2 }
  );
  tx(
    s,
    [
      {
        text: "The base cannot be reduced, replaced or redefined by a role, connector or industry. ",
        options: { color: C.text, bold: true, breakLine: false },
      },
      {
        text: "The organization \u2014 not Salesforce, Jira, Slack or any other provider \u2014 owns the semantic model.",
        options: { color: C.muted },
      },
    ],
    { x: 0.55, y: 5.35, w: 12.2, h: 0.8, fontSize: 14.5, lineSpacingMultiple: 1.2 }
  );
  mx(s, "never:  role \u2192 select subset of schema \u2192 create custom workspace", {
    x: 0.55,
    y: 6.35,
    w: 12.2,
    h: 0.26,
    fontSize: 12.5,
    color: C.faint,
    align: "center",
  });
  mx(
    s,
    "no expansion may remove: tenancy \u00B7 provenance \u00B7 authority \u00B7 evidence \u00B7 lifecycle \u00B7 sync \u00B7 reconciliation contracts",
    { x: 0.55, y: 6.68, w: 12.2, h: 0.26, fontSize: 12, color: C.faint, align: "center" }
  );
  s.addNotes(
    "Base plus expansions equals the effective spine. Adaptation happens in projection and semantics, never by redefining the base contract."
  );
}

// =========================================================
// S9 — SPINE FABRIC & STORAGE AUTHORITY
// =========================================================
{
  const s = base(9, "> STACK 7\u20138 \u00B7 SPINE FABRIC \u00B7 STORAGE", C.primary);
  title(s, "Spine Fabric is the connective tissue \u2014 with logical authority", 26);
  const srcs = [
    "MCP",
    "REST",
    "Webhooks",
    "Databases",
    "Files",
    "SaaS",
    "Agents",
    "Humans",
    "Execution",
    "Events",
  ];
  srcs.forEach((t, i) =>
    node(s, 0.55 + (i % 2) * 1.62, 1.65 + Math.floor(i / 2) * 0.55, 1.5, 0.42, t, {
      fs: 11.5,
      color: C.muted,
    })
  );
  s.addShape(p.shapes.LINE, {
    x: 3.85,
    y: 2.9,
    w: 0.55,
    h: 0,
    line: { color: C.muted, width: 1.25, endArrowType: "triangle" },
  });
  node(s, 4.4, 2.45, 2.3, 0.95, "SPINE\nFABRIC", {
    line: C.primary,
    lw: 1.75,
    fs: 15,
    bold: true,
    fill: C.surface2,
  });
  harrow(s, 6.7, 2.92, 0.4);
  node(s, 7.1, 2.45, 2.3, 0.95, "BUSINESS\nCONTEXT", {
    line: C.primary,
    lw: 1.25,
    fs: 14,
    bold: true,
  });
  rrect(s, {
    x: 9.75,
    y: 1.65,
    w: 3.05,
    h: 3.15,
    rectRadius: 0.11,
    fill: { color: C.bg },
    line: { color: C.danger, width: 0.75, dashType: "dash" },
  });
  mx(s, "Spine Fabric is not", {
    x: 9.98,
    y: 1.82,
    w: 2.6,
    h: 0.26,
    fontSize: 12,
    color: C.danger,
  });
  mx(
    s,
    "the MCP server\nthe MCP Pool\nthe orchestrator\nthe AI model\nthe capability router\nmerely a database",
    { x: 9.98, y: 2.16, w: 2.7, h: 2.5, fontSize: 12.5, color: C.muted, paraSpaceAfter: 5 }
  );
  tx(
    s,
    "The mechanism through which fragmented systems become connected organizational context and continuity.",
    { x: 0.55, y: 4.95, w: 8.9, h: 0.55, fontSize: 13.5, color: C.text, lineSpacingMultiple: 1.12 }
  );
  // storage planes
  tx(
    s,
    "Only the governed writer path commits canonical truth. Spine Cache is disposable \u2014 cache never becomes truth.",
    { x: 0.55, y: 5.55, w: 12.2, h: 0.3, fontSize: 12.5, bold: true, color: C.accent }
  );
  mx(
    s,
    "the logical Spine contract freezes product semantics \u2014 physical storage is an implementation ADR:",
    { x: 0.55, y: 5.92, w: 12.2, h: 0.24, fontSize: 12, color: C.faint }
  );
  rrect(s, {
    x: 0.55,
    y: 6.2,
    w: 6.0,
    h: 0.78,
    rectRadius: 0.08,
    line: { color: C.primary, lw: 1.25 },
  });
  tx(
    s,
    [
      {
        text: "CANONICAL PLANE \u00B7 Neon",
        options: {
          fontFace: F.mono,
          fontSize: 12.5,
          bold: true,
          color: C.primary,
          breakLine: true,
        },
      },
      {
        text: "promoted context \u00B7 entities \u00B7 relationships \u00B7 decisions \u00B7 governance \u00B7 evidence \u00B7 outcomes",
        options: { fontSize: 12, color: C.muted },
      },
    ],
    { x: 0.8, y: 6.28, w: 5.6, h: 0.65, lineSpacingMultiple: 1.1 }
  );
  rrect(s, { x: 6.8, y: 6.2, w: 6.0, h: 0.78, rectRadius: 0.08 });
  tx(
    s,
    [
      {
        text: "OPERATIONAL PLANE",
        options: { fontFace: F.mono, fontSize: 12.5, bold: true, color: C.s1, breakLine: true },
      },
      {
        text: "runtime state \u00B7 cache & queues \u00B7 execution state \u00B7 reconciliation",
        options: { fontSize: 12, color: C.muted },
      },
    ],
    { x: 7.05, y: 6.28, w: 5.6, h: 0.65, lineSpacingMultiple: 1.1 }
  );
  s.addNotes(
    "Spine fabric converges every source kind into business context. Storage preserves authority boundaries: logical spine over canonical plane (Neon) and operational plane; only the governed writer commits truth."
  );
}

// =========================================================
// S10 — THREE MEMORY DOMAINS
// =========================================================
{
  const s = base(10, "> CONTINUITY \u00B7 THREE DOMAINS", C.primary);
  title(s, "Shared business reality; separate participant continuity", 26);
  node(s, 3.67, 1.55, 6.0, 0.5, "BUSINESS CONTEXT", {
    line: C.primary,
    lw: 1.5,
    fs: 14,
    bold: true,
    fill: C.surface2,
  });
  s.addShape(p.shapes.LINE, {
    x: 2.55,
    y: 2.05,
    w: 4.11,
    h: 0.4,
    flipV: true,
    line: { color: C.muted, width: 1.25 },
  });
  s.addShape(p.shapes.LINE, {
    x: 6.67,
    y: 2.05,
    w: 0,
    h: 0.4,
    line: { color: C.muted, width: 1.25 },
  });
  s.addShape(p.shapes.LINE, {
    x: 6.67,
    y: 2.05,
    w: 4.1,
    h: 0.4,
    line: { color: C.muted, width: 1.25 },
  });
  const doms = [
    ["BUSINESS\nMEMORY", "what has become organizational knowledge and reality", 0.9, C.accent],
    [
      "PERSONAL\nCONTEXTUAL MEMORY",
      "what matters to the individual while operating on the business",
      5.02,
      C.s1,
    ],
    ["AI\nCONTINUITY MEMORY", "what the AI needs to continue work effectively", 9.13, C.primary],
  ];
  doms.forEach((d) => {
    rrect(s, {
      x: d[2],
      y: 2.45,
      w: 3.3,
      h: 1.05,
      rectRadius: 0.08,
      line: { color: d[3], width: 1 },
    });
    tx(s, d[0], {
      x: d[2] + 0.18,
      y: 2.58,
      w: 2.95,
      h: 0.55,
      fontFace: F.mono,
      fontSize: 13,
      bold: true,
      color: d[3],
      lineSpacingMultiple: 1.0,
    });
    tx(s, d[1], { x: d[2] + 0.18, y: 3.12, w: 2.95, h: 0.34, fontSize: 11.5, color: C.muted });
  });
  node(s, 5.02, 3.75, 3.3, 0.45, "HUMAN WORKBENCH", { fs: 12, color: C.muted });
  node(s, 9.13, 3.75, 3.3, 0.45, "AI WORKBENCH (Twin)", { fs: 12, color: C.muted });
  s.addShape(p.shapes.LINE, {
    x: 2.55,
    y: 3.5,
    w: 4.11,
    h: 0.95,
    line: { color: C.muted, width: 1.25 },
  });
  s.addShape(p.shapes.LINE, {
    x: 6.67,
    y: 4.2,
    w: 0,
    h: 0.25,
    line: { color: C.muted, width: 1.25 },
  });
  s.addShape(p.shapes.LINE, {
    x: 6.67,
    y: 4.2,
    w: 4.1,
    h: 0.25,
    flipV: true,
    line: { color: C.muted, width: 1.25 },
  });
  node(s, 4.92, 4.55, 3.5, 0.45, "WORK", { fill: C.surface2, fs: 13, bold: true });
  varr(s, W / 2, 5.0, 0.24);
  node(s, 4.92, 5.24, 3.5, 0.45, "OUTCOME", { fs: 13 });
  varr(s, W / 2, 5.69, 0.24);
  node(s, 4.92, 5.93, 3.5, 0.45, "GOVERNED PROMOTION", {
    line: C.accent,
    lw: 1.25,
    color: C.accent,
    fs: 12.5,
    bold: true,
  });
  varr(s, W / 2, 6.38, 0.24);
  node(s, 4.92, 6.62, 3.5, 0.42, "BUSINESS MEMORY \u2014 the loop closes", {
    fs: 12,
    color: C.muted,
  });
  tx(s, "The AI cannot silently turn its private working memory into organizational truth.", {
    x: 0.55,
    y: 6.62,
    w: 4.2,
    h: 0.55,
    fontSize: 12.5,
    italic: true,
    color: C.muted,
    lineSpacingMultiple: 1.1,
  });
  s.addNotes(
    "Three continuity domains under one business context. Personal and AI continuity operate ON business context; only governed promotion after work and outcome turns anything into business memory."
  );
}

// =========================================================
// S11 — AI ACTIVE CONTEXT
// =========================================================
{
  const s = base(11, "> COGNITION \u00B7 AI ACTIVE CONTEXT", C.primary);
  title(s, "The Twin\u2019s context is composed, not retrieved", 28);
  const ins = [
    ["BUSINESS CONTEXT", "authoritative organizational reality", 0.9],
    ["AI CONTINUITY", "persistent AI state", 5.02],
    ["CURRENT SESSION", "immediate interaction", 9.13],
  ];
  ins.forEach((d) => {
    rrect(s, {
      x: d[2],
      y: 1.75,
      w: 3.3,
      h: 1.15,
      rectRadius: 0.08,
      line: { color: C.primary, width: 1 },
    });
    tx(s, d[0], {
      x: d[2] + 0.2,
      y: 1.95,
      w: 2.9,
      h: 0.3,
      fontFace: F.mono,
      fontSize: 13,
      bold: true,
      color: C.primary,
    });
    tx(s, d[1], {
      x: d[2] + 0.2,
      y: 2.3,
      w: 2.9,
      h: 0.5,
      fontSize: 12.5,
      color: C.muted,
      lineSpacingMultiple: 1.1,
    });
    varr(s, d[2] + 1.65, 2.9, 0.4);
  });
  node(s, 4.42, 3.35, 4.5, 0.6, "TWIN CONTEXT", {
    fill: C.surface2,
    line: C.primary,
    lw: 1.5,
    fs: 15,
    bold: true,
  });
  rrect(s, { x: 2.4, y: 4.45, w: 8.55, h: 1.0, rectRadius: 0.11 });
  tx(
    s,
    "Where permitted, relevant personal and contextual information can participate \u2014 without becoming business truth.",
    { x: 2.7, y: 4.62, w: 8.0, h: 0.68, fontSize: 13.5, color: C.text, lineSpacingMultiple: 1.15 }
  );
  tx(s, "This is what makes the Twin contextual rather than generic.", {
    x: 0.55,
    y: 5.85,
    w: 12.2,
    h: 0.35,
    fontSize: 15,
    bold: true,
    color: C.accent,
    align: "center",
  });
  tx(s, "Grounding is the requirement; storage is an implementation of it.", {
    x: 0.55,
    y: 6.3,
    w: 12.2,
    h: 0.3,
    fontSize: 12.5,
    italic: true,
    color: C.muted,
    align: "center",
  });
  tx(
    s,
    "The model is a replaceable reasoning provider \u2014 AI continuity survives model changes.",
    {
      x: 0.55,
      y: 6.68,
      w: 12.2,
      h: 0.28,
      fontSize: 12.5,
      italic: true,
      color: C.muted,
      align: "center",
    }
  );
  s.addNotes(
    "AI active context = authoritative business context + persistent AI continuity + current session. Personal context may participate where permitted, never becoming business truth."
  );
}

// =========================================================
// S12 — PROJECTION
// =========================================================
{
  const s = base(12, "> EXPERIENCE \u00B7 PROJECTION", C.primary);
  title(s, "One reality. Many projections.", 28);
  node(s, 4.42, 1.6, 4.5, 0.5, "BUSINESS CONTEXT", {
    line: C.primary,
    lw: 1.5,
    fs: 13.5,
    bold: true,
    fill: C.surface2,
  });
  varr(s, W / 2, 2.1, 0.28);
  node(s, 4.92, 2.38, 3.5, 0.5, "PROJECTION ENGINE", { fs: 13.5, bold: true });
  s.addShape(p.shapes.LINE, {
    x: 3.4,
    y: 2.88,
    w: 3.26,
    h: 0.42,
    flipV: true,
    line: { color: C.muted, width: 1.25 },
  });
  s.addShape(p.shapes.LINE, {
    x: 6.67,
    y: 2.88,
    w: 3.26,
    h: 0.42,
    line: { color: C.muted, width: 1.25 },
  });
  node(s, 1.4, 3.3, 4.0, 0.55, "HUMAN PROJECTION", { fs: 12.5, color: C.s1, line: C.s1, lw: 1 });
  node(s, 7.93, 3.3, 4.0, 0.55, "AI PROJECTION", { fs: 12.5, color: C.s1, line: C.s1, lw: 1 });
  varr(s, 3.4, 3.85, 0.26);
  varr(s, 9.93, 3.85, 0.26);
  node(s, 1.4, 4.11, 4.0, 0.55, "HUMAN WORKBENCH", {
    fill: C.surface2,
    line: C.primary,
    lw: 1.25,
    fs: 13.5,
    bold: true,
  });
  node(s, 7.93, 4.11, 4.0, 0.55, "AI WORKBENCH (Twin)", {
    fill: C.surface2,
    line: C.primary,
    lw: 1.25,
    fs: 13.5,
    bold: true,
  });
  mx(s, "projection depends on", {
    x: 0.55,
    y: 4.95,
    w: 12.2,
    h: 0.26,
    fontSize: 12,
    color: C.faint,
    align: "center",
  });
  [
    "role",
    "department",
    "industry",
    "responsibility",
    "authority",
    "policy",
    "active work",
    "current context",
    "data availability",
  ].forEach((t, i) => node(s, 0.55 + i * 1.38, 5.25, 1.28, 0.44, t, { fs: 11, color: C.muted }));
  tx(
    s,
    [
      { text: "Many projections ", options: { color: C.text, bold: true, breakLine: false } },
      { text: "\u2260 ", options: { color: C.danger, bold: true, breakLine: false } },
      { text: "many truths. ", options: { color: C.text, bold: true, breakLine: false } },
      {
        text: "The projection changes. The business reality does not.",
        options: { color: C.accent, bold: true },
      },
    ],
    { x: 0.55, y: 6.05, w: 12.2, h: 0.4, fontSize: 15.5, align: "center" }
  );
  s.addNotes(
    "Human and AI workbenches are participant experiences over the same business reality. Nine projection dependencies; the underlying reality stays one."
  );
}

// =========================================================
// S13 — HUMAN OODA
// =========================================================
{
  const s = base(13, "> INTERACTION \u00B7 HUMAN OODA", C.accent);
  title(s, "Four canonical actions \u2014 ambient, not a toolbar", 28);
  const ooda = [
    ["OBSERVE", "Store in Spine", "capture context and evidence"],
    ["ORIENT", "Ask Your Twin", "understand the current context"],
    ["DECIDE", "Assign Your Twin", "delegate work and intent"],
    ["ACT", "Approve Twin\u2019s Action", "authorize consequential execution"],
  ];
  ooda.forEach((r, i) => {
    const y = 1.7 + i * 0.98;
    node(s, 0.55, y, 1.7, 0.75, r[0], {
      fill: C.surface2,
      line: i === 3 ? C.accent : C.primary,
      lw: 1,
      fs: 13,
      bold: true,
      color: i === 3 ? C.accent : C.primary,
    });
    harrow(s, 2.25, y + 0.37, 0.35);
    tx(s, r[1], { x: 2.75, y: y + 0.05, w: 5.6, h: 0.32, fontSize: 16, bold: true });
    tx(s, r[2], { x: 2.75, y: y + 0.4, w: 9.9, h: 0.3, fontSize: 12.5, color: C.muted });
    if (i < 3) hline(s, 0.55, y + 0.88, 12.23);
  });
  tx(
    s,
    [
      {
        text: "Twin does not own ACT. ",
        options: { bold: true, color: C.accent, breakLine: false },
      },
      {
        text: "The Twin can prepare ACT \u2014 the human owns consequential authority.",
        options: { color: C.text },
      },
    ],
    { x: 0.55, y: 5.85, w: 12.2, h: 0.4, fontSize: 15, align: "center" }
  );
  tx(
    s,
    "Not top buttons: the four actions appear against a specific owner \u2014 a record, section, selection or signal \u2014 where they legitimately apply.",
    {
      x: 0.55,
      y: 6.35,
      w: 12.2,
      h: 0.35,
      fontSize: 12.5,
      italic: true,
      color: C.muted,
      align: "center",
    }
  );
  s.addNotes(
    "OODA as the human interaction model. ACT is approval, owned by the human; the actions are ambient affordances tied to owners, never a global toolbar."
  );
}

// =========================================================
// S14 — INTENT → WORK
// =========================================================
{
  const s = base(14, "> WORK \u00B7 INTENT \u2192 DECOMPOSITION", C.primary);
  title(s, "\u201CGet this renewal ready.\u201D \u2014 not \u201CCall Salesforce.\u201D", 26);
  tx(
    s,
    [
      { text: "The user states intent. ", options: { color: C.muted, breakLine: false } },
      {
        text: "The Twin understands context, objective and constraints \u2014 then work is composed.",
        options: { color: C.text },
      },
    ],
    { x: 0.55, y: 1.42, w: 12.2, h: 0.35, fontSize: 14 }
  );
  node(s, 0.55, 1.95, 2.4, 0.55, "HUMAN INTENT", {
    fill: C.surface2,
    line: C.primary,
    lw: 1.25,
    fs: 12.5,
    bold: true,
  });
  harrow(s, 2.95, 2.22, 0.4);
  node(s, 3.35, 1.95, 2.2, 0.55, "TWIN", {
    fill: C.surface2,
    line: C.primary,
    lw: 1.25,
    fs: 13,
    bold: true,
  });
  ["understand context", "understand objective", "understand constraints"].forEach((t, i) =>
    node(s, 5.95 + i * 2.2, 1.95, 2.05, 0.55, t, { fs: 11.5, color: C.muted })
  );
  harrow(s, 5.55, 2.22, 0.4);
  harrow(s, 8.0, 2.22, 0.4);
  harrow(s, 10.2, 2.22, 0.4);
  mx(s, "WORK decomposes into", {
    x: 0.55,
    y: 2.85,
    w: 12.2,
    h: 0.26,
    fontSize: 12,
    color: C.faint,
    align: "center",
  });
  const dec = [
    "Human activity",
    "Twin activity",
    "Agent activity",
    "Tool activity",
    "Approval",
    "Evidence",
    "Outcome",
  ];
  dec.forEach((t, i) => node(s, 0.55 + i * 1.795, 3.15, 1.66, 0.5, t, { fs: 12, font: F.body }));
  mx(s, "the lifecycle is more fundamental than departments", {
    x: 0.55,
    y: 3.95,
    w: 12.2,
    h: 0.26,
    fontSize: 12,
    color: C.accent,
    align: "center",
  });
  const life1 = [
    "Company lifecycle",
    "Operating lifecycle",
    "Event",
    "State transition",
    "SOP",
    "Activities",
    "Records / evidence",
  ];
  const life2 = [
    "AI heavy lifting",
    "Human decision",
    "Capability execution",
    "Verification",
    "Memory",
    "Next event",
  ];
  life1.forEach((t, i) => {
    const x = 0.55 + i * 1.75;
    node(s, x, 4.3, 1.62, 0.5, t, { fs: 11.5, color: C.text, fill: C.surface2 });
    if (i < 6) harrow(s, x + 1.62, 4.55, 0.13, { width: 1 });
  });
  life2.forEach((t, i) => {
    const x = 1.43 + i * 1.75;
    node(s, x, 4.98, 1.62, 0.5, t, { fs: 11.5, color: C.text, fill: C.surface2 });
    if (i < 5) harrow(s, x + 1.62, 5.23, 0.13, { width: 1 });
  });
  tx(s, "not:  department \u2192 table \u2192 page", {
    x: 0.55,
    y: 5.75,
    w: 12.2,
    h: 0.3,
    fontFace: F.mono,
    fontSize: 12.5,
    color: C.faint,
    align: "center",
  });
  tx(
    s,
    "No participating worker begins meaningful work without a Spine-derived authorized context and Work identity.",
    {
      x: 0.55,
      y: 6.22,
      w: 12.2,
      h: 0.32,
      fontSize: 13.5,
      bold: true,
      color: C.text,
      align: "center",
    }
  );
  tx(
    s,
    "Intent \u2192 Twin \u2192 Work: coordination by business objective, never by tool. Spine Agents coordinate through shared Work state and evidence.",
    { x: 0.55, y: 6.6, w: 12.2, h: 0.3, fontSize: 12, color: C.muted, align: "center" }
  );
  s.addNotes(
    "Intent-level interaction: the Twin composes work, work decomposes across human/twin/agent/tool activity with approval, evidence and outcome. The lifecycle chain replaces department-first thinking."
  );
}

// =========================================================
// S15 — CAPABILITY FABRIC
// =========================================================
{
  const s = base(15, "> EXECUTION ROUTING \u00B7 CAPABILITY FABRIC", C.primary);
  title(s, "The Twin asks one capability system \u2014 never three", 26);
  vchain(s, ["TWIN", "CAPABILITY CATALOG", "CAPABILITY FABRIC"], 0.55, 1.7, 2.9, 0.55, 0.95, {
    fs: 13,
    bold: true,
    fill: C.surface2,
  });
  [4.95, 7.15, 9.35].forEach((cx) => varr(s, cx, 2.45, 0.4));
  s.addShape(p.shapes.LINE, {
    x: 3.45,
    y: 3.1,
    w: 0.95,
    h: 0.77,
    flipV: true,
    line: { color: C.muted, width: 1.25, endArrowType: "triangle" },
  });
  node(s, 3.95, 1.85, 2.0, 0.6, "LOCAL", {
    line: C.s1,
    lw: 1.25,
    fs: 13.5,
    bold: true,
    color: C.s1,
  });
  node(s, 6.15, 1.85, 2.0, 0.6, "MCP POOL", {
    line: C.s1,
    lw: 1.25,
    fs: 13.5,
    bold: true,
    color: C.s1,
  });
  node(s, 8.35, 1.85, 2.0, 0.6, "SPINE / NATIVE", {
    line: C.s1,
    lw: 1.25,
    fs: 13.5,
    bold: true,
    color: C.s1,
  });
  node(s, 4.4, 2.85, 6.5, 0.5, "EXECUTION", { fill: C.surface2, fs: 13, bold: true });
  mx(s, "the catalog entry that solves discovery duplication", {
    x: 0.55,
    y: 4.2,
    w: 12.2,
    h: 0.26,
    fontSize: 12,
    color: C.faint,
  });
  rrect(s, {
    x: 0.55,
    y: 4.5,
    w: 6.3,
    h: 2.0,
    rectRadius: 0.11,
    fill: C.bg,
    line: { color: C.line, width: 1 },
  });
  mx(
    s,
    [
      { text: "capability :", options: { color: C.faint, breakLine: false } },
      { text: " renewal.proposal.create", options: { color: C.text, breakLine: true } },
      { text: "path       :", options: { color: C.faint, breakLine: false } },
      { text: " local | mcp | spine", options: { color: C.text, breakLine: true } },
      { text: "authority  :", options: { color: C.faint, breakLine: false } },
      { text: " sales_manager", options: { color: C.text, breakLine: true } },
      { text: "risk       :", options: { color: C.faint, breakLine: false } },
      { text: " medium", options: { color: C.text, breakLine: true } },
      { text: "approval   :", options: { color: C.faint, breakLine: false } },
      { text: " required", options: { color: C.accent, bold: true, breakLine: true } },
      { text: "verification:", options: { color: C.faint, breakLine: false } },
      { text: " CRM + outcome event", options: { color: C.text } },
    ],
    { x: 0.85, y: 4.72, w: 5.8, h: 1.65, fontSize: 13, paraSpaceAfter: 5 }
  );
  rrect(s, {
    x: 7.15,
    y: 4.5,
    w: 5.65,
    h: 2.0,
    rectRadius: 0.11,
    line: { color: C.primary, width: 1.25 },
  });
  tx(s, "The Twin does not choose Local, MCP or Spine.", {
    x: 7.45,
    y: 4.7,
    w: 5.05,
    h: 0.35,
    fontSize: 15,
    bold: true,
    color: C.text,
  });
  tx(
    s,
    "That routing belongs to the Capability Fabric. The catalog carries path, authority, risk, approval and verification with the capability \u2014 so intent resolves once, correctly.",
    { x: 7.45, y: 5.1, w: 5.05, h: 1.2, fontSize: 12.5, color: C.muted, lineSpacingMultiple: 1.15 }
  );
  s.addNotes(
    "Capability fabric abstracts intent from mechanism: one catalog, three execution paths, routing owned by the fabric. The record shows how authority, risk, approval and verification travel with the capability."
  );
}

// =========================================================
// S16 — LOCAL · MCP POOL · IW SPINE NETWORK MCP
// =========================================================
{
  const s = base(16, "> TERMINOLOGY \u00B7 THREE MCP-ADJACENT THINGS", C.s1);
  title(s, "Local, MCP Pool, IW Spine Network, and Continuity Bridge", 24);
  const cards = [
    [
      "LOCAL",
      "local files \u00B7 apps \u00B7 scripts\ndesktop context \u00B7 local MCP \u00B7 runtime",
      "private \u00B7 fast \u00B7 sandboxed \u00B7 session-local",
      "an execution path \u2014 not a truth system",
      0.55,
      C.s1,
    ],
    [
      "MCP POOL",
      "inward tenant registry of approved external MCP servers & tools",
      "schemas \u00B7 trust profile \u00B7 auth refs \u00B7 health \u00B7 delegated scopes",
      "capability infrastructure \u2014 enterprise control",
      3.645,
      C.primary,
    ],
    [
      "IW SPINE NETWORK MCP",
      "hosted outward MCP boundary for approved external AI surfaces",
      "spine queries \u00B7 projections \u00B7 knowledge \u00B7 capability discovery \u00B7 proposals \u00B7 governed execution",
      "MCP tools never receive direct storage credentials",
      6.74,
      C.accent,
    ],
    [
      "CONTINUITY BRIDGE",
      "distribution / access product for external AI hosts",
      "ChatGPT \u00B7 Claude \u00B7 Perplexity \u00B7 MCP clients \u00B7 SDK/ADK \u00B7 APIs \u2014 one governance contract",
      "many surfaces, one continuity substrate",
      9.835,
      C.primary,
    ],
  ];
  cards.forEach((cd) => {
    rrect(s, {
      x: cd[4],
      y: 1.65,
      w: 2.95,
      h: 2.85,
      rectRadius: 0.11,
      line: { color: cd[5], width: 1.25 },
    });
    tx(s, cd[0], {
      x: cd[4] + 0.2,
      y: 1.82,
      w: 2.55,
      h: 0.3,
      fontFace: F.mono,
      fontSize: 12.5,
      bold: true,
      color: cd[5],
    });
    tx(s, cd[1], {
      x: cd[4] + 0.2,
      y: 2.18,
      w: 2.55,
      h: 0.85,
      fontSize: 11.5,
      color: C.text,
      lineSpacingMultiple: 1.1,
    });
    tx(s, cd[2], {
      x: cd[4] + 0.2,
      y: 3.1,
      w: 2.55,
      h: 0.85,
      fontSize: 11.5,
      color: C.muted,
      lineSpacingMultiple: 1.08,
    });
    tx(s, cd[3], {
      x: cd[4] + 0.2,
      y: 4.02,
      w: 2.55,
      h: 0.45,
      fontSize: 11.5,
      italic: true,
      color: cd[5],
      lineSpacingMultiple: 1.05,
    });
  });
  mx(s, "the two paths must remain distinct", {
    x: 0.55,
    y: 4.55,
    w: 12.2,
    h: 0.26,
    fontSize: 12,
    color: C.faint,
    align: "center",
  });
  rrect(s, { x: 0.55, y: 4.9, w: 6.0, h: 1.15, rectRadius: 0.08 });
  mx(s, "WORKBENCH READ", {
    x: 0.8,
    y: 5.02,
    w: 5.5,
    h: 0.24,
    fontSize: 11.5,
    bold: true,
    color: C.s1,
  });
  mx(s, "Projection API \u2192 Business Context \u2192 Spine", {
    x: 0.8,
    y: 5.3,
    w: 5.5,
    h: 0.28,
    fontSize: 13,
    color: C.text,
  });
  mx(s, "the Workbench data plane", {
    x: 0.8,
    y: 5.62,
    w: 5.5,
    h: 0.24,
    fontSize: 11.5,
    color: C.faint,
  });
  rrect(s, { x: 6.78, y: 4.9, w: 6.0, h: 1.15, rectRadius: 0.08 });
  mx(s, "AGENT EXECUTION", {
    x: 7.03,
    y: 5.02,
    w: 5.5,
    h: 0.24,
    fontSize: 11.5,
    bold: true,
    color: C.accent,
  });
  mx(s, "Capability Fabric \u2192 MCP Pool \u2192 MCP Server \u2192 Provider", {
    x: 7.03,
    y: 5.3,
    w: 5.5,
    h: 0.28,
    fontSize: 13,
    color: C.text,
  });
  mx(s, "the execution path", {
    x: 7.03,
    y: 5.62,
    w: 5.5,
    h: 0.24,
    fontSize: 11.5,
    color: C.faint,
  });
  tx(
    s,
    [
      { text: "MCP", options: { bold: true, color: C.text, breakLine: false } },
      { text: " = protocol \u00B7 ", options: { color: C.muted, breakLine: false } },
      { text: "Spine", options: { bold: true, color: C.text, breakLine: false } },
      {
        text: " = organizational continuity \u00B7 ",
        options: { color: C.muted, breakLine: false },
      },
      { text: "MCP Pool", options: { bold: true, color: C.text, breakLine: false } },
      { text: " = capability infrastructure", options: { color: C.muted } },
    ],
    { x: 0.55, y: 6.35, w: 12.2, h: 0.35, fontSize: 14, align: "center" }
  );
  s.addNotes(
    "Terminology freeze: local path, MCP pool (managed capability space), IW Spine Network MCP (external boundary). Workbench reads go through the Projection API; agent execution goes through the Capability Fabric and MCP Pool. Pool routing must be proven, not inferred."
  );
}

// =========================================================
// S17 — GOVERNANCE → APPROVAL → HERMES → EXECUTION
// =========================================================
{
  const s = base(17, "> AUTHORITY \u00B7 GOVERNANCE \u2192 EXECUTION", C.accent);
  title(s, "Decide, approve, coordinate, perform", 28);
  const stages = [
    [
      "GOVERNANCE",
      "identity \u00B7 tenant \u00B7 role \u00B7 authority \u00B7 policy \u00B7 scope \u00B7 risk \u00B7 target \u00B7 approval requirement",
      "ALLOW \u00B7 DENY \u00B7 REQUIRE APPROVAL \u00B7 DELEGATE (BOUNDED)",
      "a cross-cutting authority boundary \u2014 it decides, never discovers, never executes",
      C.accent,
    ],
    [
      "HUMAN APPROVAL",
      "Twin prepares \u2192 capability resolved \u2192 approval required \u2192 Workbench",
      "APPROVE TWIN\u2019S ACTION",
      "approval recorded \u2014 an auditable authority boundary",
      C.accent,
    ],
    [
      "HERMES",
      "dispatch \u00B7 dependencies \u00B7 wait \u00B7 retry \u00B7 timeout",
      "GOVERNED PLAN \u2192 EXECUTION",
      "execution coordination \u2014 not truth, not reasoning",
      C.primary,
    ],
    [
      "EXECUTION",
      "API \u00B7 MCP \u00B7 agent \u00B7 browser \u00B7 workflow \u00B7 local runtime \u00B7 human task",
      "PROVIDER PERFORMS",
      "provider replaceable \u00B7 capability contract durable \u00B7 context provider-independent",
      C.primary,
    ],
  ];
  stages.forEach((st, i) => {
    const x = 0.55 + i * 3.13;
    rrect(s, {
      x,
      y: 1.65,
      w: 2.98,
      h: 3.55,
      rectRadius: 0.11,
      line: { color: st[4], width: 1.25 },
    });
    tx(s, st[0], {
      x: x + 0.2,
      y: 1.85,
      w: 2.6,
      h: 0.3,
      fontFace: F.mono,
      fontSize: 13.5,
      bold: true,
      color: st[4],
    });
    tx(s, st[1], {
      x: x + 0.2,
      y: 2.25,
      w: 2.6,
      h: 1.35,
      fontSize: 12,
      color: C.text,
      lineSpacingMultiple: 1.15,
    });
    mx(s, "\u2192 " + st[2], {
      x: x + 0.2,
      y: 3.72,
      w: 2.6,
      h: 0.55,
      fontSize: 12,
      bold: true,
      color: C.text,
      lineSpacingMultiple: 1.05,
    });
    tx(s, st[3], {
      x: x + 0.2,
      y: 4.45,
      w: 2.6,
      h: 0.62,
      fontSize: 11.5,
      italic: true,
      color: C.muted,
      lineSpacingMultiple: 1.08,
    });
    if (i < 3) harrow(s, x + 2.98, 3.4, 0.15);
  });
  rrect(s, {
    x: 0.55,
    y: 5.5,
    w: 12.23,
    h: 1.0,
    rectRadius: 0.11,
    fill: { color: C.bg },
    line: { color: C.line, width: 0.75, dashType: "dash" },
  });
  tx(
    s,
    "The Twin can prepare ACT. It does not independently own ACT. Hermes reads its authority from Governance \u2014 never from itself.",
    {
      x: 0.85,
      y: 5.72,
      w: 11.6,
      h: 0.6,
      fontSize: 14,
      bold: true,
      color: C.text,
      lineSpacingMultiple: 1.15,
    }
  );
  s.addNotes(
    "Four stages from decision to performance. Governance decides without discovering or executing; approval is recorded; Hermes coordinates authorized work; providers are replaceable behind durable capability contracts."
  );
}

// =========================================================
// S18 — CLOSURE: OUTCOME → VERIFICATION → RECONCILIATION
// =========================================================
{
  const s = base(18, "> CLOSURE \u00B7 OUTCOME \u2192 RECONCILIATION", C.danger);
  title(s, "HTTP 200 \u2260 business outcome verified", 28);
  node(s, 0.55, 1.7, 2.4, 0.55, "EXECUTION", { fill: C.surface2, fs: 13, bold: true });
  harrow(s, 2.95, 1.97, 0.4);
  rrect(s, {
    x: 3.35,
    y: 1.55,
    w: 3.3,
    h: 0.95,
    rectRadius: 0.08,
    line: { color: C.accent, width: 1.25 },
  });
  tx(s, "OUTCOME EVENT", {
    x: 3.35,
    y: 1.66,
    w: 3.3,
    h: 0.28,
    fontFace: F.mono,
    fontSize: 12.5,
    bold: true,
    color: C.accent,
    align: "center",
  });
  mx(s, "success \u00B7 failure \u00B7 partial \u00B7 pending \u00B7 unknown", {
    x: 3.35,
    y: 1.98,
    w: 3.3,
    h: 0.45,
    fontSize: 12,
    color: C.text,
    align: "center",
  });
  harrow(s, 6.65, 1.97, 0.4);
  node(s, 7.05, 1.7, 2.2, 0.55, "SYNC", { fs: 13, bold: true });
  harrow(s, 9.25, 1.97, 0.4);
  rrect(s, {
    x: 9.65,
    y: 1.55,
    w: 3.15,
    h: 0.95,
    rectRadius: 0.08,
    line: { color: C.primary, width: 1.25 },
  });
  tx(s, "VERIFICATION", {
    x: 9.65,
    y: 1.66,
    w: 3.15,
    h: 0.28,
    fontFace: F.mono,
    fontSize: 12.5,
    bold: true,
    color: C.primary,
    align: "center",
  });
  tx(s, "did the intended state occur?", {
    x: 9.65,
    y: 1.98,
    w: 3.15,
    h: 0.26,
    fontSize: 12,
    color: C.text,
    align: "center",
  });
  varr(s, 11.22, 2.5, 0.3);
  node(s, 9.65, 2.8, 3.15, 0.55, "RECONCILIATION", { fs: 13, bold: true });
  s.addShape(p.shapes.LINE, {
    x: 9.65,
    y: 3.07,
    w: -6.3,
    h: 0,
    line: { color: C.muted, width: 1.25, endArrowType: "triangle" },
  });
  node(s, 0.55, 2.8, 3.3, 0.55, "GOVERNED WRITER", {
    line: C.accent,
    lw: 1.25,
    color: C.accent,
    fs: 12.5,
    bold: true,
  });
  harrow(s, 3.85, 3.07, 0.5);
  node(s, 4.35, 2.8, 3.0, 0.55, "SPINE", {
    line: C.primary,
    lw: 1.75,
    color: C.primary,
    fs: 13.5,
    bold: true,
    fill: C.surface2,
  });
  mx(s, "verification asks", { x: 0.55, y: 3.75, w: 6.0, h: 0.26, fontSize: 12, color: C.faint });
  [
    "Did the intended state occur?",
    "Does provider state match?",
    "Is evidence available?",
    "Is further reconciliation required?",
  ].forEach((t, i) => {
    s.addShape(p.shapes.RECTANGLE, {
      x: 0.55,
      y: 4.1 + i * 0.44 + 0.07,
      w: 0.1,
      h: 0.1,
      fill: { color: C.primary },
      line: { type: "none" },
    });
    tx(s, t, { x: 0.8, y: 4.1 + i * 0.44, w: 6.0, h: 0.3, fontSize: 12.5, color: C.text });
  });
  rrect(s, { x: 7.15, y: 3.75, w: 5.65, h: 2.2, rectRadius: 0.11 });
  mx(s, "reconciliation can trigger", {
    x: 7.4,
    y: 3.92,
    w: 5.2,
    h: 0.26,
    fontSize: 12,
    color: C.faint,
  });
  [
    "projection invalidation",
    "cache refresh",
    "memory promotion",
    "new notifications",
    "new work",
    "new Twin context",
    "new lifecycle state",
  ].forEach((t, i) => {
    const col = i < 4 ? 0 : 1,
      row = i % 4;
    mx(s, "\u2022 " + t, {
      x: 7.4 + col * 2.75,
      y: 4.22 + row * 0.4,
      w: 2.6,
      h: 0.28,
      fontSize: 12,
      color: C.text,
    });
  });
  tx(
    s,
    "The execution path never simply says \u201Cdone\u201D \u2014 it produces an observable outcome.",
    { x: 0.55, y: 6.35, w: 12.2, h: 0.35, fontSize: 14, color: C.text, align: "center" }
  );
  s.addNotes(
    "Closure plane: outcome event with five states, sync, verification against intended state, then reconciliation through the governed writer into the Spine - which can trigger projection invalidation, memory promotion and new work."
  );
}

// =========================================================
// S19 — ACTION LEDGER
// =========================================================
{
  const s = base(19, "> SHARED BUSINESS CONTEXT \u00B7 ACTION LEDGER", C.accent);
  title(s, "The Action Ledger sits across the whole lifecycle", 26);
  const steps = [
    "Proposal",
    "Governance",
    "Approval",
    "Execution",
    "Outcome Event",
    "Verification",
    "Reconciliation",
    "Ledger",
  ];
  steps.forEach((t, i) => {
    const x = 0.55 + i * 1.565;
    node(s, x, 1.7, 1.42, 0.55, t, {
      fs: 11.5,
      fill: i === 7 ? C.surface2 : C.surface,
      line: i === 7 ? C.accent : C.line,
      lw: i === 7 ? 1.25 : 0.75,
      color: i === 7 ? C.accent : C.text,
      bold: i === 7,
    });
    if (i < 7) harrow(s, x + 1.42, 1.97, 0.145);
  });
  const rules = [
    [
      "Safest-first",
      "Policy blocked > prior approval",
      "the safer state always wins the ledger\u2019s verdict",
      0.55,
    ],
    [
      "Nothing silently completes",
      "Execution success + reconciliation pending = NOT COMPLETED",
      "completion is a verified, reconciled state \u2014 never a provider response",
      4.83,
    ],
    [
      "Degraded \u2260 empty",
      "source unavailable \u2260 no governed actions",
      "the ledger says when its source is unavailable \u2014 never manufactures an empty state",
      9.11,
    ],
  ];
  rules.forEach((r) => {
    rrect(s, { x: r[3], y: 2.75, w: 3.67, h: 2.5, rectRadius: 0.11 });
    tx(s, r[0], {
      x: r[3] + 0.22,
      y: 2.95,
      w: 3.25,
      h: 0.3,
      fontSize: 15,
      bold: true,
      color: C.accent,
    });
    mx(s, r[1], {
      x: r[3] + 0.22,
      y: 3.32,
      w: 3.25,
      h: 0.62,
      fontSize: 12,
      color: C.text,
      lineSpacingMultiple: 1.1,
    });
    tx(s, r[2], {
      x: r[3] + 0.22,
      y: 4.1,
      w: 3.25,
      h: 1.0,
      fontSize: 12,
      color: C.muted,
      lineSpacingMultiple: 1.12,
    });
  });
  tx(
    s,
    "The ledger gives the operator a readable governance timeline: what was proposed, decided, approved, executed \u2014 and what actually became of it.",
    {
      x: 0.55,
      y: 5.6,
      w: 12.2,
      h: 0.6,
      fontSize: 13.5,
      color: C.text,
      align: "center",
      lineSpacingMultiple: 1.15,
    }
  );
  tx(s, "The Stage 2 live-proof invariant, made structural.", {
    x: 0.55,
    y: 6.45,
    w: 12.2,
    h: 0.3,
    fontSize: 12.5,
    italic: true,
    color: C.muted,
    align: "center",
  });
  s.addNotes(
    "Action Ledger: one operator-readable record across proposal to reconciliation. Safest-first, nothing completes without reconciliation, degraded states are reported rather than hidden."
  );
}

// =========================================================
// S20 — THE CLOSED LOOP
// =========================================================
{
  const s = base(20, "> THE OPERATING LOOP", C.primary);
  title(s, "Everything reduces to one closed loop", 28);
  const L = [
    ["BUSINESS CONTEXT", C.primary, 1.5],
    ["WORK", null, 2.2],
    ["HUMAN  +  TWIN", null, 2.9],
    ["INTENT", null, 3.6],
    ["CAPABILITY FABRIC", null, 4.3],
    ["GOVERNANCE", C.accent, 5.0],
    ["HERMES", null, 5.7],
    ["EXECUTION", null, 6.4],
  ];
  L.forEach((n, i) => {
    node(s, 0.7, n[2], 3.2, 0.5, n[0], {
      fs: 12.5,
      bold: true,
      line: n[1] || C.line,
      lw: n[1] ? 1.25 : 0.75,
      color: n[1] || C.text,
    });
    if (i < L.length - 1) varr(s, 2.3, n[2] + 0.5, 0.2);
  });
  const R = [
    ["OUTCOME EVENT", 1.5],
    ["VERIFICATION", 2.2],
    ["RECONCILIATION", 2.9],
    ["SPINE", 3.6],
    ["BUSINESS MEMORY  +  NEW CONTEXT", 4.3],
  ];
  R.forEach((n, i) => {
    node(s, 9.4, n[1], 3.4, 0.5, n[0], {
      fs: 12.5,
      bold: i === 3,
      line: i === 3 ? C.primary : C.line,
      lw: i === 3 ? 1.5 : 0.75,
    });
    if (i < R.length - 1) varr(s, 11.1, n[1] + 0.5, 0.2);
  });
  s.addShape(p.shapes.LINE, {
    x: 3.9,
    y: 4.55,
    w: 5.5,
    h: 0,
    line: { color: C.muted, width: 1.25, endArrowType: "triangle" },
  });
  mx(s, "governed intent", {
    x: 5.6,
    y: 4.24,
    w: 2.2,
    h: 0.24,
    fontSize: 11.5,
    color: C.faint,
    align: "center",
  });
  s.addShape(p.shapes.LINE, { x: 2.3, y: 6.9, w: 0, h: 0, line: { color: C.bg, width: 0.1 } });
  s.addShape(p.shapes.LINE, {
    x: 9.4,
    y: 5.15,
    w: -6.5,
    h: 1.3,
    flipV: true,
    line: { color: C.accent, width: 1.5, dashType: "dash", endArrowType: "triangle" },
  });
  mx(s, "verified outcomes feed the next work", {
    x: 4.7,
    y: 6.6,
    w: 3.9,
    h: 0.26,
    fontSize: 12,
    color: C.accent,
    align: "center",
  });
  node(s, 4.92, 1.5, 3.5, 0.5, "SPINE CONTINUITY", {
    line: C.primary,
    lw: 1.5,
    color: C.primary,
    fs: 13,
    bold: true,
    fill: C.surface2,
  });
  s.addShape(p.shapes.LINE, { x: 6.67, y: 2.0, w: 0, h: 0, line: { color: C.bg, width: 0.1 } });
  s.addShape(p.shapes.LINE, { x: 6.67, y: 2.0, w: 2.73, h: 0, line: { color: C.bg, width: 0.1 } });
  s.addNotes(
    "The operating loop end to end: business context to work, human+twin intent through capability, governance, hermes, execution; outcome, verification, reconciliation into spine; memory and new context feed the next work."
  );
}

// =========================================================
// S21 — THE PLANES
// =========================================================
{
  const s = base(21, "> THE STACK \u00B7 NINE PLANES + SUBSTRATE", C.faint);
  title(s, "The complete technical stack", 28);
  const planes = [
    [
      "ORGANIZATIONAL",
      "Business Context \u2192 Lifecycle \u2192 Work \u2192 Decisions \u2192 Outcomes",
    ],
    ["EXPERIENCE", "Projection Engine \u2192 Human Workbench \u2192 AI Workbench"],
    ["COGNITIVE", "Twin \u2192 Context Assembly \u2192 Model Resolver \u2192 AI Continuity"],
    ["WORK", "Work \u2192 Tasks \u2192 Activities \u2192 Human / AI / Agent allocation"],
    [
      "CAPABILITY",
      "Discovery \u2192 Capability Catalog \u2192 Capability Fabric \u2192 Local / MCP Pool / Spine-Native",
    ],
    [
      "AUTHORITY",
      "One Auth \u2192 Identity \u2192 Scope \u2192 Policy \u2192 Governance \u2192 Approval",
    ],
    ["EXECUTION", "Hermes \u2192 MCP / API / Agent / Workflow / Browser / Local \u2192 Provider"],
    ["CLOSURE", "Outcome \u2192 Sync \u2192 Verification \u2192 Reconciliation \u2192 Writer"],
    ["CONTINUITY", "Adaptive Spine \u2192 Business Memory \u2192 Projection \u2192 Next Work"],
  ];
  planes.forEach((pl, i) => {
    const y = 1.55 + i * 0.52;
    rrect(s, {
      x: 0.55,
      y,
      w: 12.23,
      h: 0.44,
      rectRadius: 0.06,
      fill: { color: i % 2 ? C.surface : C.surface2 },
    });
    tx(s, pl[0], {
      x: 0.8,
      y,
      w: 2.3,
      h: 0.44,
      fontFace: F.mono,
      fontSize: 12.5,
      bold: true,
      color: i === 4 || i === 6 ? C.s1 : C.text,
      valign: "middle",
    });
    mx(s, pl[1], { x: 3.2, y, w: 9.4, h: 0.44, fontSize: 12, color: C.muted, valign: "middle" });
  });
  rrect(s, {
    x: 0.55,
    y: 6.35,
    w: 12.23,
    h: 0.72,
    rectRadius: 0.06,
    fill: { color: C.bg },
    line: { color: C.faint, width: 0.75, dashType: "dash" },
  });
  tx(
    s,
    [
      {
        text: "INFRASTRUCTURE  ",
        options: { fontFace: F.mono, fontSize: 12, bold: true, color: C.faint, breakLine: false },
      },
      {
        text: "Compute \u00B7 Runtime \u00B7 Storage \u00B7 Events \u00B7 Queues \u00B7 Secrets \u00B7 Network \u00B7 Cache \u00B7 Object Storage \u00B7 Logging \u00B7 Tracing \u00B7 Metrics \u00B7 Observability \u00B7 Idempotency \u00B7 Dedup \u00B7 Retry \u00B7 DLQ \u00B7 Tenant Isolation \u00B7 Security \u00B7 Deployment",
        options: { fontSize: 11.5, color: C.faint },
      },
    ],
    { x: 0.8, y: 6.45, w: 11.8, h: 0.55, lineSpacingMultiple: 1.1 }
  );
  s.addNotes(
    "Nine planes from organizational to continuity, over the infrastructure substrate: compute, storage, events, observability, idempotency, tenant isolation and security."
  );
}

// =========================================================
// S22 — THREE FABRICS
// =========================================================
{
  const s = base(22, "> THE CENTER \u00B7 THREE FABRICS", C.primary);
  title(s, "Three fabrics carry the whole architecture", 28);
  const fabs = [
    [
      "SPINE FABRIC",
      "context + continuity",
      "carries organizational context, integration, continuity and state",
      C.primary,
      0.9,
    ],
    [
      "CAPABILITY FABRIC",
      "action + execution",
      "carries the abstraction from business intent to executable capability",
      C.s1,
      4.97,
    ],
    ["TWIN", "cognitive load", "carries the human\u2019s cognitive load", C.accent, 9.03],
  ];
  fabs.forEach((f) => {
    rrect(s, {
      x: f[4],
      y: 1.8,
      w: 3.4,
      h: 1.9,
      rectRadius: 0.11,
      line: { color: f[3], width: 1.5 },
    });
    tx(s, f[0], {
      x: f[4] + 0.2,
      y: 2.0,
      w: 3.0,
      h: 0.32,
      fontFace: F.mono,
      fontSize: 15,
      bold: true,
      color: f[3],
      align: "center",
    });
    tx(s, f[1], {
      x: f[4] + 0.2,
      y: 2.38,
      w: 3.0,
      h: 0.3,
      fontSize: 12.5,
      italic: true,
      color: C.text,
      align: "center",
    });
    tx(s, f[2], {
      x: f[4] + 0.25,
      y: 2.78,
      w: 2.9,
      h: 0.8,
      fontSize: 12,
      color: C.muted,
      align: "center",
      lineSpacingMultiple: 1.12,
    });
    varr(s, f[4] + 1.7, 3.7, 0.3);
  });
  node(s, 4.92, 4.0, 3.5, 0.5, "WORK", { fill: C.surface2, fs: 14, bold: true });
  varr(s, W / 2, 4.5, 0.26);
  node(s, 4.92, 4.76, 3.5, 0.45, "OUTCOME", { fs: 13 });
  varr(s, W / 2, 5.21, 0.26);
  node(s, 4.92, 5.47, 3.5, 0.45, "SPINE", {
    line: C.primary,
    lw: 1.5,
    color: C.primary,
    fs: 13,
    bold: true,
  });
  tx(s, "Everything else gives these three reach, authority and durability.", {
    x: 0.55,
    y: 6.25,
    w: 12.2,
    h: 0.35,
    fontSize: 14.5,
    color: C.text,
    align: "center",
  });
  s.addNotes(
    "The clean center of the architecture: spine fabric carries context and continuity, capability fabric carries action and execution, Twin carries cognitive load. Everything else is reach, authority and durability."
  );
}

// =========================================================
// S23 — THE 12 INVARIANTS
// =========================================================
{
  const s = base(23, "> THE LAWS", C.accent);
  title(s, "Twelve fundamental invariants", 28);
  const inv = [
    ["Business Context is the semantic foundation", "nothing belongs without a business question"],
    ["One organizational reality", "many projections \u2260 many truths"],
    ["Base Spine is mandatory", "base + expansion \u2014 never connector-defined"],
    ["Participant continuity is separate", "business \u00B7 personal \u00B7 AI continuity"],
    ["Discovery \u2260 authorization", "what exists says nothing about what may run"],
    ["Capability \u2260 permission", "how it can be done \u2260 whether it may be done"],
    ["Twin \u2260 authority", "prepares and proposes \u2014 never owns ACT"],
    ["Execution \u2260 completion", "provider success is not a business outcome"],
    ["Outcome must return to Spine", "write-back is structural, not optional"],
    [
      "Execution paths are replaceable",
      "local \u00B7 MCP \u00B7 API \u00B7 agent \u00B7 workflow \u00B7 browser",
    ],
    ["Spine is persistent", "survives people, models, providers, applications"],
    [
      "No silent state",
      "no outcome without trace \u00B7 no completion without verification \u00B7 no canonical change without a governed write",
    ],
  ];
  inv.forEach((it, i) => {
    const x = 0.55 + (i % 2) * 6.23,
      y = 1.6 + Math.floor(i / 2) * 0.88;
    mx(s, String(i + 1).padStart(2, "0"), {
      x,
      y: y + 0.02,
      w: 0.45,
      h: 0.3,
      fontSize: 13,
      bold: true,
      color: C.accent,
    });
    tx(s, it[0], { x: x + 0.5, y, w: 5.5, h: 0.3, fontSize: 14, bold: true });
    tx(s, it[1], {
      x: x + 0.5,
      y: y + 0.32,
      w: 5.5,
      h: 0.5,
      fontSize: 12,
      color: C.muted,
      lineSpacingMultiple: 1.08,
    });
  });
  tx(s, "Treat these as the architecture\u2019s deepest laws.", {
    x: 0.55,
    y: 6.9,
    w: 10.9,
    h: 0.28,
    fontSize: 12.5,
    italic: true,
    color: C.faint,
    align: "center",
  });
  s.addNotes(
    "Twelve invariants from business-context primacy to no-silent-state. Each one closes a specific failure mode observed in fragmented tool landscapes."
  );
}

// =========================================================
// S24 — CUSTOMER ZERO + P2.4
// =========================================================
{
  const s = base(24, "> PROOF \u00B7 CUSTOMER ZERO \u00B7 P2.4", C.accent);
  title(s, "Customer Zero is the proof of the entire architecture", 26);
  rrect(s, { x: 0.55, y: 1.6, w: 6.0, h: 3.6, rectRadius: 0.11 });
  mx(s, "the proof must traverse the full chain", {
    x: 0.8,
    y: 1.78,
    w: 5.5,
    h: 0.26,
    fontSize: 12,
    color: C.primary,
  });
  mx(
    s,
    "One Auth \u2192 Ecosystem \u2192 Discovery \u2192 Activation \u2192 Ingestion \u2192\nBase/Adaptive Spine \u2192 Projection \u2192 Workbench \u2192 Twin \u2192 Work \u2192\nCapability \u2192 Governance \u2192 Human approval \u2192 Hermes \u2192 Execution \u2192\nOutcome \u2192 Verification \u2192 Reconciliation \u2192 Spine \u2192 Memory \u2192 Next work",
    { x: 0.8, y: 2.14, w: 5.55, h: 1.6, fontSize: 12.5, color: C.text, lineSpacingMultiple: 1.35 }
  );
  tx(
    s,
    "Not \u201Cthe frontend loads.\u201D The first real operating environment of SpineWorkspace \u2014 SpineWorkspace runs on itself.",
    { x: 0.8, y: 3.95, w: 5.5, h: 0.55, fontSize: 12.5, color: C.muted, lineSpacingMultiple: 1.15 }
  );
  mx(
    s,
    "status: controlled release \u2014 not broad GA \u2014 until cloud auth, secrets,\ndeployment health and end-to-end closure are verified.",
    { x: 0.8, y: 4.55, w: 5.5, h: 0.62, fontSize: 11.5, color: C.faint, lineSpacingMultiple: 1.15 }
  );
  rrect(s, {
    x: 6.78,
    y: 1.6,
    w: 6.0,
    h: 3.4,
    rectRadius: 0.11,
    line: { color: C.accent, width: 1.25 },
  });
  mx(s, "P2.4 = one vertical slice through the whole stack", {
    x: 7.03,
    y: 1.78,
    w: 5.5,
    h: 0.26,
    fontSize: 12,
    color: C.accent,
  });
  mx(
    s,
    "Human / Twin intent \u2192 Work \u2192 Capability \u2192 Governance \u2192 Approval \u2192\nHermes \u2192 Sandbox provider \u2192 Outcome \u2192 Verification \u2192\nReconciliation \u2192 Action Ledger \u2192 Spine continuity",
    { x: 7.03, y: 2.14, w: 5.55, h: 1.2, fontSize: 12.5, color: C.text, lineSpacingMultiple: 1.35 }
  );
  tx(s, "Stage 2 proves the slice fails safely and remains explainable.", {
    x: 7.03,
    y: 3.5,
    w: 5.5,
    h: 0.5,
    fontSize: 12.5,
    bold: true,
    color: C.text,
  });
  tx(
    s,
    "Next phases prove the compounding dimensions: memory promotion, three-memory separation, transcript continuity, Neon/pgvector, batch-scale retrieval, more lifecycle coverage, more connectors.",
    { x: 7.03, y: 4.05, w: 5.5, h: 0.85, fontSize: 12, color: C.muted, lineSpacingMultiple: 1.15 }
  );
  node(s, 2.55, 5.35, 3.0, 0.5, "P2.4", {
    fill: C.surface2,
    line: C.accent,
    lw: 1.5,
    color: C.accent,
    fs: 13,
    bold: true,
  });
  harrow(s, 5.55, 5.6, 0.5);
  [
    "Memory promotion",
    "Three-memory separation",
    "Transcript continuity",
    "Neon / pgvector",
    "Batch retrieval",
    "More coverage",
  ].forEach((t, i) =>
    node(s, 6.05 + (i % 3) * 2.3, 5.2 + Math.floor(i / 3) * 0.62, 2.15, 0.48, t, {
      fs: 11.5,
      color: C.muted,
    })
  );
  s.addNotes(
    "Customer Zero traverses the entire chain as the first real tenant; P2.4 is one governed vertical slice proven to fail safely. Later phases add the compounding dimensions."
  );
}

// =========================================================
// S25 — CLOSING
// =========================================================
{
  const s = p.addSlide();
  s.background = { color: C.bg };
  mx(s, "$ spineworkspace --freeze", {
    x: 0.6,
    y: 0.55,
    w: 8,
    h: 0.3,
    fontSize: 13,
    color: C.faint,
  });
  tx(
    s,
    [
      {
        text: "Humans and AI should not have to reconstruct",
        options: { fontSize: 30, bold: true, color: C.text, breakLine: true },
      },
      {
        text: "the organization every time they need to do work.",
        options: { fontSize: 30, bold: true, color: C.text },
      },
    ],
    { x: 0.6, y: 1.15, w: 11.9, h: 1.35, lineSpacingMultiple: 1.1 }
  );
  tx(
    s,
    [
      {
        text: "Tools are replaceable. Models are replaceable. Agents are replaceable. ",
        options: { color: C.muted, bold: true, breakLine: false },
      },
      { text: "Organizational continuity is not.", options: { color: C.accent, bold: true } },
    ],
    { x: 0.6, y: 2.52, w: 11.9, h: 0.3, fontSize: 14 }
  );
  rrect(s, {
    x: 0.6,
    y: 2.85,
    w: 8.1,
    h: 2.5,
    rectRadius: 0.11,
    line: { color: C.primary, width: 1.25 },
  });
  tx(s, "The frozen formulation", {
    x: 0.9,
    y: 3.05,
    w: 7.5,
    h: 0.28,
    fontSize: 12,
    color: C.primary,
    fontFace: F.mono,
    charSpacing: 1.5,
  });
  tx(
    s,
    "SpineWorkspace is the organizational continuity platform for the human\u2013AI enterprise. It connects an organization\u2019s ecosystem into a mandatory, adaptive Business Context Spine; projects that shared reality into human and AI work environments; gives the Twin the context and capabilities to carry cognitive work; governs and coordinates consequential execution; and structurally returns verified outcomes into organizational memory so every subsequent piece of work begins with better context.",
    { x: 0.9, y: 3.4, w: 7.5, h: 1.85, fontSize: 13, color: C.text, lineSpacingMultiple: 1.22 }
  );
  mx(s, "the machinery around the loop \u2014 not competing architectures:", {
    x: 0.6,
    y: 5.65,
    w: 8.1,
    h: 0.26,
    fontSize: 12,
    color: C.faint,
  });
  tx(
    s,
    "One Auth \u00B7 Integration Manager \u00B7 Discovery \u00B7 Activation \u00B7 Connectors \u00B7 Plugins \u00B7 MCP \u00B7 IW Spine Network \u00B7 MCP Pool \u00B7 ADK \u00B7 Model Runtime \u00B7 Spine Cache \u00B7 Event Bus \u00B7 Queues \u00B7 Object Storage \u00B7 Observability \u00B7 Security \u00B7 Infrastructure",
    { x: 0.6, y: 5.95, w: 8.1, h: 0.75, fontSize: 12, color: C.muted, lineSpacingMultiple: 1.15 }
  );
  rrect(s, {
    x: 9.0,
    y: 2.85,
    w: 3.8,
    h: 2.5,
    rectRadius: 0.11,
    line: { color: C.accent, width: 1.25 },
  });
  tx(
    s,
    [
      { text: "One spine.", options: { fontSize: 19, bold: true, color: C.text, breakLine: true } },
      {
        text: "Every operation.",
        options: { fontSize: 19, bold: true, color: C.text, breakLine: true },
      },
      { text: "Governed.", options: { fontSize: 19, bold: true, color: C.accent } },
    ],
    { x: 9.3, y: 3.3, w: 3.2, h: 1.6, paraSpaceAfter: 8 }
  );
  mx(s, "spineworkspace.com \u00B7 spineworkspace.com", {
    x: 0.6,
    y: 6.95,
    w: 8,
    h: 0.28,
    fontSize: 12.5,
    color: C.faint,
  });
  network(
    s,
    [
      [10.3, 5.9, 0.06, C.s1],
      [11.5, 5.6, 0.08, C.primary],
      [12.6, 6.1, 0.06, C.primary],
      [10.8, 6.6, 0.09, C.primary],
      [12.2, 6.9, 0.07, C.accent],
    ],
    [
      [0, 1],
      [1, 2],
      [1, 3],
      [3, 4],
      [2, 4],
    ]
  );
  s.addNotes(
    "Close on the deepest invariant and the frozen formulation. The surrounding machinery supports the central loop; it does not compete with it."
  );
}

p.writeFile({ fileName: "spineworkspace-end-to-end-architecture.pptx" }).then(() =>
  console.log("WROTE spineworkspace-end-to-end-architecture.pptx")
);
