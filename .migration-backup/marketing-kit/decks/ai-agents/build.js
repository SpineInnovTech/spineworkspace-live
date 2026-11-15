/**
 * The Evolution of AI Agents — 13-slide thought-leadership deck (dark, 16:9).
 * Narrative: Prompt Engineering -> Context Engineering -> Harness Engineering,
 * with a 2020-2026 master timeline. Distinct from deck/ (SpineWorkspace pitch):
 * different narrative and audience (industry talk, not product sales).
 * Rebuild: npm i pptxgenjs@3.12.0 && node build.js && python3 postfix_qa.py the-evolution-of-ai-agents.pptx
 */
const pptxgen = require("pptxgenjs");

const p = new pptxgen();
p.layout = "LAYOUT_WIDE"; // 13.33 x 7.5
p.author = "Nirmal";
p.title = "The Evolution of AI Agents";
p.subject = "Prompt Engineering -> Context Engineering -> Harness Engineering";

// ---------- design tokens ----------
const C = {
  bg: "0A0F16", // near-black blue — dominant
  surface: "121B25", // card tint
  surface2: "17222E", // raised tint
  line: "24313E", // hairline
  primary: "22D3EE", // cyan — stage 2 + structure
  s1: "6B8FA8", // steel — stage 1
  accent: "FBBF24", // amber — stage 3
  text: "E9F1F7",
  muted: "92A6B5",
  faint: "6E8294",
};
const F = { body: "Segoe UI", mono: "Consolas" };
const W = 13.33,
  H = 7.5;
const TOTAL = 13;

const STAGE = {
  1: {
    color: C.s1,
    dark: "152029",
    years: "2020 \u2013 2022",
    name: "Prompt Engineering",
    tag: "01 \u00B7 PROMPT",
  },
  2: {
    color: C.primary,
    dark: "0E2A34",
    years: "2023 \u2013 2024",
    name: "Context Engineering",
    tag: "02 \u00B7 CONTEXT",
  },
  3: {
    color: C.accent,
    dark: "2B2412",
    years: "2025 \u2192",
    name: "Harness Engineering",
    tag: "03 \u00B7 HARNESS",
  },
};

// ---------- helpers (fresh objects every call) ----------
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
      { rectRadius: 0.06, fill: { color: C.surface }, line: { color: C.line, width: 0.75 } },
      o
    )
  );
const hline = (s, x, y, w, color) =>
  s.addShape(p.shapes.LINE, { x, y, w, h: 0, line: { color: color || C.line, width: 0.75 } });

function base(num, kicker, kcolor) {
  const s = p.addSlide();
  s.background = { color: C.bg };
  if (kicker)
    mx(s, kicker, {
      x: 0.55,
      y: 0.42,
      w: 9.5,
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

function network(s, nodes, edges) {
  edges.forEach(([a, b]) => {
    const A = nodes[a],
      B = nodes[b];
    const x = Math.min(A[0], B[0]),
      y = Math.min(A[1], B[1]);
    const w = Math.abs(A[0] - B[0]),
      h = Math.abs(A[1] - B[1]);
    s.addShape(p.shapes.LINE, {
      x,
      y,
      w,
      h,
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

function stageStrip(s, active) {
  const seg = [
    ["01 \u00B7 PROMPT", 0.6],
    ["02 \u00B7 CONTEXT", 3.35],
    ["03 \u00B7 HARNESS", 6.1],
  ];
  seg.forEach((sg, i) => {
    const on = i === active;
    rrect(s, {
      x: sg[1],
      y: 5.95,
      w: 2.55,
      h: 0.5,
      rectRadius: 0.05,
      fill: { color: on ? STAGE[active + 1].color : C.surface },
      line: { color: on ? STAGE[active + 1].color : C.line, width: 0.75 },
    });
    tx(s, sg[0], {
      x: sg[1],
      y: 5.95,
      w: 2.55,
      h: 0.5,
      fontFace: F.mono,
      fontSize: 12.5,
      bold: on,
      color: on ? C.bg : C.muted,
      align: "center",
      valign: "middle",
    });
    if (on)
      mx(s, "\u00BB you are here", {
        x: sg[1],
        y: 6.55,
        w: 2.55,
        h: 0.28,
        fontSize: 12,
        color: STAGE[active + 1].color,
        align: "center",
      });
  });
}

function divider(num, st, thesis, manifest, statBig, statSmall) {
  const sc = STAGE[st];
  const s = base(num, "> STAGE 0" + st + " \u00B7 " + sc.years, sc.color);
  tx(s, "0" + st, { x: 0.4, y: 0.95, w: 4.7, h: 2.6, fontSize: 140, bold: true, color: sc.dark });
  tx(s, sc.name, { x: 0.62, y: 3.62, w: 8.5, h: 0.85, fontSize: 44, bold: true });
  tx(s, thesis, {
    x: 0.62,
    y: 4.6,
    w: 8.35,
    h: 1.0,
    fontSize: 16.5,
    color: C.muted,
    lineSpacingMultiple: 1.15,
  });
  // capability manifest card
  rrect(s, {
    x: 9.3,
    y: 1.35,
    w: 3.5,
    h: 2.5,
    rectRadius: 0.07,
    line: { color: sc.color, width: 1 },
  });
  mx(s, "capability manifest", {
    x: 9.55,
    y: 1.55,
    w: 3.0,
    h: 0.26,
    fontSize: 12,
    color: sc.color,
    charSpacing: 1.5,
  });
  const lines = manifest
    .map((m, i) => [
      { text: m[0] + " ", options: { color: C.faint, breakLine: false } },
      { text: m[1], options: { color: C.text, breakLine: i < manifest.length - 1 } },
    ])
    .flat();
  mx(s, lines, { x: 9.55, y: 1.92, w: 3.05, h: 1.8, fontSize: 12.5, paraSpaceAfter: 7 });
  // stat
  tx(s, statBig, { x: 9.3, y: 5.7, w: 3.5, h: 0.45, fontSize: 21, bold: true, color: sc.color });
  tx(s, statSmall, {
    x: 9.3,
    y: 6.17,
    w: 3.5,
    h: 0.5,
    fontSize: 12,
    color: C.muted,
    lineSpacingMultiple: 1.1,
  });
  stageStrip(s, st - 1);
  return s;
}

// =========================================================
// S1 — COVER
// =========================================================
{
  const s = p.addSlide();
  s.background = { color: C.bg };
  mx(s, "$ the-evolution-of-ai-agents --eras 3", {
    x: 0.6,
    y: 1.4,
    w: 7.5,
    h: 0.3,
    fontSize: 13,
    color: C.faint,
  });
  tx(
    s,
    [
      { text: "The Evolution of", options: { fontSize: 30, color: C.text, breakLine: true } },
      { text: "AI Agents", options: { fontSize: 64, bold: true, color: C.primary } },
    ],
    { x: 0.6, y: 1.9, w: 9.0, h: 2.35, lineSpacingMultiple: 1.05 }
  );
  tx(
    s,
    "Three eras of building with large language models \u2014 from arranging words, to curating what the model sees, to engineering the machine around it.",
    { x: 0.62, y: 4.42, w: 8.0, h: 0.85, fontSize: 15.5, color: C.muted, lineSpacingMultiple: 1.2 }
  );
  const chips = [
    [0.6, 1, "Prompt Engineering"],
    [4.55, 2, "Context Engineering"],
    [8.5, 3, "Harness Engineering"],
  ];
  chips.forEach((ch) => {
    const st = STAGE[ch[1]];
    rrect(s, { x: ch[0], y: 5.95, w: 3.75, h: 0.9 });
    tx(s, ch[2], {
      x: ch[0] + 0.22,
      y: 6.12,
      w: 3.35,
      h: 0.32,
      fontSize: 15,
      bold: true,
      color: st.color,
    });
    mx(s, st.years, { x: ch[0] + 0.22, y: 6.46, w: 3.35, h: 0.26, fontSize: 12, color: C.muted });
  });
  network(
    s,
    [
      [9.6, 1.3, 0.06, C.primary],
      [11.0, 0.95, 0.08, C.primary],
      [12.4, 1.5, 0.06, C.s1],
      [10.2, 2.4, 0.1, C.primary],
      [11.8, 2.9, 0.07, C.accent],
      [9.4, 3.5, 0.07, C.s1],
      [10.9, 4.1, 0.09, C.primary],
      [12.5, 4.3, 0.06, C.s1],
      [9.9, 5.0, 0.05, C.s1],
      [11.6, 5.2, 0.07, C.primary],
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
    "Frame: the discipline of building with LLMs has gone through three eras. The model itself barely changed how it works — what changed is everything we put around it."
  );
}

// =========================================================
// S2 — MASTER TIMELINE
// =========================================================
{
  const s = base(2, "> 2020 \u2013 2026 \u00B7 THE FULL ARC", C.faint);
  tx(s, "One arc, three disciplines", {
    x: 0.55,
    y: 0.78,
    w: 10,
    h: 0.55,
    fontSize: 30,
    bold: true,
  });
  tx(
    s,
    "From arranging words, to curating what the model sees, to engineering the machine around it.",
    { x: 0.55, y: 1.32, w: 11.5, h: 0.3, fontSize: 14, color: C.muted }
  );

  const X = (yr) => 0.5 + (yr - 2020) * 1.8132;
  const eras = [
    [
      1,
      0.5,
      5.44,
      "01 \u00B7 PROMPT ENGINEERING",
      "2020 \u2013 2022",
      "The prompt is the interface \u2014 words in, words out.",
    ],
    [
      2,
      5.94,
      3.63,
      "02 \u00B7 CONTEXT ENGINEERING",
      "2023 \u2013 2024",
      "Context is the interface \u2014 retrieve, remember, act.",
    ],
    [
      3,
      9.57,
      3.26,
      "03 \u00B7 HARNESS ENGINEERING",
      "2025 \u2192",
      "The loop is the interface \u2014 plan, act, verify.",
    ],
  ];
  eras.forEach((e) => {
    const st = STAGE[e[0]];
    s.addShape(p.shapes.ROUNDED_RECTANGLE, {
      x: e[1],
      y: 1.78,
      w: e[2],
      h: 1.26,
      rectRadius: 0.05,
      fill: { color: st.color, transparency: 88 },
      line: { color: st.color, width: 1, transparency: 55 },
    });
    tx(s, e[3], {
      x: e[1] + 0.15,
      y: 1.9,
      w: e[2] - 0.3,
      h: 0.28,
      fontSize: 14.5,
      bold: true,
      color: st.color,
    });
    mx(s, e[4], { x: e[1] + 0.15, y: 2.2, w: e[2] - 0.3, h: 0.24, fontSize: 12, color: C.muted });
    tx(s, e[5], {
      x: e[1] + 0.15,
      y: 2.48,
      w: e[2] - 0.3,
      h: 0.5,
      fontSize: 12.5,
      color: C.text,
      lineSpacingMultiple: 1.1,
    });
  });

  // axis
  hline(s, 0.5, 4.45, 12.33, C.line);
  [2020, 2021, 2022, 2023, 2024, 2025, 2026].forEach((yr) =>
    s.addShape(p.shapes.LINE, {
      x: X(yr),
      y: 4.41,
      w: 0,
      h: 0.08,
      line: { color: C.faint, width: 1 },
    })
  );

  const ms = [
    [
      2020.37,
      1,
      true,
      "2020 \u00B7 GPT-3",
      "Few-shot in-context learning \u2014 prompting begins",
      1.55,
    ],
    [
      2022.05,
      1,
      false,
      "2022 \u00B7 CoT",
      "Jan: \u201Cthink step by step\u201D \u2014 reasoning as a technique",
      1.7,
    ],
    [2022.87, 1, true, "2022 \u00B7 ChatGPT", "Nov: 100M users in 2 months", 1.55],
    [2023.2, 2, false, "2023 \u00B7 AutoGPT", "Mar: first viral autonomous agent loop", 1.7],
    [2024.12, 2, true, "2024 \u00B7 Gemini", "Feb: 1M-token context windows arrive", 1.55],
    [
      2024.87,
      2,
      false,
      "2024 \u00B7 MCP",
      "Nov: Anthropic\u2019s tool-connectivity standard",
      1.55,
    ],
    [2025.37, 3, true, "Jun 2025", "Karpathy names \u201Ccontext engineering\u201D", 1.4],
    [
      2025.87,
      3,
      false,
      "2025 \u00B7 OpenClaw",
      "Nov: personal-agent era begins (as Clawdbot)",
      1.6,
    ],
    [2026.17, 3, true, "Mar 2026", "OpenClaw passes React \u2014 #1 repo on GitHub", 1.45],
  ];
  ms.forEach((m) => {
    const x = X(m[0]),
      col = STAGE[m[1]].color,
      up = m[2],
      wLab = m[5];
    const dotX = Math.min(Math.max(x, 0.55), 12.75);
    s.addShape(p.shapes.OVAL, {
      x: dotX - 0.05,
      y: 4.4,
      w: 0.1,
      h: 0.1,
      fill: { color: col },
      line: { type: "none" },
    });
    const lx = Math.min(Math.max(dotX - wLab / 2, 0.4), 12.9 - wLab);
    if (up) {
      s.addShape(p.shapes.LINE, {
        x: dotX,
        y: 4.29,
        w: 0,
        h: 0.11,
        line: { color: C.faint, width: 0.75 },
      });
      tx(
        s,
        [
          {
            text: m[3],
            options: { fontFace: F.mono, fontSize: 12.5, bold: true, color: col, breakLine: true },
          },
          { text: m[4], options: { fontFace: F.body, fontSize: 12, color: C.muted } },
        ],
        {
          x: lx,
          y: 3.0,
          w: wLab,
          h: 1.24,
          align: "center",
          valign: "bottom",
          lineSpacingMultiple: 1.08,
        }
      );
    } else {
      s.addShape(p.shapes.LINE, {
        x: dotX,
        y: 4.5,
        w: 0,
        h: 0.42,
        line: { color: C.faint, width: 0.75 },
      });
      tx(
        s,
        [
          {
            text: m[3],
            options: { fontFace: F.mono, fontSize: 12.5, bold: true, color: col, breakLine: true },
          },
          { text: m[4], options: { fontFace: F.body, fontSize: 12, color: C.muted } },
        ],
        { x: lx, y: 4.96, w: wLab, h: 1.12, align: "center", lineSpacingMultiple: 1.08 }
      );
    }
  });

  tx(
    s,
    [
      {
        text: "the interface keeps moving:  ",
        options: { fontFace: F.mono, fontSize: 13, color: C.faint, breakLine: false },
      },
      {
        text: "words",
        options: { fontFace: F.mono, fontSize: 13, bold: true, color: C.s1, breakLine: false },
      },
      {
        text: "  \u2192  ",
        options: { fontFace: F.mono, fontSize: 13, color: C.faint, breakLine: false },
      },
      {
        text: "context",
        options: { fontFace: F.mono, fontSize: 13, bold: true, color: C.primary, breakLine: false },
      },
      {
        text: "  \u2192  ",
        options: { fontFace: F.mono, fontSize: 13, color: C.faint, breakLine: false },
      },
      {
        text: "the loop",
        options: { fontFace: F.mono, fontSize: 13, bold: true, color: C.accent },
      },
    ],
    { x: 0.55, y: 6.38, w: 12.2, h: 0.32 }
  );
  tx(
    s,
    "Sources: Brown et al. 2020 \u00B7 Wei et al. 2022 \u00B7 UBS / Similarweb 2023 \u00B7 Google 2024 \u00B7 Anthropic 2024 \u00B7 GitHub 2026",
    { x: 0.55, y: 6.92, w: 11.0, h: 0.26, fontSize: 12, color: C.faint }
  );
  s.addNotes(
    "Walk the axis left to right: two years of prompting, two years of context, and since 2025 the harness era. Each era solves the wall the previous one hit."
  );
}

// =========================================================
// S3 — DIVIDER 01
// =========================================================
divider(
  3,
  1,
  "Teach the model to talk. With the weights frozen, the prompt was the only interface we had \u2014 and writing it well became a discipline.",
  [
    ["input  ", "prompt"],
    ["state  ", "none"],
    ["tools  ", "none"],
    ["output ", "text"],
  ],
  "100M users in 2 months",
  "ChatGPT \u00B7 Jan 2023 \u00B7 fastest-growing consumer app ever (UBS)"
).addNotes("Era 1: 2020-2022. The model is a black box; the prompt is the API.");

// =========================================================
// S4 — ORIGINS
// =========================================================
{
  const s = base(4, "> STAGE 01 \u00B7 PROMPT ENGINEERING \u00B7 ORIGINS", C.s1);
  tx(s, "The birth of prompting", { x: 0.55, y: 0.82, w: 9, h: 0.55, fontSize: 30, bold: true });
  const rows = [
    [
      "2020",
      "In-context learning",
      "A 175B model learns a task from examples placed in the prompt \u2014 no retraining, no gradients (\u201CLanguage Models are Few-Shot Learners\u201D, Brown et al.).",
    ],
    [
      "2022",
      "Prompts become a market",
      "PromptBase sells prompts as assets; \u201Cprompt engineer\u201D becomes a job title; system prompts ship inside products.",
    ],
    [
      "Nov 2022",
      "ChatGPT makes it universal",
      "A chat UI over GPT-3.5 + RLHF reaches 100M users in ~2 months \u2014 the fastest-growing consumer app in history (UBS).",
    ],
  ];
  rows.forEach((r, i) => {
    const y = 1.7 + i * 1.3;
    mx(s, r[0], { x: 0.55, y: y + 0.04, w: 1.05, h: 0.3, fontSize: 13, bold: true, color: C.s1 });
    tx(s, r[1], { x: 1.7, y: y, w: 5.35, h: 0.34, fontSize: 16, bold: true });
    tx(s, r[2], {
      x: 1.7,
      y: y + 0.38,
      w: 5.35,
      h: 0.78,
      fontSize: 13,
      color: C.muted,
      lineSpacingMultiple: 1.12,
    });
    if (i < 2) hline(s, 0.55, y + 1.18, 6.5);
  });
  // right panel: frozen model schematic
  rrect(s, { x: 7.35, y: 1.7, w: 5.45, h: 3.62, rectRadius: 0.07 });
  mx(s, "the setup", {
    x: 7.6,
    y: 1.9,
    w: 3,
    h: 0.26,
    fontSize: 12,
    color: C.s1,
    charSpacing: 1.5,
  });
  const lbl = (t, x) => mx(s, t, { x, y: 2.32, w: 1.3, h: 0.24, fontSize: 12, color: C.faint });
  lbl("input", 7.6);
  lbl("output", 11.5);
  rrect(s, { x: 7.6, y: 2.6, w: 1.25, h: 0.8, rectRadius: 0.05, fill: { color: C.surface2 } });
  tx(s, "PROMPT", {
    x: 7.6,
    y: 2.6,
    w: 1.25,
    h: 0.8,
    fontFace: F.mono,
    fontSize: 12.5,
    bold: true,
    align: "center",
    valign: "middle",
  });
  s.addShape(p.shapes.LINE, {
    x: 8.85,
    y: 3.0,
    w: 0.4,
    h: 0,
    line: { color: C.muted, width: 1.25, endArrowType: "triangle" },
  });
  rrect(s, {
    x: 9.25,
    y: 2.45,
    w: 1.9,
    h: 1.1,
    rectRadius: 0.05,
    fill: { color: C.surface2 },
    line: { color: C.s1, width: 1.25 },
  });
  tx(
    s,
    [
      { text: "GPT-3", options: { fontSize: 15, bold: true, breakLine: true } },
      { text: "weights frozen", options: { fontFace: F.mono, fontSize: 12, color: C.muted } },
    ],
    { x: 9.25, y: 2.45, w: 1.9, h: 1.1, align: "center", valign: "middle" }
  );
  s.addShape(p.shapes.LINE, {
    x: 11.15,
    y: 3.0,
    w: 0.35,
    h: 0,
    line: { color: C.muted, width: 1.25, endArrowType: "triangle" },
  });
  rrect(s, { x: 11.5, y: 2.6, w: 1.15, h: 0.8, rectRadius: 0.05, fill: { color: C.surface2 } });
  tx(s, "TEXT", {
    x: 11.5,
    y: 2.6,
    w: 1.15,
    h: 0.8,
    fontFace: F.mono,
    fontSize: 12.5,
    bold: true,
    align: "center",
    valign: "middle",
  });
  mx(s, "one frozen engine \u2014 the prompt was the only movable part", {
    x: 7.6,
    y: 3.78,
    w: 4.95,
    h: 0.26,
    fontSize: 12,
    color: C.faint,
  });
  tx(s, "100M", { x: 7.6, y: 4.2, w: 3, h: 0.62, fontSize: 34, bold: true, color: C.s1 });
  tx(s, "users in ~2 months \u2014 ChatGPT, Jan 2023", {
    x: 7.6,
    y: 4.86,
    w: 4.9,
    h: 0.28,
    fontSize: 12,
    color: C.muted,
  });
  tx(s, "Sources: Brown et al. 2020 \u00B7 PromptBase 2022 \u00B7 UBS / Similarweb, Feb 2023", {
    x: 0.55,
    y: 6.92,
    w: 9.5,
    h: 0.26,
    fontSize: 12,
    color: C.faint,
  });
  s.addNotes(
    "Key insight: the model is frozen; the prompt is the only movable part. That constraint created an entire discipline — and a market."
  );
}

// =========================================================
// S5 — CORE TECHNIQUES
// =========================================================
{
  const s = base(5, "> STAGE 01 \u00B7 PROMPT ENGINEERING \u00B7 TECHNIQUES", C.s1);
  tx(s, "The prompt engineer\u2019s toolkit", {
    x: 0.55,
    y: 0.82,
    w: 10,
    h: 0.55,
    fontSize: 30,
    bold: true,
  });
  mx(s, "escalating control \u2192", {
    x: 10.2,
    y: 1.32,
    w: 2.6,
    h: 0.26,
    fontSize: 12,
    color: C.faint,
    align: "right",
  });
  const cards = [
    [
      "01",
      "Zero-shot",
      "2020",
      "Just ask \u2014 a clear instruction, no examples.",
      "no examples needed",
    ],
    [
      "02",
      "Few-shot",
      "2020",
      "Show 2\u20135 examples in the prompt; the pattern steers the model.",
      "patterns steer attention",
    ],
    [
      "03",
      "Chain-of-Thought",
      "2022",
      "\u201CThink step by step\u201D \u2014 reasoning externalized, accuracy jumps.",
      "17.9% \u2192 56.9% \u00B7 GSM8K (PaLM 540B)",
    ],
    [
      "04",
      "ReAct",
      "2022",
      "Interleave reasoning with actions: search, look up, then answer.",
      "the bridge to tools",
    ],
  ];
  cards.forEach((c, i) => {
    const x = 0.55 + i * 3.09;
    rrect(s, { x, y: 1.62, w: 2.95, h: 2.7 });
    mx(s, c[0] + " \u00B7 " + c[2], {
      x: x + 0.18,
      y: 1.78,
      w: 2.6,
      h: 0.26,
      fontSize: 12,
      color: C.s1,
    });
    tx(s, c[1], { x: x + 0.18, y: 2.08, w: 2.6, h: 0.34, fontSize: 16, bold: true });
    tx(s, c[3], {
      x: x + 0.18,
      y: 2.46,
      w: 2.6,
      h: 0.85,
      fontSize: 12.5,
      color: C.muted,
      lineSpacingMultiple: 1.12,
    });
    mx(s, c[4], { x: x + 0.18, y: 3.78, w: 2.6, h: 0.44, fontSize: 12, color: C.text });
    if (i < 3)
      s.addShape(p.shapes.CHEVRON, {
        x: x + 2.99,
        y: 2.85,
        w: 0.11,
        h: 0.2,
        fill: { color: C.faint },
        line: { type: "none" },
      });
  });
  // tinted band: supporting techniques
  s.addShape(p.shapes.RECTANGLE, {
    x: 0,
    y: 4.62,
    w: W,
    h: 1.72,
    fill: { color: C.surface },
    line: { type: "none" },
  });
  const kit = [
    ["Role prompting", "Fix a persona to stabilize tone, scope and format."],
    [
      "Self-consistency",
      "Sample many reasoning chains; majority-vote the answer (Wang et al., 2022).",
    ],
    [
      "Templates & system prompts",
      "The prompt as artifact: variables, versions, regression tests.",
    ],
  ];
  kit.forEach((k, i) => {
    const x = 0.85 + i * 4.25;
    tx(s, k[0], { x, y: 4.86, w: 3.95, h: 0.3, fontSize: 14, bold: true, color: C.s1 });
    tx(s, k[1], {
      x,
      y: 5.2,
      w: 3.95,
      h: 0.85,
      fontSize: 12.5,
      color: C.muted,
      lineSpacingMultiple: 1.12,
    });
  });
  tx(
    s,
    "Sources: Wei et al. 2022 (GSM8K, PaLM 540B) \u00B7 Yao et al. 2022 (ReAct) \u00B7 Wang et al. 2022",
    { x: 0.55, y: 6.92, w: 10, h: 0.26, fontSize: 12, color: C.faint }
  );
  s.addNotes(
    "The kit escalates from asking, to showing, to making the model reason, to letting it act. ReAct is the hinge — it points straight at Stage 3."
  );
}

// =========================================================
// S6 — LIMITATIONS
// =========================================================
{
  const s = base(6, "> STAGE 01 \u00B7 PROMPT ENGINEERING \u00B7 LIMITS", C.s1);
  tx(s, "Where prompting hit the wall", {
    x: 0.55,
    y: 0.82,
    w: 9.5,
    h: 0.55,
    fontSize: 30,
    bold: true,
  });
  const lims = [
    [
      "Brittle",
      "Meaning swings with phrasing; one word can break the output \u2014 and prompt injection becomes an attack surface.",
    ],
    ["Stateless", "Every conversation starts from zero. Nothing is remembered between calls."],
    [
      "Ungrounded",
      "The model can\u2019t see your data, your docs or today\u2019s date. Gaps get improvised: hallucination.",
    ],
    [
      "Single-shot",
      "One prompt in, one completion out. No loops, no tools, no way to check its own work.",
    ],
  ];
  lims.forEach((l, i) => {
    const y = 1.75 + i * 1.06;
    s.addShape(p.shapes.RECTANGLE, {
      x: 0.55,
      y: y + 0.06,
      w: 0.13,
      h: 0.13,
      fill: { color: C.s1 },
      line: { type: "none" },
    });
    tx(s, l[0], { x: 0.88, y: y - 0.02, w: 6.0, h: 0.3, fontSize: 15.5, bold: true });
    tx(s, l[1], {
      x: 0.88,
      y: y + 0.3,
      w: 6.15,
      h: 0.62,
      fontSize: 13,
      color: C.muted,
      lineSpacingMultiple: 1.12,
    });
  });
  // ghost diagram — what the paradigm never had
  const ghost = (t, x, y) => {
    rrect(s, {
      x,
      y,
      w: 1.75,
      h: 0.6,
      rectRadius: 0.05,
      fill: { color: C.bg },
      line: { color: C.faint, width: 0.75, dashType: "dash" },
    });
    mx(s, t, {
      x,
      y,
      w: 1.75,
      h: 0.6,
      fontSize: 12,
      color: C.faint,
      align: "center",
      valign: "middle",
    });
  };
  const arr = (x, y, w, h, fv) =>
    s.addShape(p.shapes.LINE, {
      x,
      y,
      w,
      h,
      flipV: !!fv,
      line: { color: C.faint, width: 0.75, dashType: "dash" },
    });
  ghost("MEMORY", 7.6, 2.1);
  ghost("TOOLS", 11.0, 2.1);
  ghost("GROUNDING", 7.6, 4.45);
  ghost("FEEDBACK", 11.0, 4.45);
  rrect(s, {
    x: 9.5,
    y: 3.22,
    w: 2.0,
    h: 0.72,
    rectRadius: 0.05,
    fill: { color: C.surface2 },
    line: { color: C.s1, width: 1.25 },
  });
  tx(s, "PROMPT", {
    x: 9.5,
    y: 3.22,
    w: 2.0,
    h: 0.72,
    fontFace: F.mono,
    fontSize: 14,
    bold: true,
    color: C.text,
    align: "center",
    valign: "middle",
  });
  arr(9.35, 2.72, 0.35, 0.48);
  arr(11.0, 2.72, 0.5, 0.48);
  arr(9.35, 3.96, 0.35, 0.47, true);
  arr(11.0, 3.96, 0.5, 0.47, true);
  mx(s, "dashed = what the paradigm never had \u2014 and what the next era would add", {
    x: 7.55,
    y: 5.42,
    w: 5.2,
    h: 0.5,
    fontSize: 12.5,
    color: C.faint,
    lineSpacingMultiple: 1.15,
  });
  tx(
    s,
    [
      { text: "The bottleneck moved from ", options: { color: C.text, breakLine: false } },
      { text: "what we say", options: { color: C.text, bold: true, breakLine: false } },
      { text: " to ", options: { color: C.text, breakLine: false } },
      { text: "what the model can see.", options: { color: C.primary, bold: true } },
    ],
    { x: 0.55, y: 6.3, w: 12.3, h: 0.45, fontSize: 19 }
  );
  s.addNotes(
    "The four walls: brittle, stateless, ungrounded, single-shot. The pivot sentence sets up context engineering."
  );
}

// =========================================================
// S7 — DIVIDER 02
// =========================================================
divider(
  7,
  2,
  "Stop polishing words. Start curating what the model sees \u2014 retrieval, memory and tools turn a stateless text engine into a knowledgeable operator.",
  [
    ["input  ", "prompt + docs"],
    ["state  ", "vector store"],
    ["tools  ", "function calls"],
    ["output ", "grounded text"],
  ],
  "1M-token windows",
  "Gemini 1.5 \u00B7 Feb 2024 \u00B7 and MCP standardizes tools, Nov 2024"
).addNotes(
  "Era 2: 2023-2024. The question changes from 'how do I phrase this' to 'what does the model need to see'."
);

// =========================================================
// S8 — WHY CONTEXT MATTERS
// =========================================================
{
  const s = base(8, "> STAGE 02 \u00B7 CONTEXT ENGINEERING \u00B7 WHY", C.primary);
  tx(s, "The context window is the new RAM", {
    x: 0.55,
    y: 0.82,
    w: 10.5,
    h: 0.55,
    fontSize: 30,
    bold: true,
  });
  const arch = [
    [
      "DISK",
      "External memory",
      "RAG \u00B7 vector DBs \u00B7 memory stores \u00B7 tools",
      0.7,
      3.5,
      false,
    ],
    ["RAM", "Context window", "finite \u00B7 volatile \u00B7 expensive", 4.95, 3.3, true],
    ["CPU", "Model weights", "frozen \u00B7 stateless", 9.2, 2.95, false],
  ];
  arch.forEach((a) => {
    rrect(s, {
      x: a[3],
      y: 1.85,
      w: a[4],
      h: 1.5,
      rectRadius: 0.07,
      fill: { color: a[5] ? C.surface2 : C.surface },
      line: { color: a[5] ? C.primary : C.line, width: a[5] ? 1.5 : 0.75 },
    });
    mx(s, a[0], {
      x: a[3] + 0.2,
      y: 2.02,
      w: a[4] - 0.4,
      h: 0.26,
      fontSize: 12.5,
      bold: true,
      color: a[5] ? C.primary : C.faint,
      charSpacing: 2,
    });
    tx(s, a[1], { x: a[3] + 0.2, y: 2.32, w: a[4] - 0.4, h: 0.32, fontSize: 15.5, bold: true });
    tx(s, a[2], {
      x: a[3] + 0.2,
      y: 2.68,
      w: a[4] - 0.4,
      h: 0.55,
      fontSize: 12,
      color: C.muted,
      lineSpacingMultiple: 1.1,
    });
  });
  s.addShape(p.shapes.LINE, {
    x: 4.2,
    y: 2.6,
    w: 0.75,
    h: 0,
    line: { color: C.muted, width: 1.25, endArrowType: "triangle" },
  });
  mx(s, "retrieve", {
    x: 4.05,
    y: 2.28,
    w: 1.0,
    h: 0.24,
    fontSize: 12,
    color: C.faint,
    align: "center",
  });
  s.addShape(p.shapes.LINE, {
    x: 8.25,
    y: 2.6,
    w: 0.95,
    h: 0,
    line: { color: C.muted, width: 1.25, endArrowType: "triangle" },
  });
  mx(s, "attend", {
    x: 8.35,
    y: 2.28,
    w: 0.8,
    h: 0.24,
    fontSize: 12,
    color: C.faint,
    align: "center",
  });
  mx(
    s,
    "the machine metaphor \u2014 context is working memory: bring the data to the CPU before it thinks",
    { x: 0.7, y: 3.55, w: 11.5, h: 0.28, fontSize: 12.5, color: C.faint }
  );
  const rows = [
    [
      "Stateless by design",
      "Nothing persists between calls \u2014 the window is the model\u2019s entire working memory.",
    ],
    [
      "Finite and expensive",
      "Every token costs latency and money, and attention thins: recall dips mid-context (\u201CLost in the Middle\u201D).",
    ],
    [
      "Curation beats volume",
      "The right facts, at the right time, in the right format \u2014 not everything you have.",
    ],
  ];
  rows.forEach((r, i) => {
    const y = 4.1 + i * 0.88;
    s.addShape(p.shapes.RECTANGLE, {
      x: 0.55,
      y: y + 0.05,
      w: 0.13,
      h: 0.13,
      fill: { color: C.primary },
      line: { type: "none" },
    });
    tx(s, r[0], { x: 0.88, y: y - 0.03, w: 8.0, h: 0.3, fontSize: 15.5, bold: true });
    tx(s, r[1], {
      x: 0.88,
      y: y + 0.29,
      w: 8.25,
      h: 0.55,
      fontSize: 13,
      color: C.muted,
      lineSpacingMultiple: 1.1,
    });
  });
  rrect(s, {
    x: 9.55,
    y: 4.1,
    w: 3.28,
    h: 2.42,
    rectRadius: 0.07,
    line: { color: C.primary, width: 1 },
  });
  tx(
    s,
    "\u201C\u2026the delicate art and science of filling the context window with just the right stuff for the next step.\u201D",
    { x: 9.78, y: 4.32, w: 2.85, h: 1.55, fontSize: 13, italic: true, lineSpacingMultiple: 1.18 }
  );
  tx(s, "\u2014 Andrej Karpathy \u00B7 Jun 2025", {
    x: 9.78,
    y: 6.02,
    w: 2.85,
    h: 0.28,
    fontSize: 12,
    color: C.muted,
  });
  tx(s, "Sources: Liu et al., \u201CLost in the Middle\u201D (TACL 2024) \u00B7 Karpathy, 2025", {
    x: 0.55,
    y: 6.92,
    w: 9.0,
    h: 0.26,
    fontSize: 12,
    color: C.faint,
  });
  s.addNotes(
    "Model = CPU, context = RAM, external stores = disk. Long context didn't remove the problem — curation is still the job (lost in the middle)."
  );
}

// =========================================================
// S9 — KEY TECHNOLOGIES
// =========================================================
{
  const s = base(9, "> STAGE 02 \u00B7 CONTEXT ENGINEERING \u00B7 STACK", C.primary);
  tx(s, "Retrieve \u00B7 Remember \u00B7 Act", {
    x: 0.55,
    y: 0.82,
    w: 10,
    h: 0.55,
    fontSize: 30,
    bold: true,
  });
  const bu = () => ({ code: "2013", indent: 8 });
  const cols = [
    [
      "RETRIEVE",
      "RAG",
      "Ground answers in your own data.",
      [
        "Embed & index docs; retrieve top-k at query time",
        "Augment the prompt; generate with citations",
        "Stores: pgvector, Pinecone, Weaviate",
      ],
    ],
    [
      "REMEMBER",
      "Memory",
      "Persistence across sessions.",
      [
        "Short-term: scratchpads & working state",
        "Long-term: episodic + semantic stores, recalled by similarity or graph",
        "Products: Mem0, Letta, Zep",
      ],
    ],
    [
      "ACT",
      "Tool use",
      "Reach beyond the weights.",
      [
        "Function calling (OpenAI, Jun 2023): APIs, search, code execution",
        "MCP (Anthropic, Nov 2024): one open protocol \u2014 \u201CUSB-C for AI\u201D",
        "The model can touch live systems",
      ],
    ],
  ];
  cols.forEach((c, i) => {
    const x = 0.55 + i * 4.28;
    rrect(s, { x, y: 1.6, w: 4.08, h: 3.32 });
    mx(s, c[0], {
      x: x + 0.22,
      y: 1.78,
      w: 3.6,
      h: 0.26,
      fontSize: 12,
      color: C.primary,
      charSpacing: 2,
    });
    tx(s, c[1], { x: x + 0.22, y: 2.06, w: 3.6, h: 0.38, fontSize: 17, bold: true });
    tx(s, c[2], {
      x: x + 0.22,
      y: 2.48,
      w: 3.64,
      h: 0.52,
      fontSize: 13,
      bold: true,
      color: C.text,
      lineSpacingMultiple: 1.1,
    });
    s.addText(
      c[3].map((b, j) => ({ text: b, options: { bullet: bu(), breakLine: j < 2 } })),
      {
        x: x + 0.22,
        y: 3.1,
        w: 3.64,
        h: 1.68,
        fontFace: F.body,
        fontSize: 12.5,
        color: C.muted,
        paraSpaceAfter: 7,
        lineSpacingMultiple: 1.1,
        margin: 0,
        valign: "top",
      }
    );
  });
  // loop band
  s.addShape(p.shapes.RECTANGLE, {
    x: 0,
    y: 5.18,
    w: W,
    h: 1.3,
    fill: { color: C.surface },
    line: { type: "none" },
  });
  const steps = ["Query", "Retrieve", "Reason", "Act", "Store"];
  steps.forEach((st, i) => {
    const x = 1.0 + i * 1.9;
    rrect(s, {
      x,
      y: 5.52,
      w: 1.6,
      h: 0.5,
      rectRadius: 0.05,
      fill: { color: C.bg },
      line: { color: C.line, width: 0.75 },
    });
    tx(s, st, {
      x,
      y: 5.52,
      w: 1.6,
      h: 0.5,
      fontFace: F.mono,
      fontSize: 12.5,
      color: C.text,
      align: "center",
      valign: "middle",
    });
    if (i < 4)
      s.addShape(p.shapes.LINE, {
        x: x + 1.6,
        y: 5.77,
        w: 0.3,
        h: 0,
        line: { color: C.muted, width: 1.25, endArrowType: "triangle" },
      });
  });
  s.addShape(p.shapes.LINE, { x: 9.4, y: 6.02, w: 0, h: 0.22, line: { color: C.faint, width: 1 } });
  s.addShape(p.shapes.LINE, { x: 1.8, y: 6.24, w: 7.6, h: 0, line: { color: C.faint, width: 1 } });
  s.addShape(p.shapes.LINE, {
    x: 1.8,
    y: 6.02,
    w: 0,
    h: 0.22,
    line: { color: C.faint, width: 1, beginArrowType: "triangle" },
  });
  mx(s, "every turn, the loop closes", {
    x: 2.6,
    y: 6.28,
    w: 3.5,
    h: 0.24,
    fontSize: 12,
    color: C.faint,
  });
  tx(s, "this loop is where Stage 03 begins \u2192", {
    x: 10.35,
    y: 5.6,
    w: 2.45,
    h: 0.6,
    fontSize: 12.5,
    italic: true,
    color: C.primary,
    lineSpacingMultiple: 1.15,
  });
  tx(s, "Sources: OpenAI function calling (Jun 2023) \u00B7 Anthropic MCP spec (Nov 2024)", {
    x: 0.55,
    y: 6.92,
    w: 9.5,
    h: 0.26,
    fontSize: 12,
    color: C.faint,
  });
  s.addNotes(
    "Three pillars of the context stack. Composed together they form retrieve->reason->act->store — which is exactly the agent loop Stage 3 industrializes."
  );
}

// =========================================================
// S10 — DIVIDER 03
// =========================================================
divider(
  10,
  3,
  "Stop engineering messages. Engineer the machine around the model \u2014 the loop, the tools, the memory, the guardrails, the runtime.",
  [
    ["input  ", "goal"],
    ["state  ", "memory + sandbox"],
    ["tools  ", "governed MCP"],
    ["output ", "verified action"],
  ],
  "#1 repo on GitHub",
  "OpenClaw \u00B7 Mar 2026 \u00B7 the harness becomes the product"
).addNotes(
  "Era 3: 2025 onward. The model is the engine; the harness is the car — and the car is the product."
);

// =========================================================
// S11 — WHAT IS A HARNESS
// =========================================================
{
  const s = base(11, "> STAGE 03 \u00B7 HARNESS ENGINEERING \u00B7 ANATOMY", C.accent);
  tx(s, "What a harness actually is", {
    x: 0.55,
    y: 0.82,
    w: 10,
    h: 0.55,
    fontSize: 30,
    bold: true,
  });
  tx(
    s,
    "Everything around the model: the loop that plans and retries, the tools it may call, the memory it keeps, the sandbox it runs in, the permissions that bound it.",
    { x: 0.55, y: 1.72, w: 4.95, h: 1.55, fontSize: 15, color: C.text, lineSpacingMultiple: 1.22 }
  );
  tx(
    s,
    "The model is the engine. The harness is the car \u2014 and the car is becoming the product.",
    {
      x: 0.55,
      y: 3.42,
      w: 4.95,
      h: 0.85,
      fontSize: 15.5,
      bold: true,
      color: C.accent,
      lineSpacingMultiple: 1.18,
    }
  );
  tx(
    s,
    "The term crystallized in 2025, once models got good enough that the wrapper \u2014 not the weights \u2014 became the work.",
    { x: 0.55, y: 4.42, w: 4.95, h: 0.8, fontSize: 13, color: C.muted, lineSpacingMultiple: 1.15 }
  );
  // agent loop diagram
  const dbox = (t, x, y, w, hot) => {
    rrect(s, {
      x,
      y,
      w,
      h: 0.62,
      rectRadius: 0.05,
      fill: { color: hot ? C.surface2 : C.surface },
      line: { color: hot ? C.accent : C.line, width: hot ? 1.25 : 0.75 },
    });
    tx(s, t, {
      x,
      y,
      w,
      h: 0.62,
      fontFace: F.mono,
      fontSize: 12.5,
      bold: !!hot,
      color: hot ? C.accent : C.text,
      align: "center",
      valign: "middle",
    });
  };
  const darr = (x, y, w, h, o) =>
    s.addShape(
      p.shapes.LINE,
      Object.assign(
        {
          x,
          y,
          w,
          h,
          line: Object.assign({ color: C.muted, width: 1.25, endArrowType: "triangle" }, o || {}),
        },
        {}
      )
    );
  dbox("GOAL", 6.0, 2.15, 1.45);
  dbox("PLAN", 7.95, 2.15, 1.45, true);
  dbox("ACT \u00B7 tool call", 9.9, 2.15, 1.7, true);
  dbox("OBSERVE", 7.95, 3.6, 1.45);
  dbox("VERIFY", 11.15, 3.6, 1.6);
  dbox("RESULT", 11.15, 4.85, 1.6);
  darr(7.45, 2.46, 0.5, 0);
  darr(9.4, 2.46, 0.5, 0);
  darr(10.1, 2.77, 0, 0.41);
  s.addShape(p.shapes.LINE, {
    x: 8.67,
    y: 3.18,
    w: 1.43,
    h: 0,
    line: { color: C.muted, width: 1.25 },
  });
  darr(8.67, 3.18, 0, 0.42);
  darr(11.3, 2.77, 0.55, 0.83, { dashType: "dash" });
  darr(11.95, 4.22, 0, 0.63);
  // loop back (amber, dashed): OBSERVE left -> up -> into PLAN
  s.addShape(p.shapes.LINE, {
    x: 7.4,
    y: 3.91,
    w: 0.55,
    h: 0,
    line: { color: C.accent, width: 1.5, dashType: "dash" },
  });
  s.addShape(p.shapes.LINE, {
    x: 7.4,
    y: 2.46,
    w: 0,
    h: 1.45,
    line: { color: C.accent, width: 1.5, dashType: "dash" },
  });
  s.addShape(p.shapes.LINE, {
    x: 7.4,
    y: 2.46,
    w: 0.55,
    h: 0,
    line: { color: C.accent, width: 1.5, dashType: "dash", endArrowType: "triangle" },
  });
  mx(s, "iterate until verified", {
    x: 5.95,
    y: 3.02,
    w: 1.45,
    h: 0.5,
    fontSize: 12,
    color: C.accent,
    align: "right",
    lineSpacingMultiple: 1.05,
  });
  mx(s, "perceive \u2192 plan \u2192 act \u2192 observe \u2014 bounded, verified", {
    x: 5.9,
    y: 5.52,
    w: 6.9,
    h: 0.26,
    fontSize: 12.5,
    color: C.faint,
  });
  // chips
  mx(s, "inside every harness:", {
    x: 0.55,
    y: 5.62,
    w: 4,
    h: 0.26,
    fontSize: 12,
    color: C.faint,
    charSpacing: 1.5,
  });
  ["agent loop", "tool registry", "memory & state", "sandbox", "governance", "compaction"].forEach(
    (t, i) => {
      const x = 0.55 + i * 2.07;
      rrect(s, { x, y: 5.94, w: 1.95, h: 0.5, rectRadius: 0.05 });
      mx(s, t, {
        x,
        y: 5.94,
        w: 1.95,
        h: 0.5,
        fontSize: 12,
        color: C.text,
        align: "center",
        valign: "middle",
      });
    }
  );
  s.addNotes(
    "Define harness precisely. Walk the loop; note the two exits: iterate (dashed amber) or verify-and-commit. Chips = the six subsystems every harness implements."
  );
}

// =========================================================
// S12 — REPRESENTATIVE PRODUCTS
// =========================================================
{
  const s = base(12, "> STAGE 03 \u00B7 HARNESS ENGINEERING \u00B7 LANDSCAPE", C.accent);
  tx(s, "The harness generation", { x: 0.55, y: 0.82, w: 10, h: 0.55, fontSize: 30, bold: true });
  // framework mini-timeline
  const FX = (yr) => 0.8 + (yr - 2022.5) * 3.1733;
  hline(s, 0.8, 2.05, 11.9, C.line);
  const fw = [
    [2022.83, true, "LangChain \u00B7 \u201822", 1.6],
    [2023.21, false, "AutoGPT \u00B7 \u201823", 1.6],
    [2023.55, true, "AutoGen \u00B7 \u201823", 1.4],
    [2023.88, false, "CrewAI \u00B7 \u201823", 1.4],
    [2024.05, true, "LangGraph \u00B7 \u201824", 1.35],
    [2025.12, true, "Claude Code \u00B7 \u201825", 1.55],
    [2025.21, false, "Agents SDK \u00B7 \u201825", 1.55],
    [2025.87, true, "OpenClaw \u00B7 \u201825", 1.5],
  ];
  fw.forEach((f) => {
    const x = FX(f[0]);
    s.addShape(p.shapes.OVAL, {
      x: x - 0.045,
      y: 2.005,
      w: 0.09,
      h: 0.09,
      fill: { color: C.accent },
      line: { type: "none" },
    });
    mx(s, f[2], {
      x: x - f[3] / 2,
      y: f[1] ? 1.66 : 2.2,
      w: f[3],
      h: 0.28,
      fontSize: 12,
      color: C.muted,
      align: "center",
    });
  });
  // product cards
  const prods = [
    [
      "MAR 2023 \u00B7 SIGNIFICANT GRAVITAS",
      "AutoGPT",
      "The first viral autonomous agent: GPT-4 self-prompting in a loop toward a goal. Proved the demand \u2014 and exposed the costs: drift, loops, runaway spend.",
      "first repo to 100k\u2605 \u00B7 in ~2 months",
    ],
    [
      "2025 \u00B7 AGENT CLIENT PROTOCOL",
      "ACPAgent",
      "The interop pattern of the harness era: expose any agent over ACP \u2014 JSON-RPC over stdio \u2014 so editors like Zed or parent agents can drive it. Harnesses that plug in, not lock in.",
      "one protocol \u00B7 many harnesses",
    ],
    [
      "NOV 2025 \u00B7 P. STEINBERGER",
      "OpenClaw",
      "Open-source personal agent that lives in your chat apps and runs on your own machine. Grew from Clawdbot to the most-starred software repo on GitHub in months.",
      "384k\u2605 \u00B7 #1 on GitHub \u00B7 Jul 2026",
    ],
  ];
  prods.forEach((pr, i) => {
    const x = 0.55 + i * 4.28;
    rrect(s, { x, y: 2.75, w: 4.08, h: 3.15 });
    mx(s, pr[0], { x: x + 0.22, y: 2.93, w: 3.7, h: 0.24, fontSize: 12, color: C.accent });
    tx(s, pr[1], { x: x + 0.22, y: 3.21, w: 3.6, h: 0.4, fontSize: 18, bold: true });
    tx(s, pr[2], {
      x: x + 0.22,
      y: 3.68,
      w: 3.66,
      h: 1.62,
      fontSize: 12.5,
      color: C.muted,
      lineSpacingMultiple: 1.14,
    });
    tx(s, pr[3], {
      x: x + 0.22,
      y: 5.42,
      w: 3.66,
      h: 0.32,
      fontSize: 14,
      bold: true,
      color: C.accent,
    });
  });
  tx(s, "Frameworks became products. The harness became the moat.", {
    x: 0.55,
    y: 6.22,
    w: 11,
    h: 0.4,
    fontSize: 17,
    bold: true,
  });
  tx(
    s,
    "Sources: GitHub star histories, 2026 \u00B7 CNBC, Feb 2026 \u00B7 Zed ACP docs \u00B7 Vercel AI SDK changelog",
    { x: 0.55, y: 6.92, w: 10.5, h: 0.26, fontSize: 12, color: C.faint }
  );
  s.addNotes(
    "Three archetypes: the pioneer (AutoGPT), the protocol (ACPAgent), the product (OpenClaw). OpenClaw passed React in stars in Mar 2026 — ~60 days to what took React a decade."
  );
}

// =========================================================
// S13 — CLOSING
// =========================================================
{
  const s = base(13, "$ ./what-we-learned --recap", C.faint);
  tx(
    s,
    [
      {
        text: "Prompting taught models to talk.",
        options: { fontSize: 28, bold: true, color: C.s1, breakLine: true },
      },
      {
        text: "Context taught them to see.",
        options: { fontSize: 28, bold: true, color: C.primary, breakLine: true },
      },
      {
        text: "Harnesses taught them to act.",
        options: { fontSize: 28, bold: true, color: C.accent },
      },
    ],
    { x: 0.6, y: 1.55, w: 8.8, h: 2.2, paraSpaceAfter: 14 }
  );
  const nx = [
    "Protocols multiply \u2014 A2A, ACP and MCP turn single harnesses into agent networks.",
    "Autonomy needs governance \u2014 authority, audit and reconciliation, not just \u201Cloop until done\u201D.",
    "Models commoditize \u2014 the durable moat is context quality and harness craft.",
  ];
  nx.forEach((t, i) => {
    const y = 4.15 + i * 0.66;
    s.addShape(p.shapes.RECTANGLE, {
      x: 0.62,
      y: y + 0.06,
      w: 0.13,
      h: 0.13,
      fill: { color: C.accent },
      line: { type: "none" },
    });
    tx(s, t, {
      x: 0.95,
      y,
      w: 8.3,
      h: 0.55,
      fontSize: 14.5,
      color: C.muted,
      lineSpacingMultiple: 1.1,
    });
  });
  tx(
    s,
    [
      {
        text: "The interface keeps moving: ",
        options: { color: C.text, bold: true, breakLine: false },
      },
      { text: "words", options: { color: C.s1, bold: true, breakLine: false } },
      { text: " \u2192 ", options: { color: C.faint, breakLine: false } },
      { text: "context", options: { color: C.primary, bold: true, breakLine: false } },
      { text: " \u2192 ", options: { color: C.faint, breakLine: false } },
      { text: "the loop.", options: { color: C.accent, bold: true } },
    ],
    { x: 0.6, y: 6.35, w: 9.0, h: 0.4, fontSize: 16.5 }
  );
  network(
    s,
    [
      [10.1, 1.5, 0.06, C.s1],
      [11.5, 1.1, 0.08, C.primary],
      [12.6, 1.9, 0.06, C.primary],
      [10.7, 2.7, 0.09, C.primary],
      [12.1, 3.2, 0.07, C.accent],
      [10.0, 3.9, 0.07, C.s1],
      [11.4, 4.5, 0.08, C.primary],
      [12.6, 4.7, 0.05, C.s1],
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
    ]
  );
  s.addNotes(
    "Close on the arc: talk, see, act. Then the three forward-looking points. Final line mirrors the timeline slide."
  );
}

p.writeFile({ fileName: "the-evolution-of-ai-agents.pptx" }).then(() =>
  console.log("WROTE the-evolution-of-ai-agents.pptx")
);
