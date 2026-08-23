const pptxgen = require("pptxgenjs");
const T = require("./theme.js");
const { C, F } = T;

const p = T.deck(pptxgen);
p.author = "IntegrateWise";
p.title = "IntegrateWise — Investor Deck";

const FOOT = "IntegrateWise · Confidential";

// ── 1 · Title ───────────────────────────────────────────────────────────────
let s = p.addSlide();
T.darkBg(s);
s.addText("INTEGRATEWISE", {
  x: 0.85,
  y: 1.5,
  w: 7.6,
  h: 0.3,
  fontFace: F.body,
  fontSize: 11.5,
  bold: true,
  charSpacing: 3,
  color: C.violet,
  margin: 0,
  valign: "middle",
});
s.addText("The Operational\nCapability Platform\nfor the AI Era", {
  x: 0.85,
  y: 2.0,
  w: 7.6,
  h: 2.5,
  fontFace: F.head,
  fontSize: 40,
  bold: true,
  color: C.white,
  margin: 0,
  valign: "top",
  lineSpacingMultiple: 1.06,
});
s.addText("Operational Continuity. Governed Intelligence.", {
  x: 0.85,
  y: 4.62,
  w: 7.6,
  h: 0.36,
  fontFace: F.body,
  fontSize: 16,
  color: C.ice,
  margin: 0,
  valign: "middle",
});
s.addText("Truth you own.  AI you rent.  Approval in between.", {
  x: 0.85,
  y: 5.55,
  w: 7.6,
  h: 0.3,
  fontFace: F.body,
  fontSize: 12.5,
  italic: true,
  color: C.ice,
  margin: 0,
  valign: "middle",
});
s.addText("Seed round  ·  Nirmal Prince J, Founder & CEO  ·  integratewise.ai", {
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
  "Open on the category, not the product. Let the room place us before we describe ourselves. Then: 'How many of you use AI every day? How many trust it with something that actually matters?' That gap is the company."
);

// ── 2 · The demotion ────────────────────────────────────────────────────────
s = p.addSlide();
T.eyebrow(s, "The ground reality");
T.title(s, "Eighty percent of professionals quietly\ndemoted AI to writing emails.", { h: 1.1 });
T.sub(
  s,
  "Not because they stopped believing. Because it forgot what they told it, stopped halfway through, and gave a confident wrong answer. The demotion was silent — nobody announced it.",
  { y: 2.05, w: 11.4, h: 0.7 }
);

const cols = [
  {
    tag: "Engineer",
    head: "Context rot mid-sprint",
    body: "Forgot the architecture decisions it was given on Monday. Output drifted from the brief.\n\nNow used only for boilerplate.",
  },
  {
    tag: "Head of Sales",
    head: "Amnesia every Monday",
    body: "Stopped halfway through sequences. Re-briefing the AI became the work before the work.\n\nNow used only for cold-email drafts.",
  },
  {
    tag: "CFO",
    head: "No audit trail, ever",
    body: "Hallucinated a financial figure that nearly got signed off. Still tab-hopping, just with AI in the middle.\n\nRefuses to use it for anything with numbers.",
  },
];
cols.forEach((c, i) => {
  T.textCard(s, { x: 0.75 + i * 3.98, y: 3.05, w: 3.65, h: 2.45, ...c });
});
T.sub(s, "Three roles. Three cities. One broken promise — and one root cause.", {
  y: 5.78,
  fontSize: 13.5,
  italic: true,
  color: C.navy,
});
T.foot(s, FOOT, "2");
s.addNotes(
  "Do not rush this. Someone in the room is one of these three. Let them find themselves before we say a single word about the product."
);

// ── 3 · The four failures ───────────────────────────────────────────────────
s = p.addSlide();
T.eyebrow(s, "The four failures");
T.title(s, "Same root cause. Four names\neveryone recognises instantly.");
T.sub(s, "We have never had to explain these words to a professional. That is the market signal.", {
  y: 2.08,
});

const fails = [
  {
    tag: "Amnesia",
    head: "“I told it everything yesterday.\nToday it knows nothing.”",
    body: "No canonical state to stand on. Session memory that guesses — and compounds its guesses.",
  },
  {
    tag: "Babysitting",
    head: "“I gave it a task.\nIt did two steps and stopped.”",
    body: "No governed execution path. Nothing carries an authorised action through to completion.",
  },
  {
    tag: "Hallucination",
    head: "“Confident answer.\nCompletely wrong.”",
    body: "Reasoning without grounded operational truth. Fluency mistaken for knowledge.",
  },
  {
    tag: "Human API",
    head: "“I became the bridge between\nmy AI and my software.”",
    body: "No capability fabric. The most expensive person in the loop is doing integration by hand.",
  },
];
fails.forEach((f, i) => {
  const x = 0.75 + (i % 2) * 6.0;
  const y = 2.8 + Math.floor(i / 2) * 1.95;
  T.textCard(s, { x, y, w: 5.6, h: 1.75, headSize: 14.5, headH: 0.62, bodySize: 11.5, ...f });
});
T.foot(s, FOOT, "3");
s.addNotes(
  "Four words the audience will repeat back to their partnership. Amnesia. Babysitting. Hallucination. Human API. These are not developer problems — they are professional problems."
);

// ── 4 · It's a systems problem ──────────────────────────────────────────────
s = p.addSlide();
T.eyebrow(s, "The insight");
T.title(s, "The market is not waiting for a better\nmodel. It is waiting for a better system.");
T.sub(
  s,
  "Every failure above is architectural. None of them is fixed by a smarter model — and each maps to a component we have built.",
  { y: 2.08, h: 0.5 }
);

const map = [
  {
    l: "Amnesia",
    r: "Adaptive Spine",
    d: "Canonical operational state the organisation owns, with provenance on every field.",
  },
  {
    l: "Human API",
    r: "Capability Fabric + Workbench",
    d: "Capabilities are discoverable and policy-bound. The person stops being the integration layer.",
  },
  {
    l: "Hallucination",
    r: "Grounded context",
    d: "The Twin reasons over Spine truth, not over a prompt window.",
  },
  {
    l: "Babysitting",
    r: "Governed execution",
    d: "Approved intent runs to completion and returns a receipt.",
  },
];
map.forEach((m, i) => {
  const y = 2.85 + i * 0.98;
  T.card(s, { x: 0.75, y, w: 11.8, h: 0.86, fill: i % 2 ? C.white : C.mist });
  s.addText(m.l, {
    x: 1.05,
    y: y + 0.06,
    w: 2.1,
    h: 0.74,
    fontFace: F.head,
    fontSize: 14.5,
    bold: true,
    color: C.red,
    margin: 0,
    valign: "middle",
  });
  s.addText("→", {
    x: 3.15,
    y: y + 0.06,
    w: 0.4,
    h: 0.74,
    fontFace: F.body,
    fontSize: 15,
    color: C.violet,
    margin: 0,
    valign: "middle",
  });
  s.addText(m.r, {
    x: 3.6,
    y: y + 0.06,
    w: 2.9,
    h: 0.74,
    fontFace: F.head,
    fontSize: 14.5,
    bold: true,
    color: C.ink,
    margin: 0,
    valign: "middle",
  });
  s.addText(m.d, {
    x: 6.7,
    y: y + 0.06,
    w: 5.6,
    h: 0.74,
    fontFace: F.body,
    fontSize: 11.5,
    color: C.slate,
    margin: 0,
    valign: "middle",
  });
});
T.foot(s, FOOT, "4");
s.addNotes(
  "This is the pivot slide. The problem was emotional; this makes it architectural. Everything after this is proof that we built the right system."
);

// ── 5 · The mechanism ───────────────────────────────────────────────────────
s = p.addSlide();
s.background = { color: C.ink };
T.eyebrow(s, "The platform", { color: C.violet });
T.title(s, "One governed fabric between AI,\npeople, and the systems work lives in.", {
  color: C.white,
});
T.sub(s, "Tools stay where they are. Truth moves to a layer the organisation owns.", {
  y: 2.05,
  color: C.ice,
});

const layers = [
  {
    h: "AI surfaces · people · applications & data",
    b: "Everything that already exists in the organisation, unchanged.",
    dim: true,
  },
  {
    h: "Universal Capability Fabric",
    b: "Every operation registered, discoverable, versioned, policy-bound.",
  },
  {
    h: "Adaptive Spine + governance + continuity",
    b: "Canonical truth, provenance, approval gates, context that survives time and people.",
  },
  {
    h: "Role-specific operational Workbenches",
    b: "One platform composed for each role — not one dashboard for everyone.",
  },
  {
    h: "Approved, auditable outcomes in connected systems",
    b: "Work lands back where the business already runs, with a receipt.",
    accent: true,
  },
];
layers.forEach((l, i) => {
  const y = 2.72 + i * 0.83;
  const fill = l.accent ? C.violet : l.dim ? "1A2145" : C.navy;
  s.addShape("roundRect", {
    x: 0.75 + (l.dim ? 0 : 0.0),
    y,
    w: 11.8,
    h: 0.72,
    rectRadius: 0.08,
    fill: { color: fill },
    line: { type: "none" },
  });
  s.addText(l.h, {
    x: 1.05,
    y: y + 0.04,
    w: 5.4,
    h: 0.64,
    fontFace: F.head,
    fontSize: 14,
    bold: true,
    color: C.white,
    margin: 0,
    valign: "middle",
  });
  s.addText(l.b, {
    x: 6.5,
    y: y + 0.04,
    w: 5.8,
    h: 0.64,
    fontFace: F.body,
    fontSize: 11,
    color: l.accent ? "E8E3FF" : C.ice,
    margin: 0,
    valign: "middle",
  });
});
s.addText(
  "A market map, not a runtime diagram. The frozen runtime sequence is engineering canon.",
  {
    x: 0.75,
    y: 6.98,
    w: 11.8,
    h: 0.25,
    fontFace: F.body,
    fontSize: 9.5,
    italic: true,
    color: "8E97BE",
    margin: 0,
    valign: "middle",
  }
);
s.addNotes(
  "Emphasise: we do not ask anyone to replace what they run on. That is why this is buyable. The top layer and the bottom layer are the customer's; the middle three are ours."
);

// ── 6 · The four controls ───────────────────────────────────────────────────
s = p.addSlide();
T.eyebrow(s, "Human control");
T.title(s, "Four controls. That is the entire\nuser-facing grammar.");
T.sub(
  s,
  "The Twin is silent by default and prefers silence to low-value commentary. No approval token, no external mutation — that is architecture, not a preference setting.",
  { y: 2.05, h: 0.6 }
);

const ctrl = [
  { k: "Observe", h: "Store in Spine", b: "Capture truth" },
  { k: "Orient", h: "Ask Your Twin", b: "Understand the work" },
  { k: "Decide", h: "Assign Your Twin", b: "Delegate intent" },
  { k: "Act", h: "Approve Twin's Action", b: "Authorise execution" },
];
ctrl.forEach((c, i) => {
  const x = 0.75 + i * 3.0;
  T.card(s, {
    x,
    y: 3.0,
    w: 2.75,
    h: 2.25,
    fill: i === 3 ? C.violetSoft : C.mist,
    lineColor: i === 3 ? "CFC6FF" : C.line,
  });
  s.addText(c.k.toUpperCase(), {
    x: x + 0.28,
    y: 3.24,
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
    y: 3.62,
    w: 2.25,
    h: 0.8,
    fontFace: F.head,
    fontSize: 16,
    bold: true,
    color: C.ink,
    margin: 0,
    valign: "top",
  });
  s.addText(c.b, {
    x: x + 0.28,
    y: 4.5,
    w: 2.25,
    h: 0.5,
    fontFace: F.body,
    fontSize: 12,
    color: C.slate,
    margin: 0,
    valign: "top",
  });
});
T.card(s, { x: 0.75, y: 5.55, w: 11.8, h: 0.85, fill: C.ink, line: false });
s.addText(
  "The competitive roadmap removes the human. Ours arms the human — and that is exactly why teams let AI touch consequential work.",
  {
    x: 1.1,
    y: 5.62,
    w: 11.1,
    h: 0.7,
    fontFace: F.body,
    fontSize: 13,
    italic: true,
    color: C.white,
    margin: 0,
    valign: "middle",
  }
);
T.foot(s, FOOT, "6");
s.addNotes(
  "The governance model IS the trust model. This is what makes it safe for the CFO's numbers and the CSM's client communications."
);

// ── 7 · Five moats ──────────────────────────────────────────────────────────
s = p.addSlide();
T.eyebrow(s, "Defensibility");
T.title(s, "Five moats — and each one is a\nstrategy tax an incumbent cannot pay.");

const moats = [
  {
    n: "Shared-state collaboration",
    w: "Human and Twin work the same surface over the same live state.",
    c: "Copilots are sidecars to a host app; assistants are conversation threads. Neither has shared work-state to collaborate on.",
  },
  {
    n: "TruthLayer — approval-gated memory",
    w: "AI proposes memory; humans approve; only then is it organisational knowledge.",
    c: "Auto-memory is their engagement engine. Gating it degrades their core metric.",
  },
  {
    n: "Adaptive Spine — truth outside the apps",
    w: "Canonical state independent of any SaaS vendor.",
    c: "A vendor whose business is the silo cannot sell truth above the silo without cannibalising itself.",
  },
  {
    n: "Governance as architecture",
    w: "Propose → approve → execute → audit is the physics of the system.",
    c: "Agent vendors sell autonomy. Retrofitting mandatory human gates reverses their pitch.",
  },
  {
    n: "Compounding continuity",
    w: "Every approved fact enriches the Spine; value compounds with tenure.",
    c: "Session-based tools reset by design. Continuity requires the other four moats first.",
  },
];
s.addText("MOAT", {
  x: 1.05,
  y: 2.18,
  w: 3.3,
  h: 0.22,
  fontFace: F.body,
  fontSize: 9,
  bold: true,
  charSpacing: 1.2,
  color: C.violet,
  margin: 0,
});
s.addText("WHAT IT IS", {
  x: 4.55,
  y: 2.18,
  w: 3.3,
  h: 0.22,
  fontFace: F.body,
  fontSize: 9,
  bold: true,
  charSpacing: 1.2,
  color: C.violet,
  margin: 0,
});
s.addText("WHY THEY CAN'T FOLLOW", {
  x: 8.15,
  y: 2.18,
  w: 4.2,
  h: 0.22,
  fontFace: F.body,
  fontSize: 9,
  bold: true,
  charSpacing: 1.2,
  color: C.violet,
  margin: 0,
});
moats.forEach((m, i) => {
  const y = 2.5 + i * 0.88;
  T.card(s, { x: 0.75, y, w: 11.8, h: 0.78, fill: i % 2 ? C.white : C.mist });
  s.addText(m.n, {
    x: 1.05,
    y: y + 0.05,
    w: 3.35,
    h: 0.68,
    fontFace: F.head,
    fontSize: 12.5,
    bold: true,
    color: C.ink,
    margin: 0,
    valign: "middle",
  });
  s.addText(m.w, {
    x: 4.55,
    y: y + 0.05,
    w: 3.45,
    h: 0.68,
    fontFace: F.body,
    fontSize: 10.5,
    color: C.slate,
    margin: 0,
    valign: "middle",
  });
  s.addText(m.c, {
    x: 8.15,
    y: y + 0.05,
    w: 4.2,
    h: 0.68,
    fontFace: F.body,
    fontSize: 10.5,
    color: C.navy,
    margin: 0,
    valign: "middle",
  });
});
T.foot(s, FOOT, "7");
s.addNotes(
  "The moats are not features — they are forks. Each requires a competitor to abandon the thing that currently makes them money."
);

// ── 8 · The two forks ───────────────────────────────────────────────────────
s = p.addSlide();
T.eyebrow(s, "The thesis");
T.title(s, "Two architectural forks define\nthe category.");
T.sub(
  s,
  "Every credible competitor sits on the wrong side of at least one — and crossing it costs them their business model.",
  { y: 2.05 }
);

const forks = [
  {
    tag: "Fork one",
    head: "Owned truth above the silo",
    body: "Truth belongs to the organisation, not to whichever vendor happens to store it.\n\nA silo vendor selling truth-above-the-silo cannibalises its own product. Salesforce's truth is Salesforce.",
  },
  {
    tag: "Fork two",
    head: "Mandatory approval",
    body: "Nothing consequential executes without a human approval token.\n\nAn engagement-economics AI vendor that gates its own memory degrades its core metric. An autonomy-pitch agent vendor that adds human gates reverses its pitch.",
  },
];
forks.forEach((f, i) => {
  T.textCard(s, {
    x: 0.75 + i * 6.0,
    y: 2.85,
    w: 5.6,
    h: 2.5,
    headSize: 18,
    headH: 0.4,
    bodySize: 12.5,
    ...f,
  });
});
T.card(s, { x: 0.75, y: 5.6, w: 11.8, h: 1.0, fill: C.ink, line: false });
s.addText(
  "“Nobody owns the layer where humans and AI actually do the work together, over truth the organisation owns. That layer is a new category, its switching costs compound daily, and the incumbents' business models forbid them from building it.”",
  {
    x: 1.15,
    y: 5.68,
    w: 11.0,
    h: 0.85,
    fontFace: F.body,
    fontSize: 12.5,
    italic: true,
    color: C.white,
    margin: 0,
    valign: "middle",
  }
);
T.foot(s, FOOT, "8");
s.addNotes(
  "This is the sentence an investor should be able to retell to their partnership without notes. If they can repeat this, the meeting worked."
);

// ── 9 · Why now ─────────────────────────────────────────────────────────────
s = p.addSlide();
T.eyebrow(s, "Why now");
T.title(s, "Three curves crossing, once.");
T.sub(
  s,
  "The window opens after trust in bolted-on AI collapsed, and closes when an incumbent restructures. We put that at 2025–2028.",
  { y: 1.78, h: 0.5 }
);

const curves = [
  {
    tag: "Economic",
    head: "The cost became measurable",
    body: "130+ SaaS apps per business. Hours per person per day reconstructing context. The tax on fragmented work is now a line item leaders can see.",
  },
  {
    tag: "Technical",
    head: "It became buildable",
    body: "MCP plus edge infrastructure made one workspace over many tools viable at 97%+ gross margin. Three years ago the unit economics did not work.",
  },
  {
    tag: "Institutional",
    head: "Governance became procurement",
    body: "76% of enterprises now require human oversight of AI. Our hard gate stopped being friction and became a requirement on the form.",
  },
];
curves.forEach((c, i) => {
  T.textCard(s, {
    x: 0.75 + i * 3.98,
    y: 2.6,
    w: 3.65,
    h: 2.35,
    headSize: 15.5,
    headH: 0.62,
    bodySize: 11.5,
    ...c,
  });
});
T.card(s, { x: 0.75, y: 5.2, w: 11.8, h: 1.25, fill: C.violetSoft, lineColor: "CFC6FF" });
s.addText("~80%", {
  x: 1.15,
  y: 5.35,
  w: 1.6,
  h: 0.95,
  fontFace: F.head,
  fontSize: 34,
  bold: true,
  color: C.violet,
  margin: 0,
  valign: "middle",
});
s.addText(
  "of AI adopters quietly demoted it to low-stakes work — they did not reject AI, they rejected the experience. Every other product fights for the enthusiast 20%. That market is crowded and already loyal.",
  {
    x: 2.95,
    y: 5.35,
    w: 9.3,
    h: 0.95,
    fontFace: F.body,
    fontSize: 13,
    color: C.navy,
    margin: 0,
    valign: "middle",
  }
);
T.foot(s, "Market context: see Commercial OS 06 — Market Analysis. Not our own measurement.", "9");
s.addNotes(
  "Be precise that these are market figures with named sources, not our telemetry. Investors check."
);

// ── 10 · Business model ─────────────────────────────────────────────────────
s = p.addSlide();
T.eyebrow(s, "Business model");
T.title(s, "Per seat — and a seat is a\nhuman + Twin pair.");
T.sub(
  s,
  "We never price the Twin separately. Pricing the AI as an add-on would contradict the category: this is collaboration, not a feature.",
  { y: 2.05, h: 0.5 }
);

const tiers = [
  {
    name: "Starter",
    price: "$19",
    pos: "See your truth",
    rows: ["1 department", "Workbench + signals", "Audit log", "Self-serve"],
  },
  {
    name: "Growth",
    price: "$59",
    pos: "Work with your Twin",
    rows: [
      "3 departments",
      "Twin observes, prepares, suggests",
      "Approvals + audit",
      "Self-serve + assisted",
    ],
  },
  {
    name: "Command",
    price: "$119",
    pos: "Govern the work",
    rows: [
      "Unlimited departments",
      "Full grammar + governed execution",
      "Full lifecycle + TruthLayer",
      "Sales-assisted",
    ],
    hero: true,
  },
  {
    name: "Enterprise",
    price: "Custom",
    pos: "Continuity at scale",
    rows: [
      "Unlimited + custom",
      "+ policy customisation",
      "SSO/SCIM, DPA, SLA",
      "Sales-led, 15-seat min",
    ],
  },
];
tiers.forEach((t, i) => {
  const x = 0.75 + i * 3.0;
  const hero = t.hero;
  T.card(s, {
    x,
    y: 2.75,
    w: 2.75,
    h: 3.0,
    fill: hero ? C.ink : C.mist,
    line: !hero,
    lineColor: C.line,
  });
  s.addText(t.name.toUpperCase(), {
    x: x + 0.26,
    y: 2.95,
    w: 2.25,
    h: 0.24,
    fontFace: F.body,
    fontSize: 9.5,
    bold: true,
    charSpacing: 1.3,
    color: hero ? C.violet : C.slate,
    margin: 0,
    valign: "middle",
  });
  s.addText(t.price, {
    x: x + 0.26,
    y: 3.24,
    w: 2.25,
    h: 0.62,
    fontFace: F.head,
    fontSize: 30,
    bold: true,
    color: hero ? C.white : C.ink,
    margin: 0,
    valign: "middle",
  });
  s.addText(t.pos, {
    x: x + 0.26,
    y: 3.88,
    w: 2.25,
    h: 0.28,
    fontFace: F.body,
    fontSize: 11,
    italic: true,
    color: hero ? C.ice : C.violet,
    margin: 0,
    valign: "middle",
  });
  s.addText(
    t.rows.map((r, j) => ({
      text: r,
      options: { bullet: true, breakLine: j < t.rows.length - 1 },
    })),
    {
      x: x + 0.26,
      y: 4.3,
      w: 2.28,
      h: 1.35,
      fontFace: F.body,
      fontSize: 10,
      color: hero ? C.ice : C.slate,
      margin: 0,
      valign: "top",
      paraSpaceAfter: 4,
    }
  );
});
s.addText(
  "Per seat / month, annual billing (monthly +20%). India ₹499 / ₹1,499 / ₹2,999 and UAE/GCC $12 / $39 / $79 activate with those market launches.",
  {
    x: 0.75,
    y: 5.9,
    w: 11.8,
    h: 0.3,
    fontFace: F.body,
    fontSize: 10.5,
    color: C.slate,
    margin: 0,
    valign: "middle",
  }
);
T.card(s, { x: 0.75, y: 6.25, w: 11.8, h: 0.55, fill: C.violetSoft, lineColor: "CFC6FF" });
s.addText(
  "Land 15 × Growth ≈ $10.6K ACV   ·   Core 20 × Command ≈ $28.6K ACV   ·   Enterprise 100+ ≈ $150K+ ACV   ·   97%+ gross margin (COGS $0.55–2.10/seat)",
  {
    x: 1.05,
    y: 6.28,
    w: 11.2,
    h: 0.5,
    fontFace: F.body,
    fontSize: 11.5,
    bold: true,
    color: C.navy,
    margin: 0,
    valign: "middle",
  }
);
s.addNotes(
  "Command is the target tier — teams with real governance pain and budget authority. Expansion is architectural: seats grow by department on the same Spine, so NRR is designed in rather than negotiated in."
);

// ── 11 · GTM ────────────────────────────────────────────────────────────────
s = p.addSlide();
T.eyebrow(s, "Go to market");
T.title(s, "Category-led, activation-assisted,\nproof-gated.");
T.sub(
  s,
  "The category is broad. The first motions stay narrow enough to prove — selected by operational pain and connected-system readiness, never by declaring one department to be the product.",
  { y: 2.05, h: 0.6 }
);
T.flow(
  s,
  [
    { h: "Create demand", b: "For the category and its operational-continuity outcome." },
    {
      h: "Qualify",
      b: "A concrete cross-system problem with executive, operator and control champions.",
    },
    { h: "Activate", b: "A bounded ecosystem and one or more role-appropriate Workbenches." },
    { h: "Prove", b: "Evidence → proposal → approval → execution → receipt." },
    { h: "Expand", b: "More capabilities, Workbenches and connected systems on the same Spine." },
  ],
  { y: 3.0, h: 1.7 }
);
T.card(s, { x: 0.75, y: 5.05, w: 5.75, h: 1.35, fill: C.mist });
s.addText("North-star metric", {
  x: 1.05,
  y: 5.2,
  w: 5.1,
  h: 0.26,
  fontFace: F.body,
  fontSize: 9.5,
  bold: true,
  charSpacing: 1.2,
  color: C.violet,
  margin: 0,
});
s.addText("Time to first approved governed outcome for an activated organisation.", {
  x: 1.05,
  y: 5.5,
  w: 5.15,
  h: 0.75,
  fontFace: F.head,
  fontSize: 14.5,
  bold: true,
  color: C.ink,
  margin: 0,
  valign: "top",
});
T.card(s, { x: 6.8, y: 5.05, w: 5.75, h: 1.35, fill: C.mist });
s.addText("Founder–market fit is the channel", {
  x: 7.1,
  y: 5.2,
  w: 5.1,
  h: 0.26,
  fontFace: F.body,
  fontSize: 9.5,
  bold: true,
  charSpacing: 1.2,
  color: C.violet,
  margin: 0,
});
s.addText(
  "Enterprise integration architect who then lived the fragmentation as a CSM. Built the spine that saved an $8M account before building it as a product.",
  {
    x: 7.1,
    y: 5.5,
    w: 5.15,
    h: 0.8,
    fontFace: F.body,
    fontSize: 11.5,
    color: C.slate,
    margin: 0,
    valign: "top",
  }
);
T.foot(s, FOOT, "11");
s.addNotes(
  "Customer Success is one proof path among twelve Workbenches — say this explicitly if asked. It is not the wedge that defines the company."
);

// ── 12 · Where we are ───────────────────────────────────────────────────────
s = p.addSlide();
T.eyebrow(s, "Where we are");
T.title(s, "Pre-launch. Design-partner program.\nStated plainly.");
T.sub(
  s,
  "At this stage the architecture is the traction — and the demo is the proof, because the approval gate and the refusal are live.",
  { y: 2.05 }
);

const stateCards = [
  {
    tag: "Built",
    head: "Architecture frozen",
    body: "Platform lock declared. Kernel terms, runtime sequence, and the governance gate are canon — not a roadmap slide.",
    accent: C.green,
  },
  {
    tag: "Built",
    head: "The gate works",
    body: "The Twin structurally cannot write operational truth or execute without an approval token. This is demonstrable live.",
  },
  {
    tag: "Gated",
    head: "Technical rollout",
    body: "Recorded No-Go pending registry authorisation, warning-free configuration and strict test/production isolation. Deliberate discipline, dated evidence.",
  },
];
stateCards.forEach((c, i) => {
  T.textCard(s, {
    x: 0.75 + i * 3.98,
    y: 2.75,
    w: 3.65,
    h: 2.0,
    headSize: 15,
    headH: 0.34,
    bodySize: 11.5,
    ...c,
  });
});
T.card(s, { x: 0.75, y: 5.0, w: 11.8, h: 1.45, fill: C.mist });
s.addText("Fill at time of telling — never estimated", {
  x: 1.05,
  y: 5.12,
  w: 11.1,
  h: 0.26,
  fontFace: F.body,
  fontSize: 9.5,
  bold: true,
  charSpacing: 1.2,
  color: C.violet,
  margin: 0,
});
const kpis = [
  { v: "[n]/8", l: "design partners" },
  { v: "[n]", l: "paying" },
  { v: "[x%]", l: "activation" },
  { v: "[n]", l: "documented catches" },
  { v: "[n]", l: "pipeline accounts" },
];
kpis.forEach((k, i) => {
  const x = 1.05 + i * 2.28;
  s.addText(k.v, {
    x,
    y: 5.42,
    w: 2.1,
    h: 0.5,
    fontFace: F.head,
    fontSize: 25,
    bold: true,
    color: C.ink,
    margin: 0,
    valign: "middle",
  });
  s.addText(k.l, {
    x,
    y: 5.92,
    w: 2.1,
    h: 0.36,
    fontFace: F.body,
    fontSize: 10.5,
    color: C.slate,
    margin: 0,
    valign: "top",
  });
});
T.foot(
  s,
  "Claims register: no connector counts, benchmarks, logos or certifications until independently evidenced.",
  "12"
);
s.addNotes(
  "Do not soften the No-Go. Investors reward a founder who shows a dated gate record over one who claims readiness. The discipline IS the diligence answer."
);

// ── 13 · Use of funds ───────────────────────────────────────────────────────
s = p.addSlide();
T.eyebrow(s, "The ask");
T.title(s, "Seed $750K – $1.2M");
T.sub(s, "What it buys: launch, 25 customers, ~$1M ARR run-rate trajectory, Series A metrics.", {
  y: 1.78,
});

const funds = [
  { pct: "45%", label: "Engineering", d: "Spine hardening, connectors, SOC 2" },
  { pct: "25%", label: "Go to market", d: "Founder-led scale, design-partner conversion" },
  { pct: "15%", label: "Infrastructure", d: "Edge runtime, isolation, observability" },
  { pct: "10%", label: "Operations", d: "Finance, legal, compliance" },
  { pct: "5%", label: "Reserve", d: "Unallocated contingency" },
];
funds.forEach((f, i) => {
  const y = 2.5 + i * 0.82;
  T.card(s, {
    x: 0.75,
    y,
    w: 7.3,
    h: 0.72,
    fill: i === 0 ? C.violetSoft : C.mist,
    lineColor: i === 0 ? "CFC6FF" : C.line,
  });
  s.addText(f.pct, {
    x: 1.05,
    y: y + 0.04,
    w: 0.95,
    h: 0.64,
    fontFace: F.head,
    fontSize: 18,
    bold: true,
    color: C.violet,
    margin: 0,
    valign: "middle",
  });
  s.addText(f.label, {
    x: 2.1,
    y: y + 0.04,
    w: 2.2,
    h: 0.64,
    fontFace: F.head,
    fontSize: 13.5,
    bold: true,
    color: C.ink,
    margin: 0,
    valign: "middle",
  });
  s.addText(f.d, {
    x: 4.35,
    y: y + 0.04,
    w: 3.5,
    h: 0.64,
    fontFace: F.body,
    fontSize: 11,
    color: C.slate,
    margin: 0,
    valign: "middle",
  });
});
T.card(s, { x: 8.35, y: 2.5, w: 4.2, h: 3.94, fill: C.ink, line: false });
s.addText("SEED HIRES", {
  x: 8.68,
  y: 2.75,
  w: 3.5,
  h: 0.24,
  fontFace: F.body,
  fontSize: 9.5,
  bold: true,
  charSpacing: 1.3,
  color: C.violet,
  margin: 0,
});
s.addText(
  [
    { text: "2 engineers", options: { bullet: true, breakLine: true } },
    {
      text: "Founding AE — at repeatability, not before",
      options: { bullet: true, breakLine: true },
    },
    { text: "CS #1 — at 15 customers", options: { bullet: true, breakLine: false } },
  ],
  {
    x: 8.68,
    y: 3.1,
    w: 3.6,
    h: 1.3,
    fontFace: F.body,
    fontSize: 12,
    color: C.ice,
    margin: 0,
    valign: "top",
    paraSpaceAfter: 7,
  }
);
s.addText("Hires are gated by milestone and named in the plan — not by capital arriving.", {
  x: 8.68,
  y: 4.55,
  w: 3.6,
  h: 0.75,
  fontFace: F.body,
  fontSize: 11,
  italic: true,
  color: "8E97BE",
  margin: 0,
  valign: "top",
});
s.addText("Solo technical founder with the two-sided credential this problem demands.", {
  x: 8.68,
  y: 5.45,
  w: 3.6,
  h: 0.8,
  fontFace: F.head,
  fontSize: 13,
  bold: true,
  color: C.white,
  margin: 0,
  valign: "top",
});
T.foot(s, FOOT, "13");
s.addNotes(
  "Pre-answer the pushbacks: 'Microsoft will do this' → the two forks. 'Why won't OpenAI's memory win?' → org-owned truth is precisely what a model vendor cannot credibly offer. 'Solo founder' → the two-sided credential is rare and the operating discipline is visible."
);

// ── 14 · Close ──────────────────────────────────────────────────────────────
s = p.addSlide();
T.darkBg(s);
s.addText("THE NEW BEGINNING", {
  x: 0.85,
  y: 1.6,
  w: 7.6,
  h: 0.3,
  fontFace: F.body,
  fontSize: 11.5,
  bold: true,
  charSpacing: 3,
  color: C.violet,
  margin: 0,
  valign: "middle",
});
s.addText("Truth you own.\nAI you rent.\nApproval in between.", {
  x: 0.85,
  y: 2.15,
  w: 7.6,
  h: 2.3,
  fontFace: F.head,
  fontSize: 38,
  bold: true,
  color: C.white,
  margin: 0,
  valign: "top",
  lineSpacingMultiple: 1.08,
});
s.addText(
  "“He wants to rent the raw intelligence of AI. He demands to own the execution, the memory, and the results.”",
  {
    x: 0.85,
    y: 4.75,
    w: 7.4,
    h: 0.75,
    fontFace: F.body,
    fontSize: 14,
    italic: true,
    color: C.ice,
    margin: 0,
    valign: "top",
  }
);
s.addText("Nirmal Prince J  ·  Founder & CEO  ·  integratewise.ai", {
  x: 0.85,
  y: 5.95,
  w: 7.6,
  h: 0.3,
  fontFace: F.body,
  fontSize: 12,
  color: C.ice,
  margin: 0,
  valign: "middle",
});
s.addNotes(
  "Close and stop talking. The question to leave in the room: 'How many of you know someone who quietly stopped trusting AI with anything real?' That is the person this is built for."
);

p.writeFile({ fileName: "IntegrateWise-Investor-Deck.pptx" }).then(() =>
  console.log("investor ok")
);
