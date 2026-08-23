const pptxgen = require("pptxgenjs");
const T = require("./theme.js");
const { C, F } = T;

const p = T.deck(pptxgen);
p.author = "IntegrateWise";
p.title = "IntegrateWise — Design Partner Deck";

const FOOT = "IntegrateWise · Design Partner Program";

// ── 1 · Title ───────────────────────────────────────────────────────────────
let s = p.addSlide();
T.darkBg(s);
s.addText("INTEGRATEWISE", {
  x: 0.85,
  y: 1.55,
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
s.addText("Your AI already knows\nlanguage. Now let it\nknow your business.", {
  x: 0.85,
  y: 2.05,
  w: 7.8,
  h: 2.5,
  fontFace: F.head,
  fontSize: 38,
  bold: true,
  color: C.white,
  margin: 0,
  valign: "top",
  lineSpacingMultiple: 1.06,
});
s.addText(
  "One workbench for your role. One place your organisation's truth actually lives. And a Twin that prepares the work but never acts without you.",
  {
    x: 0.85,
    y: 4.72,
    w: 7.4,
    h: 0.85,
    fontFace: F.body,
    fontSize: 14.5,
    color: C.ice,
    margin: 0,
    valign: "top",
    lineSpacingMultiple: 1.15,
  }
);
s.addText("Design Partner Program  ·  2026 cohort  ·  integratewise.ai", {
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
  "Partner conversation, not a pitch. Goal of the meeting: agree one concrete cross-system problem worth proving in 30 days."
);

// ── 2 · Monday morning ──────────────────────────────────────────────────────
s = p.addSlide();
T.eyebrow(s, "Your Monday morning, today");
T.title(s, "You are the integration layer.");
T.sub(
  s,
  "Not by choice — by architecture. Nothing in your stack was built to hand context to the next thing.",
  { y: 1.78 }
);

const day = [
  {
    t: "8:55",
    h: "Eight tabs to understand one account",
    b: "CRM, tickets, email, docs, the spreadsheet someone maintains by hand.",
  },
  {
    t: "10:20",
    h: "Re-briefing the AI, again",
    b: "Everything you explained yesterday is gone. You paste context before you can ask anything.",
  },
  {
    t: "14:00",
    h: "Copy, paste, reformat",
    b: "Moving the same fact between three systems because none of them agree on it.",
  },
  {
    t: "17:30",
    h: "The thing you should have caught",
    b: "A signal was there all week. It was in a system nobody had open.",
  },
];
day.forEach((d, i) => {
  const y = 2.42 + i * 0.99;
  T.card(s, { x: 0.75, y, w: 11.8, h: 0.9, fill: i % 2 ? C.white : C.mist });
  s.addText(d.t, {
    x: 1.05,
    y: y + 0.06,
    w: 1.1,
    h: 0.78,
    fontFace: F.head,
    fontSize: 17,
    bold: true,
    color: C.violet,
    margin: 0,
    valign: "middle",
  });
  s.addText(d.h, {
    x: 2.25,
    y: y + 0.06,
    w: 4.6,
    h: 0.78,
    fontFace: F.head,
    fontSize: 14,
    bold: true,
    color: C.ink,
    margin: 0,
    valign: "middle",
  });
  s.addText(d.b, {
    x: 7.0,
    y: y + 0.06,
    w: 5.3,
    h: 0.78,
    fontFace: F.body,
    fontSize: 11.5,
    color: C.slate,
    margin: 0,
    valign: "middle",
  });
});
T.sub(
  s,
  "None of this is a discipline problem. It is what happens when no system owns the whole picture.",
  { y: 6.45, fontSize: 12.5, italic: true, color: C.navy }
);
T.foot(s, FOOT, "2");
s.addNotes(
  "Ask them to correct these four moments with their own. The specifics they give you are the activation scope."
);

// ── 3 · What it is ──────────────────────────────────────────────────────────
s = p.addSlide();
T.eyebrow(s, "What IntegrateWise is");
T.title(s, "One workbench, over one\nsource of truth, with a Twin on it.");
T.sub(s, "Your tools stay exactly where they are. What changes is where the work happens.", {
  y: 2.05,
});

const what = [
  {
    tag: "The Spine",
    head: "Your organisation's truth",
    body: "Every connected system feeds one canonical picture — with a source recorded on every fact, so you can always ask where a number came from.",
  },
  {
    tag: "The Workbench",
    head: "One surface, composed for your role",
    body: "Not a dashboard that shows work. A surface where work happens: current context, what needs you, and the capabilities to act — all in one place.",
  },
  {
    tag: "The Twin",
    head: "Prepares. Proposes. Waits.",
    body: "It shares your workbench, so it already has the context. It notices what changed, drafts the hard part, and shows you evidence. It does not act.",
  },
];
what.forEach((w, i) => {
  T.textCard(s, {
    x: 0.75 + i * 3.98,
    y: 2.85,
    w: 3.65,
    h: 2.55,
    headSize: 15.5,
    headH: 0.62,
    bodySize: 12,
    ...w,
  });
});
T.card(s, { x: 0.75, y: 5.68, w: 11.8, h: 0.85, fill: C.ink, line: false });
s.addText("Truth you own.  ·  AI you rent.  ·  Approval in between.", {
  x: 1.1,
  y: 5.75,
  w: 11.1,
  h: 0.7,
  fontFace: F.head,
  fontSize: 16,
  bold: true,
  color: C.white,
  margin: 0,
  valign: "middle",
});
T.foot(s, FOOT, "3");
s.addNotes(
  "Three nouns. If they remember nothing else: Spine, Workbench, Twin. Resist adding a fourth."
);

// ── 4 · The four controls ───────────────────────────────────────────────────
s = p.addSlide();
T.eyebrow(s, "How you stay in control");
T.title(s, "Four buttons. That is the\nwhole control surface.");
T.sub(
  s,
  "The Twin is silent by default — it would rather say nothing than say something low-value. It surfaces when there is material reason, or when you call it.",
  { y: 2.05, h: 0.6 }
);

const ctrl = [
  {
    k: "Observe",
    h: "Store in Spine",
    b: "Something you know becomes something the organisation knows.",
  },
  {
    k: "Orient",
    h: "Ask Your Twin",
    b: "Understand the work in front of you, grounded in real data.",
  },
  { k: "Decide", h: "Assign Your Twin", b: "Hand it a task. It prepares the whole thing." },
  {
    k: "Act",
    h: "Approve Twin's Action",
    b: "You review the evidence and authorise. Only then does anything happen.",
  },
];
ctrl.forEach((c, i) => {
  const x = 0.75 + i * 3.0;
  const hero = i === 3;
  T.card(s, {
    x,
    y: 3.0,
    w: 2.75,
    h: 2.4,
    fill: hero ? C.violetSoft : C.mist,
    lineColor: hero ? "CFC6FF" : C.line,
  });
  s.addText(c.k.toUpperCase(), {
    x: x + 0.28,
    y: 3.22,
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
    y: 3.58,
    w: 2.25,
    h: 0.78,
    fontFace: F.head,
    fontSize: 15.5,
    bold: true,
    color: C.ink,
    margin: 0,
    valign: "top",
  });
  s.addText(c.b, {
    x: x + 0.28,
    y: 4.42,
    w: 2.25,
    h: 0.85,
    fontFace: F.body,
    fontSize: 11,
    color: C.slate,
    margin: 0,
    valign: "top",
    lineSpacingMultiple: 1.1,
  });
});
T.card(s, { x: 0.75, y: 5.72, w: 11.8, h: 0.85, fill: C.ink, line: false });
s.addText(
  "No approval token, no external change. That is not a setting we ship turned on — the platform cannot execute without it.",
  {
    x: 1.1,
    y: 5.79,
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
T.foot(s, FOOT, "4");
s.addNotes(
  "Demo the refusal, not just the approval. Watching the system decline to act without a token is what converts sceptics."
);

// ── 5 · Activation ──────────────────────────────────────────────────────────
s = p.addSlide();
T.eyebrow(s, "Getting started");
T.title(s, "Five steps to your first\ngoverned outcome.");
T.sub(s, "Guided, bounded, and reversible. We scope to one real problem — not a full rollout.", {
  y: 2.05,
});
T.flow(
  s,
  [
    {
      h: "Set context",
      b: "Organisation, role, goals and access, so the Workbench can be composed for real work.",
    },
    {
      h: "Connect & scope",
      b: "Establish a supported connection. You see the exact data scope, and test it before activation.",
    },
    {
      h: "Watch it land",
      b: "Connected data moves through the governed pipeline into the Spine — with health and quality visible.",
    },
    {
      h: "Open your Workbench",
      b: "One surface with current context, the work that matters, and the capabilities for your role.",
    },
    {
      h: "Approve one action",
      b: "See the proposal, the evidence, your approval, the execution — and the receipt.",
    },
  ],
  { y: 2.85, h: 2.0 }
);
T.card(s, { x: 0.75, y: 5.15, w: 11.8, h: 1.3, fill: C.violetSoft, lineColor: "CFC6FF" });
s.addText("What we measure together", {
  x: 1.1,
  y: 5.3,
  w: 11.1,
  h: 0.26,
  fontFace: F.body,
  fontSize: 9.5,
  bold: true,
  charSpacing: 1.2,
  color: C.violet,
  margin: 0,
});
s.addText(
  "Time to first approved governed outcome — the single number that tells us whether this is working for you. Everything else is secondary.",
  {
    x: 1.1,
    y: 5.6,
    w: 11.0,
    h: 0.72,
    fontFace: F.head,
    fontSize: 15,
    bold: true,
    color: C.navy,
    margin: 0,
    valign: "top",
  }
);
T.foot(s, FOOT, "5");
s.addNotes(
  "Set the expectation that this is guided. Self-serve exists only where the journey is genuinely supported today — do not oversell it."
);

// ── 6 · What changes ────────────────────────────────────────────────────────
s = p.addSlide();
T.eyebrow(s, "What actually changes");
T.title(s, "Before and after, in your terms.");

s.addText("TODAY", {
  x: 1.05,
  y: 1.9,
  w: 5.0,
  h: 0.26,
  fontFace: F.body,
  fontSize: 9.5,
  bold: true,
  charSpacing: 1.3,
  color: C.red,
  margin: 0,
});
s.addText("WITH INTEGRATEWISE", {
  x: 7.05,
  y: 1.9,
  w: 5.0,
  h: 0.26,
  fontFace: F.body,
  fontSize: 9.5,
  bold: true,
  charSpacing: 1.3,
  color: C.green,
  margin: 0,
});
const ba = [
  ["You re-explain context every session", "The Twin already has it — it shares your workbench"],
  ["Numbers disagree across three systems", "One canonical picture, with a source on every fact"],
  [
    "The AI stops halfway through a task",
    "Approved intent runs to completion and returns a receipt",
  ],
  ["You are the bridge between tools", "Capabilities are connected and policy-bound"],
  [
    "Nobody can reconstruct why a decision was made",
    "Every approval, evidence trail and outcome is recorded",
  ],
];
ba.forEach((row, i) => {
  const y = 2.25 + i * 0.86;
  T.card(s, { x: 0.75, y, w: 5.7, h: 0.74, fill: C.mist });
  s.addText(row[0], {
    x: 1.05,
    y: y + 0.04,
    w: 5.15,
    h: 0.66,
    fontFace: F.body,
    fontSize: 12,
    color: C.slate,
    margin: 0,
    valign: "middle",
  });
  T.card(s, { x: 6.85, y, w: 5.7, h: 0.74, fill: C.violetSoft, lineColor: "CFC6FF" });
  s.addText(row[1], {
    x: 7.15,
    y: y + 0.04,
    w: 5.15,
    h: 0.66,
    fontFace: F.body,
    fontSize: 12,
    bold: true,
    color: C.navy,
    margin: 0,
    valign: "middle",
  });
});
T.foot(s, FOOT, "6");
s.addNotes(
  "Have them rank these five by which hurts most. That ranking becomes the order we activate in."
);

// ── 7 · Trust ───────────────────────────────────────────────────────────────
s = p.addSlide();
s.background = { color: C.ink };
T.eyebrow(s, "Your data, your rules");
T.title(s, "The controls are architectural,\nnot promises in a policy document.", {
  color: C.white,
});

const trust = [
  {
    h: "The AI cannot write truth",
    b: "The Twin proposes; a person approves; only then does anything become organisational knowledge. This is structural — no prompt can talk it out of the gate.",
  },
  {
    h: "Provenance on every fact",
    b: "Any number on your workbench can be traced to the system and field it came from, and when it last changed.",
  },
  {
    h: "Complete audit lifecycle",
    b: "Who proposed, what evidence, who approved, when it ran, what changed. Reconstructable after the fact.",
  },
  {
    h: "Your truth is exportable",
    b: "The switching cost we want is the value of accumulated verified memory — earned, not imposed by locking your data in.",
  },
];
trust.forEach((t, i) => {
  const x = 0.75 + (i % 2) * 6.0;
  const y = 2.55 + Math.floor(i / 2) * 1.95;
  s.addShape("roundRect", {
    x,
    y,
    w: 5.6,
    h: 1.75,
    rectRadius: 0.09,
    fill: { color: C.navy },
    line: { type: "none" },
  });
  T.marker(s, x + 0.28, y + 0.3);
  s.addText(t.h, {
    x: x + 0.5,
    y: y + 0.2,
    w: 4.9,
    h: 0.32,
    fontFace: F.head,
    fontSize: 15,
    bold: true,
    color: C.white,
    margin: 0,
    valign: "middle",
  });
  s.addText(t.b, {
    x: x + 0.28,
    y: y + 0.62,
    w: 5.05,
    h: 1.0,
    fontFace: F.body,
    fontSize: 11.5,
    color: C.ice,
    margin: 0,
    valign: "top",
    lineSpacingMultiple: 1.12,
  });
});
s.addText(
  "Security and compliance documentation is provided under NDA and reflects current, evidenced posture — we do not claim certifications we do not hold.",
  {
    x: 0.75,
    y: 6.6,
    w: 11.8,
    h: 0.3,
    fontFace: F.body,
    fontSize: 10,
    italic: true,
    color: "8E97BE",
    margin: 0,
    valign: "middle",
  }
);
s.addNotes(
  "If asked about SOC 2: it is funded in the seed plan and not yet held. Say so directly — partners at this stage reward accuracy over optimism."
);

// ── 8 · Pricing ─────────────────────────────────────────────────────────────
s = p.addSlide();
T.eyebrow(s, "Pricing");
T.title(s, "Per seat — and a seat is\na person and their Twin.");
T.sub(
  s,
  "We never price the Twin separately. Tiers follow the trust journey: see your truth, then work with your Twin, then govern the work.",
  { y: 2.05, h: 0.55 }
);

const tiers = [
  {
    name: "Starter",
    price: "$19",
    pos: "See your truth",
    rows: ["1 department", "3 connectors", "Workbench + signals", "Audit log"],
  },
  {
    name: "Growth",
    price: "$59",
    pos: "Work with your Twin",
    rows: [
      "3 departments",
      "10 connectors",
      "Twin observes, prepares, suggests",
      "Approvals + audit",
    ],
    hero: true,
  },
  {
    name: "Command",
    price: "$119",
    pos: "Govern the work",
    rows: [
      "Unlimited departments",
      "25+ connectors",
      "Propose + governed execution",
      "Full lifecycle + TruthLayer",
    ],
  },
  {
    name: "Enterprise",
    price: "Custom",
    pos: "Continuity at scale",
    rows: [
      "Unlimited + custom",
      "Custom connectors",
      "+ policy customisation",
      "SSO/SCIM, DPA, SLA 99.9%",
    ],
  },
];
tiers.forEach((t, i) => {
  const x = 0.75 + i * 3.0;
  const hero = t.hero;
  T.card(s, {
    x,
    y: 2.8,
    w: 2.75,
    h: 2.95,
    fill: hero ? C.ink : C.mist,
    line: !hero,
    lineColor: C.line,
  });
  s.addText(t.name.toUpperCase(), {
    x: x + 0.26,
    y: 3.0,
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
    y: 3.28,
    w: 2.25,
    h: 0.6,
    fontFace: F.head,
    fontSize: 29,
    bold: true,
    color: hero ? C.white : C.ink,
    margin: 0,
    valign: "middle",
  });
  s.addText(t.pos, {
    x: x + 0.26,
    y: 3.9,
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
  "Per seat / month on annual billing; monthly is +20%. India ₹499 / ₹1,499 / ₹2,999 per seat/month at that market's launch.",
  {
    x: 0.75,
    y: 5.88,
    w: 11.8,
    h: 0.3,
    fontFace: F.body,
    fontSize: 10.5,
    color: C.slate,
    margin: 0,
    valign: "middle",
  }
);
T.card(s, { x: 0.75, y: 6.22, w: 11.8, h: 0.55, fill: C.violetSoft, lineColor: "CFC6FF" });
s.addText(
  "2026 design partners: 50% off year one, converting to 20% off year two. In exchange: named logo and case-study rights.",
  {
    x: 1.05,
    y: 6.25,
    w: 11.2,
    h: 0.5,
    fontFace: F.body,
    fontSize: 12,
    bold: true,
    color: C.navy,
    margin: 0,
    valign: "middle",
  }
);
s.addNotes(
  "The discount is real but the exchange is the point: we need permission to name you and publish the outcome. Say that plainly up front."
);

// ── 9 · The partnership ─────────────────────────────────────────────────────
s = p.addSlide();
T.eyebrow(s, "The design partnership");
T.title(s, "What each side commits to.");
T.sub(
  s,
  "Eight partners in the 2026 cohort. Small on purpose — this only works if we are genuinely close to your work.",
  { y: 1.78 }
);

T.card(s, { x: 0.75, y: 2.5, w: 5.7, h: 3.1, fill: C.mist });
s.addText("WE COMMIT", {
  x: 1.05,
  y: 2.72,
  w: 5.1,
  h: 0.26,
  fontFace: F.body,
  fontSize: 9.5,
  bold: true,
  charSpacing: 1.3,
  color: C.violet,
  margin: 0,
});
s.addText(
  [
    {
      text: "Guided activation of a bounded scope — not a rollout you have to staff",
      options: { bullet: true, breakLine: true },
    },
    {
      text: "Direct founder access throughout the engagement",
      options: { bullet: true, breakLine: true },
    },
    {
      text: "Your operational problems shape the roadmap ahead of general demand",
      options: { bullet: true, breakLine: true },
    },
    { text: "50% off year one, 20% off year two", options: { bullet: true, breakLine: true } },
    {
      text: "Honest status at all times — including what is not ready",
      options: { bullet: true, breakLine: false },
    },
  ],
  {
    x: 1.05,
    y: 3.08,
    w: 5.15,
    h: 2.7,
    fontFace: F.body,
    fontSize: 12,
    color: C.slate,
    margin: 0,
    valign: "top",
    paraSpaceAfter: 9,
  }
);

T.card(s, { x: 6.85, y: 2.5, w: 5.7, h: 3.1, fill: C.ink, line: false });
s.addText("YOU COMMIT", {
  x: 7.15,
  y: 2.72,
  w: 5.1,
  h: 0.26,
  fontFace: F.body,
  fontSize: 9.5,
  bold: true,
  charSpacing: 1.3,
  color: C.violet,
  margin: 0,
});
s.addText(
  [
    {
      text: "One named operational problem worth solving, with a real owner",
      options: { bullet: true, breakLine: true },
    },
    {
      text: "Access to the connected systems that problem depends on",
      options: { bullet: true, breakLine: true },
    },
    {
      text: "A weekly working session during activation",
      options: { bullet: true, breakLine: true },
    },
    {
      text: "Named logo and case-study rights on a verified outcome",
      options: { bullet: true, breakLine: true },
    },
    {
      text: "Candid feedback, especially the unflattering kind",
      options: { bullet: true, breakLine: false },
    },
  ],
  {
    x: 7.15,
    y: 3.08,
    w: 5.15,
    h: 2.7,
    fontFace: F.body,
    fontSize: 12,
    color: C.ice,
    margin: 0,
    valign: "top",
    paraSpaceAfter: 9,
  }
);

T.sub(
  s,
  "We are pre-launch. You are not buying finished software — you are shaping what it becomes, at a price that reflects that.",
  { y: 5.85, fontSize: 12.5, italic: true, color: C.navy, h: 0.4 }
);
T.foot(s, FOOT, "9");
s.addNotes(
  "The asymmetry is deliberate. If they will not commit an owner and a weekly session, they are not a design partner — they are a prospect, and should be treated as one."
);

// ── 10 · Where we are ───────────────────────────────────────────────────────
s = p.addSlide();
T.eyebrow(s, "Where we are, honestly");
T.title(s, "Pre-launch. Here is exactly\nwhat that means.");
T.sub(
  s,
  "You will get an accurate picture from us at every stage, including the parts that are not finished.",
  { y: 2.05 }
);

const state = [
  {
    tag: "Ready",
    head: "The architecture",
    body: "Frozen and documented. Kernel concepts, the runtime path, and the governance gate are settled — not still being decided.",
    accent: C.green,
  },
  {
    tag: "Ready",
    head: "The approval gate",
    body: "Demonstrable live today. The Twin structurally cannot write operational truth or execute without your approval token.",
    accent: C.green,
  },
  {
    tag: "In progress",
    head: "Release hardening",
    body: "Environment isolation, configuration cleanliness and registry authorisation are gated with dated evidence. We do not ship past a failed gate.",
    accent: C.amber,
  },
];
state.forEach((c, i) => {
  T.textCard(s, {
    x: 0.75 + i * 3.98,
    y: 2.85,
    w: 3.65,
    h: 2.35,
    headSize: 15.5,
    headH: 0.36,
    bodySize: 11.5,
    ...c,
  });
});
T.card(s, { x: 0.75, y: 5.45, w: 11.8, h: 1.0, fill: C.violetSoft, lineColor: "CFC6FF" });
s.addText(
  "At this stage the working system is the evidence. If a claim is not something we can show you on a screen, we will not make it.",
  {
    x: 1.15,
    y: 5.52,
    w: 11.0,
    h: 0.85,
    fontFace: F.head,
    fontSize: 15,
    bold: true,
    color: C.navy,
    margin: 0,
    valign: "middle",
  }
);
T.foot(s, FOOT, "10");
s.addNotes(
  "Do not pad this slide with connector counts or benchmarks. The honesty is the differentiator with a design partner — it is why they trust the rest."
);

// ── 11 · Next step ──────────────────────────────────────────────────────────
s = p.addSlide();
T.eyebrow(s, "Next step");
T.title(s, "One problem. Thirty days.\nOne approved outcome.");
T.sub(s, "We do not need a platform decision from you today. We need one problem worth proving.", {
  y: 2.05,
});
T.flow(
  s,
  [
    {
      h: "This week",
      b: "Pick the problem and name the owner. Confirm which connected systems it touches.",
    },
    {
      h: "Week one",
      b: "Scope and connect. You see and approve the exact data scope before anything activates.",
    },
    {
      h: "Weeks two–three",
      b: "Your Workbench composed for the role, working against your real data.",
    },
    {
      h: "Week four",
      b: "One governed outcome end to end — proposal, evidence, approval, execution, receipt.",
    },
  ],
  { y: 2.9, h: 1.9 }
);
T.card(s, { x: 0.75, y: 5.15, w: 11.8, h: 1.3, fill: C.ink, line: false });
s.addText("The only question for today", {
  x: 1.15,
  y: 5.3,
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
  "Which cross-system problem, if it stopped costing you every week, would be worth telling someone else about?",
  {
    x: 1.15,
    y: 5.6,
    w: 11.0,
    h: 0.7,
    fontFace: F.head,
    fontSize: 16,
    bold: true,
    color: C.white,
    margin: 0,
    valign: "middle",
  }
);
T.foot(s, FOOT, "11");
s.addNotes(
  "End on their answer, not your close. Whatever they name is the activation scope — write it down verbatim in the room."
);

// ── 12 · Close ──────────────────────────────────────────────────────────────
s = p.addSlide();
T.darkBg(s);
s.addText("Operational Continuity.\nGoverned Intelligence.", {
  x: 0.85,
  y: 2.35,
  w: 7.6,
  h: 1.9,
  fontFace: F.head,
  fontSize: 36,
  bold: true,
  color: C.white,
  margin: 0,
  valign: "top",
  lineSpacingMultiple: 1.08,
});
s.addText(
  "Your tools stay. Your truth becomes yours. Your Twin prepares the work — and waits for you.",
  {
    x: 0.85,
    y: 4.5,
    w: 7.4,
    h: 0.8,
    fontFace: F.body,
    fontSize: 15,
    color: C.ice,
    margin: 0,
    valign: "top",
    lineSpacingMultiple: 1.15,
  }
);
s.addText("Design Partner Program  ·  integratewise.ai", {
  x: 0.85,
  y: 6.0,
  w: 7.6,
  h: 0.3,
  fontFace: F.body,
  fontSize: 12,
  color: C.ice,
  margin: 0,
  valign: "middle",
});
s.addNotes(
  "Leave the room with a named problem, a named owner, and a date. Nothing else counts as progress from this meeting."
);

p.writeFile({ fileName: "IntegrateWise-Design-Partner-Deck.pptx" }).then(() =>
  console.log("partner ok")
);
