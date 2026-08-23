const pptxgen = require("pptxgenjs");
const T = require("./theme.js");
const { C, F } = T;

const p = T.deck(pptxgen);
p.author = "IntegrateWise";
p.title = "IntegrateWise — Architecture & Coherence";

const FOOT = "IntegrateWise · Internal · Architecture Lock v1.1";

// ── 1 · Title ───────────────────────────────────────────────────────────────
let s = p.addSlide();
T.darkBg(s);
s.addText("INTERNAL · ARCHITECTURE LOCK v1.1", {
  x: 0.85,
  y: 1.55,
  w: 7.6,
  h: 0.3,
  fontFace: F.body,
  fontSize: 11,
  bold: true,
  charSpacing: 2.4,
  color: C.violet,
  margin: 0,
  valign: "middle",
});
s.addText("What we are building,\nand what must not drift.", {
  x: 0.85,
  y: 2.1,
  w: 7.8,
  h: 1.9,
  fontFace: F.head,
  fontSize: 38,
  bold: true,
  color: C.white,
  margin: 0,
  valign: "top",
  lineSpacingMultiple: 1.06,
});
s.addText(
  "Documents are snapshots. Architecture is the living system. When a document conflicts with this, the lock wins — and the conflict gets recorded as an evolution, never mixed.",
  {
    x: 0.85,
    y: 4.35,
    w: 7.4,
    h: 1.0,
    fontFace: F.body,
    fontSize: 14,
    color: C.ice,
    margin: 0,
    valign: "top",
    lineSpacingMultiple: 1.15,
  }
);
s.addText("Frozen 2026-07-17  ·  v1.1 clarification 2026-07-28  ·  Status: FROZEN", {
  x: 0.85,
  y: 6.6,
  w: 7.6,
  h: 0.3,
  fontFace: F.body,
  fontSize: 11,
  color: "8E97BE",
  margin: 0,
  valign: "middle",
});
s.addNotes(
  "Use this deck for onboarding, architecture review, and any decision that would add a concept. If a proposal cannot be expressed in the twelve kernel terms, that is the signal to challenge it."
);

// ── 2 · Kernel terms ────────────────────────────────────────────────────────
s = p.addSlide();
T.eyebrow(s, "Platform canon");
T.title(s, "Twelve kernel terms.\nAdding a thirteenth is a major version.");
T.sub(
  s,
  "Every concept in the system reduces to one of these. Naming drift is architectural drift.",
  { y: 2.05 }
);

const terms = [
  ["WORK", "A human or machine is moving an objective through state"],
  ["CONTEXT", "The minimum relevant connected state needed to understand current work"],
  ["SPINE", "The canonical connected model of operational work state"],
  [
    "CONTINUITY",
    "Preservation and bounded transfer of context across time, systems, humans, agents",
  ],
  ["WORKBENCH", "The role-specific projection of work and context presented to a human"],
  ["TWIN", "The non-authoritative cognitive participant that consumes grounded context"],
  ["CAPABILITY", "A registered operation that may read, derive, or change work state"],
  ["GOVERNANCE", "The authority determining whether a capability or consequence is permitted"],
  ["HERMES", "The execution coordinator for authorised capability invocations"],
  ["SYNC", "The reconciliation of resulting state across connected systems"],
  ["BRIDGE", "The governed exchange boundary for bounded continuity"],
  ["OUTCOME", "The observed result that may become new canonical state"],
];
terms.forEach((t, i) => {
  const x = 0.75 + (i % 2) * 6.0;
  const y = 2.72 + Math.floor(i / 2) * 0.7;
  T.card(s, { x, y, w: 5.6, h: 0.62, fill: i % 4 < 2 ? C.mist : C.white });
  s.addText(t[0], {
    x: x + 0.24,
    y: y + 0.03,
    w: 1.5,
    h: 0.56,
    fontFace: F.body,
    fontSize: 10.5,
    bold: true,
    charSpacing: 0.8,
    color: C.violet,
    margin: 0,
    valign: "middle",
  });
  s.addText(t[1], {
    x: x + 1.78,
    y: y + 0.03,
    w: 3.6,
    h: 0.56,
    fontFace: F.body,
    fontSize: 10,
    color: C.slate,
    margin: 0,
    valign: "middle",
  });
});
T.foot(s, FOOT, "2");
s.addNotes(
  "Test for any new proposal: name the responsibility it owns using only these twelve. If you cannot, it is either duplication of an existing primitive or a genuine major-version change."
);

// ── 3 · OODA grammar ────────────────────────────────────────────────────────
s = p.addSlide();
T.eyebrow(s, "The OODA grammar");
T.title(s, "Four user controls. Nothing else\nreaches the user as a verb.");
T.sub(
  s,
  "The entire user-facing action vocabulary. Every product surface maps to one of these four.",
  { y: 2.05 }
);

const ooda = [
  { k: "Observe", h: "Store in Spine", b: "Capture truth" },
  { k: "Orient", h: "Ask Your Twin", b: "Understand the work" },
  { k: "Decide", h: "Assign Your Twin", b: "Delegate intent" },
  { k: "Act", h: "Approve Twin's Action", b: "Authorise execution" },
];
ooda.forEach((c, i) => {
  const x = 0.75 + i * 3.0;
  T.card(s, {
    x,
    y: 2.85,
    w: 2.75,
    h: 1.85,
    fill: i === 3 ? C.violetSoft : C.mist,
    lineColor: i === 3 ? "CFC6FF" : C.line,
  });
  s.addText(c.k.toUpperCase(), {
    x: x + 0.28,
    y: 3.05,
    w: 2.2,
    h: 0.24,
    fontFace: F.body,
    fontSize: 9.5,
    bold: true,
    charSpacing: 1.4,
    color: C.violet,
    margin: 0,
    valign: "middle",
  });
  s.addText(c.h, {
    x: x + 0.28,
    y: 3.4,
    w: 2.25,
    h: 0.75,
    fontFace: F.head,
    fontSize: 15.5,
    bold: true,
    color: C.ink,
    margin: 0,
    valign: "top",
  });
  s.addText(c.b, {
    x: x + 0.28,
    y: 4.2,
    w: 2.25,
    h: 0.4,
    fontFace: F.body,
    fontSize: 11,
    color: C.slate,
    margin: 0,
    valign: "top",
  });
});
T.card(s, { x: 0.75, y: 4.98, w: 11.8, h: 1.55, fill: C.ink, line: false });
s.addText("The Twin Law and the Silence Law together", {
  x: 1.15,
  y: 5.15,
  w: 11.0,
  h: 0.26,
  fontFace: F.body,
  fontSize: 9.5,
  bold: true,
  charSpacing: 1.2,
  color: C.violet,
  margin: 0,
});
s.addText(
  "Twin is a capability of the Workbench, not a panel, not a sidebar destination, not a layer.\nIt observes the pipeline continuously and surfaces only on material value — it prefers silence to low-value commentary.",
  {
    x: 1.15,
    y: 5.48,
    w: 11.0,
    h: 0.9,
    fontFace: F.body,
    fontSize: 13,
    color: C.white,
    margin: 0,
    valign: "top",
    lineSpacingMultiple: 1.2,
  }
);
T.foot(s, FOOT, "3");
s.addNotes(
  "Most product drift starts as a request to give the Twin a permanent home in the nav. That request is a Twin Law violation every time — the answer is contextual surfacing."
);

// ── 4 · Frozen laws ─────────────────────────────────────────────────────────
s = p.addSlide();
T.eyebrow(s, "The frozen laws");
T.title(s, "Eight laws. Each one settles\na class of argument permanently.");

const laws = [
  ["Twin Law", "Twin is a capability of the Workbench, not a panel."],
  ["Context Law", "The human never explains already-known work context to AI."],
  ["Memory Law", "Spine owns truth. Memory informs truth. Memory is not truth."],
  ["Authority Law", "Confidence increases trust. Confidence never grants authority."],
  ["Silence Law", "Twin prefers silence over low-value commentary."],
  ["Capability Law", "Workbench projects tool capabilities, doesn't duplicate tools."],
  ["Bridge Law", "One platform. One boundary. Different projections."],
  ["Product–Platform Law", "Broad underneath. Narrow at the surface."],
];
laws.forEach((l, i) => {
  const x = 0.75 + (i % 2) * 6.0;
  const y = 2.15 + Math.floor(i / 2) * 1.16;
  T.card(s, { x, y, w: 5.6, h: 1.02, fill: i % 4 < 2 ? C.mist : C.white });
  s.addText(String(i + 1), {
    x: x + 0.26,
    y: y + 0.16,
    w: 0.4,
    h: 0.4,
    fontFace: F.head,
    fontSize: 15,
    bold: true,
    color: C.violet,
    margin: 0,
    valign: "middle",
  });
  s.addText(l[0], {
    x: x + 0.72,
    y: y + 0.14,
    w: 4.6,
    h: 0.32,
    fontFace: F.head,
    fontSize: 14,
    bold: true,
    color: C.ink,
    margin: 0,
    valign: "middle",
  });
  s.addText(l[1], {
    x: x + 0.72,
    y: y + 0.5,
    w: 4.65,
    h: 0.42,
    fontFace: F.body,
    fontSize: 11,
    color: C.slate,
    margin: 0,
    valign: "top",
  });
});
T.foot(s, FOOT, "4");
s.addNotes(
  "When a design debate recurs, find the law that already answers it. If none does, that is the rare case worth escalating to a doctrine change."
);

// ── 5 · Runtime sequence ────────────────────────────────────────────────────
s = p.addSlide();
s.background = { color: C.ink };
T.eyebrow(s, "The frozen runtime sequence");
T.title(s, "Thirteen steps. Adding one\nis a major version.", { color: C.white });
T.sub(s, "This ordering is normative. Nothing skips a step; nothing reorders.", {
  y: 2.05,
  color: C.ice,
});

const seq = [
  "Configuration",
  "Integration",
  "Pipeline",
  "Adaptive Spine",
  "Workbench Composition",
  "Continuity Bridge",
  "User Workbench",
  "Twin",
  "Capability",
  "Governance",
  "Hermes",
  "Sync",
  "Promotion",
];
seq.forEach((step, i) => {
  const col = i % 7,
    row = Math.floor(i / 7);
  const w = 1.6,
    gap = 0.09;
  const x = 0.75 + col * (w + gap);
  const y = 2.9 + row * 1.15;
  const isGate = step === "Governance";
  s.addShape("roundRect", {
    x,
    y,
    w,
    h: 0.95,
    rectRadius: 0.08,
    fill: { color: isGate ? C.violet : C.navy },
    line: { type: "none" },
  });
  s.addText(String(i + 1).padStart(2, "0"), {
    x: x + 0.16,
    y: y + 0.12,
    w: 1.3,
    h: 0.22,
    fontFace: F.body,
    fontSize: 9,
    bold: true,
    color: isGate ? "E8E3FF" : C.violet,
    margin: 0,
    valign: "middle",
  });
  s.addText(step, {
    x: x + 0.16,
    y: y + 0.34,
    w: 1.32,
    h: 0.5,
    fontFace: F.body,
    fontSize: 11,
    bold: true,
    color: C.white,
    margin: 0,
    valign: "top",
    lineSpacingMultiple: 1.0,
  });
});
s.addShape("roundRect", {
  x: 0.75,
  y: 5.35,
  w: 11.8,
  h: 0.95,
  rectRadius: 0.08,
  fill: { color: "1A2145" },
  line: { type: "none" },
});
s.addText("Governance is a hard gate", {
  x: 1.15,
  y: 5.48,
  w: 11.0,
  h: 0.28,
  fontFace: F.head,
  fontSize: 14,
  bold: true,
  color: C.white,
  margin: 0,
  valign: "middle",
});
s.addText(
  "No approval token means no external mutation. Approved execution is not a data flow — it is the governed path through Hermes, then re-ingestion, verification and Pipeline promotion.",
  {
    x: 1.15,
    y: 5.78,
    w: 11.0,
    h: 0.45,
    fontFace: F.body,
    fontSize: 11,
    color: C.ice,
    margin: 0,
    valign: "top",
  }
);
s.addText("Full sequence and v1.1 corrections: docs/architecture/ARCHITECTURE_LOCK.md", {
  x: 0.75,
  y: 6.85,
  w: 11.8,
  h: 0.28,
  fontFace: F.body,
  fontSize: 9.5,
  italic: true,
  color: "8E97BE",
  margin: 0,
  valign: "middle",
});
s.addNotes(
  "Step 10 is the one people try to route around under delivery pressure. It is the product, not an obstacle to it."
);

// ── 6 · Four planes ─────────────────────────────────────────────────────────
s = p.addSlide();
T.eyebrow(s, "Platform architecture");
T.title(s, "Four planes. Every service\nbelongs to exactly one.");
T.sub(
  s,
  "If a service seems to belong to two planes, its responsibilities are conflated and it should be split.",
  { y: 2.05 }
);

const planes = [
  {
    n: "Experience",
    m: "User Workbench · Twin · Admin · Mobile",
    d: "What a human sees and touches. Knows only Entity, Projection, Capability, Signal, Context, Twin.",
  },
  {
    n: "Intelligence",
    m: "Hermes · Knowledge · Memory · Signals",
    d: "Adaptive. Reasons, plans, learns. Never holds authority and never writes operational truth.",
  },
  {
    n: "Execution",
    m: "Gateway · MCP Pool · Provider / Integration / Task MCP",
    d: "Governed action. Resolve, prepare, approve, invoke — and nothing bypasses the Gateway.",
  },
  {
    n: "Foundation",
    m: "Adaptive Spine · Identity · Security · Storage · Timeline · Provenance",
    d: "Deterministic. Canonical truth, lineage and tenancy. The floor everything else stands on.",
  },
];
planes.forEach((pl, i) => {
  const y = 2.8 + i * 0.98;
  T.card(s, { x: 0.75, y, w: 11.8, h: 0.86, fill: i % 2 ? C.white : C.mist });
  s.addText(pl.n.toUpperCase(), {
    x: 1.05,
    y: y + 0.06,
    w: 1.9,
    h: 0.74,
    fontFace: F.body,
    fontSize: 11,
    bold: true,
    charSpacing: 1.2,
    color: C.violet,
    margin: 0,
    valign: "middle",
  });
  s.addText(pl.m, {
    x: 3.0,
    y: y + 0.06,
    w: 3.85,
    h: 0.74,
    fontFace: F.body,
    fontSize: 10.5,
    bold: true,
    color: C.ink,
    margin: 0,
    valign: "middle",
  });
  s.addText(pl.d, {
    x: 7.0,
    y: y + 0.06,
    w: 5.3,
    h: 0.74,
    fontFace: F.body,
    fontSize: 10.5,
    color: C.slate,
    margin: 0,
    valign: "middle",
  });
});
T.card(s, { x: 0.75, y: 6.78, w: 11.8, h: 0.0, fill: C.white, line: false });
T.sub(
  s,
  "Deterministic systems (pipeline, sync, normalisation, validation) stay separate from adaptive systems (reasoning, planning, learning). AI complements the operational system; it never replaces it.",
  { y: 6.72, fontSize: 11.5, italic: true, color: C.navy, h: 0.35 }
);
s.addNotes(
  "The deterministic/adaptive split is the most load-bearing separation in the system. Every incident where AI 'did something unexpected' traces back to a place the split was blurred."
);

// ── 7 · The four flows ──────────────────────────────────────────────────────
s = p.addSlide();
T.eyebrow(s, "Data flow");
T.title(s, "Four flows — and only two\nof them can create truth.");

const flows = [
  {
    tag: "Flow A",
    head: "Structured operational state",
    body: "Entities, relationships, metrics, events, lifecycle.\n\nWrite path: deterministic normalisation prepares candidates; governed writers and Pipeline promotion commit.",
    accent: C.green,
  },
  {
    tag: "Flow B",
    head: "Unstructured evidence",
    body: "Documents, communications, attachments, transcripts.\n\nWrite path: raw artifacts retain provenance; promoted canonical records use governed writers.",
    accent: C.green,
  },
  {
    tag: "Flow C",
    head: "Adaptive output",
    body: "AI sessions, model output, proposals, tool calls, candidate memory.\n\nNever writes operational truth. Triage proposes promotion — it cannot confer authority.",
    accent: C.red,
  },
  {
    tag: "Flow D",
    head: "Authority & binding context",
    body: "Identity, tenant, workspace, role, configuration, connection, capability, policy.\n\nGoverned platform configuration writers only. Not a business-data partition.",
    accent: C.amber,
  },
];
flows.forEach((f, i) => {
  const x = 0.75 + (i % 2) * 6.0;
  const y = 2.05 + Math.floor(i / 2) * 2.18;
  T.textCard(s, { x, y, w: 5.6, h: 2.05, headSize: 15, headH: 0.35, bodySize: 11, ...f });
});
T.sub(
  s,
  "v1.1 correction: approved external execution is not Flow D — it is the governed downstream path through Capability Fabric, Governance, Hermes, re-ingestion, verification and promotion.",
  { y: 6.4, fontSize: 11, italic: true, color: C.navy, h: 0.4 }
);
T.foot(s, FOOT, "7");
s.addNotes(
  "Flow C is where every well-meaning shortcut wants to live. 'Just let the model write it, we'll review later' is the exact thing this partition exists to prevent."
);

// ── 8 · Spine and memory ────────────────────────────────────────────────────
s = p.addSlide();
s.background = { color: C.ink };
T.eyebrow(s, "The Memory Law");
T.title(s, "Spine owns truth.\nMemory informs truth.\nMemory is not truth.", {
  color: C.white,
  h: 1.5,
  fontSize: 32,
});

const mem = [
  {
    h: "Spine",
    b: "Canonical operational state. Every entity carries identity, fields, relationships, timeline, provenance, permissions and capabilities. Neon is canonical; Pipeline promotion is its sole writer.",
  },
  {
    h: "Memory",
    b: "Semantic understanding assembled from unstructured work. It grounds reasoning and improves proposals. It never becomes operational truth without passing an approval gate.",
  },
];
mem.forEach((m, i) => {
  const x = 0.75 + i * 6.0;
  s.addShape("roundRect", {
    x,
    y: 3.5,
    w: 5.6,
    h: 2.05,
    rectRadius: 0.09,
    fill: { color: i === 0 ? C.violet : C.navy },
    line: { type: "none" },
  });
  s.addText(m.h, {
    x: x + 0.3,
    y: 3.72,
    w: 5.0,
    h: 0.4,
    fontFace: F.head,
    fontSize: 20,
    bold: true,
    color: C.white,
    margin: 0,
    valign: "middle",
  });
  s.addText(m.b, {
    x: x + 0.3,
    y: 4.18,
    w: 5.05,
    h: 1.25,
    fontFace: F.body,
    fontSize: 11.5,
    color: i === 0 ? "E8E3FF" : C.ice,
    margin: 0,
    valign: "top",
    lineSpacingMultiple: 1.15,
  });
});
s.addText(
  "The Authority Law makes this enforceable: confidence increases trust, confidence never grants authority. A high-confidence proposal and a low-confidence proposal need the identical approval to become real.",
  {
    x: 0.75,
    y: 5.85,
    w: 11.8,
    h: 0.75,
    fontFace: F.body,
    fontSize: 12.5,
    italic: true,
    color: C.ice,
    margin: 0,
    valign: "top",
    lineSpacingMultiple: 1.15,
  }
);
s.addNotes(
  "This is the slide to reach for when someone proposes auto-writing memory 'above 0.9 confidence'. Confidence is not a substitute for authority, at any threshold."
);

// ── 9 · What the user never sees ────────────────────────────────────────────
s = p.addSlide();
T.eyebrow(s, "Product–Platform Law");
T.title(s, "Broad underneath.\nNarrow at the surface.");
T.sub(
  s,
  "Engineering documents may use layer labels. User-facing surfaces never do — this is not a style preference, it is the law that keeps the product one surface.",
  { y: 2.05, h: 0.55 }
);

T.card(s, { x: 0.75, y: 2.9, w: 5.7, h: 2.9, fill: C.mist });
s.addText("NEVER IN THE UI", {
  x: 1.05,
  y: 3.12,
  w: 5.1,
  h: 0.26,
  fontFace: F.body,
  fontSize: 9.5,
  bold: true,
  charSpacing: 1.3,
  color: C.red,
  margin: 0,
});
[
  ["“Open L2”", "“Switch to L4”"],
  ["“Go to L7”", "“Layer 1 Workbench”"],
  ["“Cognitive OS” / “OS Shell”", "“IW-Continuity-Bridge”"],
  ["“Normalizer” / “Hermes”", "“16 AI Agents”"],
].forEach((row, i) => {
  const y = 3.5 + i * 0.55;
  s.addText(row[0], {
    x: 1.05,
    y,
    w: 2.5,
    h: 0.4,
    fontFace: F.body,
    fontSize: 11.5,
    color: C.slate,
    margin: 0,
    valign: "middle",
  });
  s.addText(row[1], {
    x: 3.7,
    y,
    w: 2.6,
    h: 0.4,
    fontFace: F.body,
    fontSize: 11.5,
    color: C.slate,
    margin: 0,
    valign: "middle",
  });
});

T.card(s, { x: 6.85, y: 2.9, w: 5.7, h: 2.9, fill: C.violetSoft, lineColor: "CFC6FF" });
s.addText("ALWAYS IN THE UI", {
  x: 7.15,
  y: 3.12,
  w: 5.1,
  h: 0.26,
  fontFace: F.body,
  fontSize: 9.5,
  bold: true,
  charSpacing: 1.3,
  color: C.green,
  margin: 0,
});
[
  ["“Open Twin”", "“Open Continuity”"],
  ["“Open Governance”", "“Open Home”"],
  ["Workbench", "Adaptive Spine"],
  ["Capability", "Signal · Context · Projection"],
].forEach((row, i) => {
  const y = 3.5 + i * 0.55;
  s.addText(row[0], {
    x: 7.15,
    y,
    w: 2.5,
    h: 0.4,
    fontFace: F.body,
    fontSize: 11.5,
    bold: true,
    color: C.navy,
    margin: 0,
    valign: "middle",
  });
  s.addText(row[1], {
    x: 9.8,
    y,
    w: 2.6,
    h: 0.4,
    fontFace: F.body,
    fontSize: 11.5,
    bold: true,
    color: C.navy,
    margin: 0,
    valign: "middle",
  });
});
T.sub(
  s,
  "The frontend knows six nouns: Entity, Projection, Capability, Signal, Context, Twin. Anything else leaking into the UI is drift.",
  { y: 6.05, fontSize: 12.5, italic: true, color: C.navy, h: 0.4 }
);
T.foot(s, FOOT, "9");
s.addNotes(
  "Run this as a check on any new screen before it ships. If a word on the screen is not in the right-hand column or the six nouns, it does not go out."
);

// ── 10 · Vocabulary ledger ──────────────────────────────────────────────────
s = p.addSlide();
T.eyebrow(s, "Evolution, not confusion");
T.title(s, "Retired vocabulary — and what\nreplaced it.");
T.sub(
  s,
  "Twelve legacy decks from January and February 2026 use these terms. They were correct then. Explain the evolution; never mix eras.",
  { y: 2.05, h: 0.55 }
);

s.addText("RETIRED TERM", {
  x: 1.05,
  y: 2.78,
  w: 4.2,
  h: 0.22,
  fontFace: F.body,
  fontSize: 9,
  bold: true,
  charSpacing: 1.2,
  color: C.violet,
  margin: 0,
});
s.addText("CURRENT TERM", {
  x: 5.5,
  y: 2.78,
  w: 3.3,
  h: 0.22,
  fontFace: F.body,
  fontSize: 9,
  bold: true,
  charSpacing: 1.2,
  color: C.violet,
  margin: 0,
});
s.addText("STATUS", {
  x: 9.1,
  y: 2.78,
  w: 3.2,
  h: 0.22,
  fontFace: F.body,
  fontSize: 9,
  bold: true,
  charSpacing: 1.2,
  color: C.violet,
  margin: 0,
});

const ledger = [
  [
    "Cognitive OS · IntegrateWise OS · AI OS",
    "Operational Capability Platform",
    "Superseded — category",
  ],
  ["OS Shell · Views · Topic Boards", "Workbench", "Renamed — one surface"],
  ["Atlas Spine", "Adaptive Spine", "Renamed"],
  [
    "16 AI Agents (named personas)",
    "Capabilities in the Capability Fabric",
    "Superseded — taxonomy retired",
  ],
  ["Cognitive Twin · AI assistant", "Twin", "Renamed — silent by default"],
  ["Normalizer · Hermes (external use)", "Internal only", "Never customer-facing"],
  ["IW-Continuity-Bridge", "IntegrateWise", "Never revive externally"],
];
ledger.forEach((r, i) => {
  const y = 3.05 + i * 0.55;
  T.card(s, { x: 0.75, y, w: 11.8, h: 0.48, fill: i % 2 ? C.white : C.mist });
  s.addText(r[0], {
    x: 1.05,
    y: y + 0.02,
    w: 4.3,
    h: 0.44,
    fontFace: F.body,
    fontSize: 10.5,
    color: C.slate,
    margin: 0,
    valign: "middle",
  });
  s.addText(r[1], {
    x: 5.5,
    y: y + 0.02,
    w: 3.4,
    h: 0.44,
    fontFace: F.body,
    fontSize: 10.5,
    bold: true,
    color: C.ink,
    margin: 0,
    valign: "middle",
  });
  s.addText(r[2], {
    x: 9.1,
    y: y + 0.02,
    w: 3.2,
    h: 0.44,
    fontFace: F.body,
    fontSize: 10,
    italic: true,
    color: C.violet,
    margin: 0,
    valign: "middle",
  });
});
T.foot(s, "Full ledger and per-deck disposition: docs/commercial/decks/00-deck-core.md §2", "10");
s.addNotes(
  "Optimise for architectural fidelity, not document fidelity. When someone cites an old deck, do not correct the deck — explain why the idea evolved."
);

// ── 11 · Release discipline ─────────────────────────────────────────────────
s = p.addSlide();
T.eyebrow(s, "Release discipline");
T.title(s, "Gates are evidence, not opinion.");
T.sub(
  s,
  "A failure keeps the release at its current stage. It is not bypassed with a blanket override.",
  { y: 1.78 }
);

const gates = [
  {
    tag: "Green",
    head: "Source & package integrity",
    body: "Public SDK and schema typecheck, build, test and produce inspected tarballs. Static release shape passes for test and prod.",
    accent: C.green,
  },
  {
    tag: "Blocked",
    head: "Registry authorisation",
    body: "The active environment is not authenticated to the @integratewise npm scope. No package published.",
    accent: C.red,
  },
  {
    tag: "Blocked",
    head: "Configuration cleanliness",
    body: "Core dry-runs found seven warning sets on test and eight on prod. A warning-free dry-run is mandatory.",
    accent: C.red,
  },
  {
    tag: "Blocked",
    head: "Environment isolation",
    body: "Test bindings still share production D1, KV, Queue, Vectorize and Secrets. Test and prod must never share a resource.",
    accent: C.red,
  },
];
gates.forEach((g, i) => {
  const x = 0.75 + (i % 2) * 6.0;
  const y = 2.5 + Math.floor(i / 2) * 1.95;
  T.textCard(s, { x, y, w: 5.6, h: 1.75, headSize: 14.5, headH: 0.34, bodySize: 11, ...g });
});
T.card(s, { x: 0.75, y: 6.35, w: 11.8, h: 0.62, fill: C.ink, line: false });
s.addText(
  "Decision on record: technical rollout No-Go until all three are evidenced. Public launch No-Go until the commercial proof gate completes.",
  {
    x: 1.15,
    y: 6.38,
    w: 11.0,
    h: 0.56,
    fontFace: F.body,
    fontSize: 12,
    bold: true,
    color: C.white,
    margin: 0,
    valign: "middle",
  }
);
s.addNotes(
  "Evidence as of 2026-07-22 — re-verify before quoting. The point of the slide is the discipline, not the specific warning counts."
);

// ── 12 · Change discipline ──────────────────────────────────────────────────
s = p.addSlide();
T.eyebrow(s, "How we change things");
T.title(s, "Evolve concepts. Do not\ninvent new ones.");
T.sub(
  s,
  "Complexity is the failure mode we are furthest from being able to afford. Challenge every additional layer, duplicated responsibility, and naming drift.",
  { y: 2.05, h: 0.55 }
);

const disc = [
  {
    tag: "Before adding",
    head: "Can an existing primitive own this?",
    body: "Prefer evolving a stable abstraction over introducing a concept. Conceptual duplication is more expensive than an awkward fit.",
  },
  {
    tag: "Before renaming",
    head: "Is this a rename or a supersede?",
    body: "Record which. Distinguish fundamental · evolved · renamed · superseded · experimental — mixing these is how documents start conflicting.",
  },
  {
    tag: "Before shipping",
    head: "Does the surface stay narrow?",
    body: "Broad underneath, narrow at the surface. New platform capability should rarely produce a new user-facing noun.",
  },
];
disc.forEach((d, i) => {
  T.textCard(s, {
    x: 0.75 + i * 3.98,
    y: 2.85,
    w: 3.65,
    h: 2.4,
    headSize: 15,
    headH: 0.62,
    bodySize: 11.5,
    ...d,
  });
});
T.card(s, { x: 0.75, y: 5.5, w: 11.8, h: 1.0, fill: C.violetSoft, lineColor: "CFC6FF" });
s.addText(
  "Version rules: new kernel concept or new runtime step → major. New doctrine or capability type → minor. New projection or role composition → patch.",
  {
    x: 1.15,
    y: 5.58,
    w: 11.0,
    h: 0.85,
    fontFace: F.body,
    fontSize: 13,
    bold: true,
    color: C.navy,
    margin: 0,
    valign: "middle",
  }
);
T.foot(s, FOOT, "12");
s.addNotes(
  "The version rules are a forcing function: if a proposal is a major version, it needs a founder decision, not a pull request."
);

// ── 13 · Close ──────────────────────────────────────────────────────────────
s = p.addSlide();
T.darkBg(s);
s.addText("THE GUIDING PRINCIPLE", {
  x: 0.85,
  y: 1.7,
  w: 7.6,
  h: 0.3,
  fontFace: F.body,
  fontSize: 11,
  bold: true,
  charSpacing: 2.4,
  color: C.violet,
  margin: 0,
  valign: "middle",
});
s.addText("Documents are snapshots.\nArchitecture is the\nliving system.", {
  x: 0.85,
  y: 2.2,
  w: 7.8,
  h: 2.3,
  fontFace: F.head,
  fontSize: 34,
  bold: true,
  color: C.white,
  margin: 0,
  valign: "top",
  lineSpacingMultiple: 1.08,
});
s.addText(
  "Success is not more code or more documents. It is better thinking, coherent architecture, less complexity — and a product customers genuinely adopt.",
  {
    x: 0.85,
    y: 4.75,
    w: 7.4,
    h: 1.0,
    fontFace: F.body,
    fontSize: 14,
    color: C.ice,
    margin: 0,
    valign: "top",
    lineSpacingMultiple: 1.15,
  }
);
s.addText("Truth you own.  AI you rent.  Approval in between.", {
  x: 0.85,
  y: 6.1,
  w: 7.6,
  h: 0.3,
  fontFace: F.body,
  fontSize: 12.5,
  italic: true,
  color: C.ice,
  margin: 0,
  valign: "middle",
});
s.addNotes(
  "Close on the standard we hold ourselves to. If a change makes the system harder to explain, it is probably the wrong change."
);

p.writeFile({ fileName: "IntegrateWise-Architecture-Internal.pptx" }).then(() =>
  console.log("internal ok")
);
