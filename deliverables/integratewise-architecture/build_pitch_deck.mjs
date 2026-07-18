import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Presentation, PresentationFile } from "@oai/artifact-tool";

const here = path.dirname(fileURLToPath(import.meta.url));
const output = path.join(here, "IntegrateWise-Operational-Continuity-Pitch-Deck.pptx");
const previewDir = path.join(here, "qa-pitch-deck");

const COLORS = {
  navy: "#082F49",
  ink: "#102A43",
  teal: "#14B8A6",
  aqua: "#DDF9F4",
  cloud: "#F5F8FA",
  slate: "#52677A",
  white: "#FFFFFF",
  line: "#D9E2EC",
  amber: "#F5A524",
  rose: "#E85D75",
};

const WIDTH = 1280;
const HEIGHT = 720;
const PAGE = { left: 72, top: 58, width: 1136, height: 604 };

function textbox(slide, text, position, style = {}) {
  const shape = slide.shapes.add({
    geometry: "textbox",
    position,
    fill: "none",
    line: { style: "solid", fill: "none", width: 0 },
  });
  shape.text = text;
  shape.text.style = {
    typeface: "Aptos",
    fontSize: 16,
    color: COLORS.ink,
    ...style,
  };
  return shape;
}

function rect(slide, position, fill, radius = "rounded-xl", line = "none") {
  return slide.shapes.add({
    geometry: "roundRect",
    position,
    fill,
    line: { style: "solid", fill: line, width: line === "none" ? 0 : 1 },
    borderRadius: radius,
  });
}

function rule(slide, left, top, width, fill = COLORS.teal, height = 4) {
  return slide.shapes.add({
    geometry: "rect",
    position: { left, top, width, height },
    fill,
    line: { style: "solid", fill: "none", width: 0 },
  });
}

function chrome(slide, number, title, dark = false) {
  const color = dark ? "#A8C7D5" : COLORS.slate;
  textbox(
    slide,
    "INTEGRATEWISE",
    { left: PAGE.left, top: 30, width: 160, height: 18 },
    { fontSize: 10, bold: true, color: dark ? COLORS.teal : COLORS.teal, charSpacing: 1.2 }
  );
  textbox(
    slide,
    title.toUpperCase(),
    { left: PAGE.left + 174, top: 30, width: 530, height: 18 },
    { fontSize: 10, bold: true, color }
  );
  textbox(
    slide,
    String(number).padStart(2, "0"),
    { left: 1155, top: 30, width: 53, height: 18 },
    { fontSize: 10, bold: true, color, alignment: "right" }
  );
}

function heading(slide, title, subtitle, dark = false) {
  textbox(
    slide,
    title,
    { left: PAGE.left, top: 92, width: 880, height: 96 },
    {
      fontSize: 34,
      bold: true,
      color: dark ? COLORS.white : COLORS.ink,
      verticalAlignment: "middle",
    }
  );
  if (subtitle)
    textbox(
      slide,
      subtitle,
      { left: PAGE.left, top: 195, width: 930, height: 46 },
      { fontSize: 16, color: dark ? "#C6D5DF" : COLORS.slate, verticalAlignment: "middle" }
    );
}

function card(slide, position, label, title, body, accent = COLORS.teal, dark = false) {
  rect(
    slide,
    position,
    dark ? "#123E59" : COLORS.white,
    "rounded-xl",
    dark ? "#20506E" : COLORS.line
  );
  rule(slide, position.left + 20, position.top + 20, 34, accent, 4);
  textbox(
    slide,
    label.toUpperCase(),
    { left: position.left + 20, top: position.top + 34, width: position.width - 40, height: 20 },
    { fontSize: 10, bold: true, color: accent, charSpacing: 1 }
  );
  textbox(
    slide,
    title,
    { left: position.left + 20, top: position.top + 66, width: position.width - 40, height: 58 },
    {
      fontSize: 18,
      bold: true,
      color: dark ? COLORS.white : COLORS.ink,
      verticalAlignment: "middle",
    }
  );
  textbox(
    slide,
    body,
    {
      left: position.left + 20,
      top: position.top + 132,
      width: position.width - 40,
      height: position.height - 148,
    },
    { fontSize: 12.5, color: dark ? "#C6D5DF" : COLORS.slate, verticalAlignment: "top" }
  );
}

function pill(slide, position, text, fill, color = COLORS.ink) {
  rect(slide, position, fill, "rounded-full", "none");
  textbox(
    slide,
    text,
    {
      left: position.left + 10,
      top: position.top + 5,
      width: position.width - 20,
      height: position.height - 8,
    },
    { fontSize: 11, bold: true, color, alignment: "center", verticalAlignment: "middle" }
  );
}

function addSlide(presentation, background = COLORS.cloud) {
  const slide = presentation.slides.add();
  slide.background.fill = background;
  return slide;
}

function buildDeck() {
  const presentation = Presentation.create({ slideSize: { width: WIDTH, height: HEIGHT } });

  {
    const slide = addSlide(presentation, COLORS.navy);
    chrome(slide, 1, "Operational continuity workspace", true);
    textbox(
      slide,
      "Operational work\nregains continuity.",
      { left: 72, top: 176, width: 680, height: 190 },
      { fontSize: 52, bold: true, color: COLORS.white, verticalAlignment: "middle" }
    );
    textbox(
      slide,
      "IntegrateWise connects the tools a company already uses, organizes the context around work, and gives every user a governed AI partner.",
      { left: 76, top: 402, width: 610, height: 82 },
      { fontSize: 19, color: "#C6D5DF", verticalAlignment: "middle" }
    );
    rule(slide, 76, 514, 112, COLORS.teal, 6);
    textbox(
      slide,
      "PRODUCT + PLATFORM NARRATIVE",
      { left: 76, top: 537, width: 360, height: 18 },
      { fontSize: 10, bold: true, color: COLORS.teal, charSpacing: 1.1 }
    );
    rect(
      slide,
      { left: 826, top: 146, width: 310, height: 310 },
      "#0D4664",
      "rounded-2xl",
      "#196484"
    );
    rect(
      slide,
      { left: 874, top: 194, width: 214, height: 214 },
      "#0A5771",
      "rounded-2xl",
      "#15879B"
    );
    rect(
      slide,
      { left: 922, top: 242, width: 118, height: 118 },
      COLORS.teal,
      "rounded-2xl",
      "none"
    );
    textbox(
      slide,
      "CONTEXT",
      { left: 930, top: 277, width: 102, height: 20 },
      { fontSize: 12, bold: true, color: COLORS.navy, alignment: "center" }
    );
    textbox(
      slide,
      "The connective layer\nfor operational work",
      { left: 825, top: 500, width: 315, height: 55 },
      { fontSize: 15, color: "#C6D5DF", alignment: "center" }
    );
  }

  {
    const slide = addSlide(presentation);
    chrome(slide, 2, "The operational continuity gap");
    heading(
      slide,
      "Teams do not lack tools.\nThey lack continuity across them.",
      "Fragmented context slows decisions, masks meaningful change, and makes AI difficult to trust."
    );
    card(
      slide,
      { left: 72, top: 310, width: 344, height: 245 },
      "Fragmented",
      "Context is scattered",
      "Customer, project, service, and decision history is split across systems of record and communication channels.",
      COLORS.rose
    );
    card(
      slide,
      { left: 468, top: 310, width: 344, height: 245 },
      "Noisy",
      "Events lack meaning",
      "Users receive low-level updates, then spend time reconstructing what changed and why it matters.",
      COLORS.amber
    );
    card(
      slide,
      { left: 864, top: 310, width: 344, height: 245 },
      "Unsafe",
      "AI lacks control",
      "Generic assistants do not inherit operational context, evidence, permission, or execution boundaries.",
      COLORS.teal
    );
  }

  {
    const slide = addSlide(presentation, COLORS.navy);
    chrome(slide, 3, "The IntegrateWise workspace", true);
    heading(
      slide,
      "One continuous operational experience.",
      "IntegrateWise connects the existing stack and returns a coherent place to understand, decide, and move work forward.",
      true
    );
    const labels = ["Connect", "Hydrate", "Focus", "Understand", "Decide", "Execute", "Continue"];
    const lefts = [72, 228, 384, 540, 696, 852, 1008];
    labels.forEach((label, index) => {
      pill(
        slide,
        { left: lefts[index], top: 330, width: 130, height: 42 },
        label,
        index === 3 ? COLORS.teal : "#174762",
        index === 3 ? COLORS.navy : "#D6E7EE"
      );
      if (index < labels.length - 1) rule(slide, lefts[index] + 130, 350, 22, "#3C6D85", 2);
    });
    textbox(
      slide,
      "Connect my tools",
      { left: 72, top: 430, width: 160, height: 26 },
      { fontSize: 14, bold: true, color: COLORS.white }
    );
    textbox(
      slide,
      "Understand my work",
      { left: 292, top: 430, width: 185, height: 26 },
      { fontSize: 14, bold: true, color: COLORS.white }
    );
    textbox(
      slide,
      "Show me what changed",
      { left: 517, top: 430, width: 200, height: 26 },
      { fontSize: 14, bold: true, color: COLORS.white }
    );
    textbox(
      slide,
      "Give me intelligence",
      { left: 757, top: 430, width: 180, height: 26 },
      { fontSize: 14, bold: true, color: COLORS.white }
    );
    textbox(
      slide,
      "Bring me back with continuity",
      { left: 956, top: 430, width: 245, height: 26 },
      { fontSize: 14, bold: true, color: COLORS.white }
    );
    textbox(
      slide,
      "The product does not replace systems of record. It creates the operational layer across them.",
      { left: 228, top: 525, width: 825, height: 34 },
      { fontSize: 18, color: "#C6D5DF", alignment: "center" }
    );
  }

  {
    const slide = addSlide(presentation);
    chrome(slide, 4, "Universal workbench");
    heading(
      slide,
      "One workbench model.\nMany role-aware projections.",
      "The structural loop stays stable whether the user works in Customer Success, Operations, BI, Engineering, Finance, or Leadership."
    );
    const items = [
      ["WORK", "What am I doing?"],
      ["CONTEXT", "What am I working on?"],
      ["CHANGE", "What changed?"],
      ["ATTENTION", "What needs me?"],
      ["INTELLIGENCE", "What should I understand?"],
      ["DECISION", "What must I approve?"],
      ["CONTINUITY", "Where was I next?"],
    ];
    items.forEach(([label, body], index) => {
      const col = index % 4;
      const row = Math.floor(index / 4);
      const left = 72 + col * 284;
      const top = 302 + row * 132;
      rect(
        slide,
        { left, top, width: 252, height: 102 },
        index === 6 ? COLORS.aqua : COLORS.white,
        "rounded-xl",
        COLORS.line
      );
      textbox(
        slide,
        label,
        { left: left + 18, top: top + 18, width: 210, height: 18 },
        { fontSize: 10, bold: true, color: COLORS.teal, charSpacing: 1 }
      );
      textbox(
        slide,
        body,
        { left: left + 18, top: top + 48, width: 210, height: 35 },
        { fontSize: 14, bold: true, color: COLORS.ink }
      );
    });
    textbox(
      slide,
      "Twin sits across every object—adding contextual intelligence without becoming the system of record.",
      { left: 72, top: 594, width: 850, height: 24 },
      { fontSize: 14, color: COLORS.slate }
    );
  }

  {
    const slide = addSlide(presentation, "#EFFBFA");
    chrome(slide, 5, "Twin: intelligence with control");
    heading(
      slide,
      "Twin is not a generic chatbot.",
      "It is the governed AI overlay for operational work."
    );
    const flows = [
      ["ASK", "Request analysis, context, explanation, and operational intelligence."],
      ["ASSIGN", "Delegate bounded work through approved capabilities and execution contracts."],
      ["CHECK", "Review accumulated observations, changes, risks, recommendations, and proposals."],
    ];
    flows.forEach(([name, detail], index) => {
      const top = 292 + index * 96;
      pill(slide, { left: 86, top, width: 116, height: 38 }, name, COLORS.teal, COLORS.navy);
      rule(slide, 215, top + 18, 45, COLORS.teal, 2);
      rect(
        slide,
        { left: 280, top: top - 10, width: 710, height: 58 },
        COLORS.white,
        "rounded-xl",
        COLORS.line
      );
      textbox(
        slide,
        detail,
        { left: 304, top: top + 3, width: 665, height: 32 },
        { fontSize: 14, color: COLORS.ink, verticalAlignment: "middle" }
      );
    });
    rect(
      slide,
      { left: 1026, top: 292, width: 172, height: 250 },
      COLORS.navy,
      "rounded-xl",
      "none"
    );
    textbox(
      slide,
      "TWIN\nCONTEXT",
      { left: 1046, top: 321, width: 132, height: 48 },
      { fontSize: 15, bold: true, color: COLORS.teal, alignment: "center" }
    );
    textbox(
      slide,
      "Tenant\nUser\nWorkspace\nEntity\nCapabilities\nPolicy",
      { left: 1045, top: 395, width: 134, height: 118 },
      { fontSize: 13, color: COLORS.white, alignment: "center", verticalAlignment: "middle" }
    );
  }

  {
    const slide = addSlide(presentation);
    chrome(slide, 6, "Connect tools, then hydrate context");
    heading(
      slide,
      "A simple connection experience.\nA progressively richer workspace.",
      "Users connect a business tool; the Platform handles the underlying authorization and integration mechanics."
    );
    const stages = [
      ["1", "Select", "Choose a connector by business purpose."],
      ["2", "Authorize", "Review capabilities and connect securely."],
      ["3", "Hydrate", "Begin with immediate context; deepen over time."],
      ["4", "Ready", "Work from a connected, contextual workspace."],
    ];
    stages.forEach(([number, title, body], index) => {
      const left = 72 + index * 284;
      rect(
        slide,
        { left, top: 318, width: 240, height: 184 },
        COLORS.white,
        "rounded-xl",
        COLORS.line
      );
      rect(
        slide,
        { left: left + 22, top: 340, width: 36, height: 36 },
        COLORS.aqua,
        "rounded-full",
        "none"
      );
      textbox(
        slide,
        number,
        { left: left + 22, top: 349, width: 36, height: 20 },
        { fontSize: 13, bold: true, color: COLORS.navy, alignment: "center" }
      );
      textbox(
        slide,
        title,
        { left: left + 22, top: 398, width: 190, height: 24 },
        { fontSize: 17, bold: true }
      );
      textbox(
        slide,
        body,
        { left: left + 22, top: 432, width: 190, height: 48 },
        { fontSize: 12.5, color: COLORS.slate }
      );
      if (index < stages.length - 1) rule(slide, left + 240, 408, 44, COLORS.teal, 2);
    });
    textbox(
      slide,
      "Instant hydration",
      { left: 125, top: 568, width: 210, height: 18 },
      { fontSize: 11, bold: true, color: COLORS.teal, alignment: "center" }
    );
    textbox(
      slide,
      "Operational hydration",
      { left: 432, top: 568, width: 210, height: 18 },
      { fontSize: 11, bold: true, color: COLORS.teal, alignment: "center" }
    );
    textbox(
      slide,
      "Historical hydration",
      { left: 740, top: 568, width: 210, height: 18 },
      { fontSize: 11, bold: true, color: COLORS.teal, alignment: "center" }
    );
  }

  {
    const slide = addSlide(presentation, COLORS.navy);
    chrome(slide, 7, "Governed action loop", true);
    heading(
      slide,
      "AI moves work forward\nwithout bypassing control.",
      "Twin can propose and execute work through capability, policy, approval, and audit boundaries.",
      true
    );
    const stages = ["Proposal", "Evidence", "Policy", "Approval", "Execution", "Audit"];
    stages.forEach((stage, index) => {
      const left = 78 + index * 186;
      rect(
        slide,
        { left, top: 345, width: 142, height: 74 },
        index === 3 ? COLORS.teal : "#123E59",
        "rounded-xl",
        index === 3 ? "none" : "#20506E"
      );
      textbox(
        slide,
        stage,
        { left: left + 12, top: 369, width: 118, height: 25 },
        {
          fontSize: 14,
          bold: true,
          color: index === 3 ? COLORS.navy : COLORS.white,
          alignment: "center",
          verticalAlignment: "middle",
        }
      );
      if (index < stages.length - 1) rule(slide, left + 142, 381, 42, "#4D7890", 2);
    });
    textbox(
      slide,
      "A governed proposal makes the what, why, evidence, risk, policy outcome, and expected execution clear to the person making the decision.",
      { left: 180, top: 505, width: 920, height: 42 },
      { fontSize: 17, color: "#C6D5DF", alignment: "center" }
    );
  }

  {
    const slide = addSlide(presentation);
    chrome(slide, 8, "Provider-independent Platform");
    heading(
      slide,
      "A durable product boundary.\nA configurable execution substrate.",
      "Stable contracts keep customer workflows independent from infrastructure and AI provider choices."
    );
    const planes = [
      [
        "PRODUCT PLANE",
        "Experience",
        "Landing · Onboarding · Workbench · Governance · Twin",
        COLORS.aqua,
        COLORS.navy,
      ],
      [
        "PLATFORM",
        "Capability & authority",
        "15 stable domains · Spine · Memory · Governance · Execution",
        COLORS.navy,
        COLORS.white,
      ],
      [
        "PROVIDER PLANE",
        "Configurable execution",
        "Auth · DB · Cache · Queue · Storage · Vector · AI · MCP · OAuth",
        "#E7EEF3",
        COLORS.ink,
      ],
    ];
    planes.forEach(([label, title, detail, fill, color], index) => {
      const top = 286 + index * 110;
      rect(
        slide,
        { left: 150, top, width: 980, height: 80 },
        fill,
        "rounded-xl",
        index === 1 ? "none" : COLORS.line
      );
      textbox(
        slide,
        label,
        { left: 178, top: top + 17, width: 185, height: 16 },
        { fontSize: 10, bold: true, color: index === 1 ? COLORS.teal : COLORS.teal, charSpacing: 1 }
      );
      textbox(
        slide,
        title,
        { left: 178, top: top + 39, width: 260, height: 23 },
        { fontSize: 16, bold: true, color }
      );
      textbox(
        slide,
        detail,
        { left: 472, top: top + 30, width: 615, height: 30 },
        { fontSize: 13, color: index === 1 ? "#D7E9F1" : COLORS.slate, verticalAlignment: "middle" }
      );
      if (index < 2) rule(slide, 637, top + 82, 4, COLORS.teal, 24);
    });
    textbox(
      slide,
      "Product code never imports provider SDKs. Deployment configuration selects providers; product architecture does not.",
      { left: 165, top: 625, width: 950, height: 18 },
      { fontSize: 12, bold: true, color: COLORS.slate, alignment: "center" }
    );
  }

  {
    const slide = addSlide(presentation, "#EFFBFA");
    chrome(slide, 9, "The proof path");
    heading(
      slide,
      "Prove the operational loop\nbefore scaling the story.",
      "The supplied architecture establishes a product thesis, not market or traction claims. Build evidence deliberately."
    );
    const proofs = [
      [
        "01",
        "Design partners",
        "Validate the priority workflows, buying context, and operational language.",
      ],
      [
        "02",
        "Product proof",
        "Measure time-to-context, decision cycle, work completion, and continuity recovery.",
      ],
      [
        "03",
        "Platform proof",
        "Demonstrate connector reliability, data freshness, governance, and provider flexibility.",
      ],
      [
        "04",
        "Commercial proof",
        "Define an initial ICP, buying committee, packaging, and repeatable deployment motion.",
      ],
    ];
    proofs.forEach(([number, title, body], index) => {
      const col = index % 2;
      const row = Math.floor(index / 2);
      const left = 72 + col * 568;
      const top = 302 + row * 140;
      rect(slide, { left, top, width: 536, height: 112 }, COLORS.white, "rounded-xl", COLORS.line);
      textbox(
        slide,
        number,
        { left: left + 24, top: top + 26, width: 50, height: 24 },
        { fontSize: 13, bold: true, color: COLORS.teal }
      );
      textbox(
        slide,
        title,
        { left: left + 92, top: top + 22, width: 195, height: 24 },
        { fontSize: 16, bold: true }
      );
      textbox(
        slide,
        body,
        { left: left + 92, top: top + 55, width: 398, height: 38 },
        { fontSize: 12.5, color: COLORS.slate }
      );
    });
  }

  {
    const slide = addSlide(presentation, COLORS.navy);
    chrome(slide, 10, "The product principle", true);
    textbox(
      slide,
      "Connect my tools.\nUnderstand my work.\nShow me what changed.",
      { left: 72, top: 134, width: 800, height: 164 },
      { fontSize: 38, bold: true, color: COLORS.white, verticalAlignment: "middle" }
    );
    textbox(
      slide,
      "Keep my context. Give me intelligence. Let me decide. Execute with control. Bring me back with continuity.",
      { left: 76, top: 340, width: 685, height: 76 },
      { fontSize: 20, color: "#C6D5DF", verticalAlignment: "middle" }
    );
    rule(slide, 76, 476, 128, COLORS.teal, 6);
    textbox(
      slide,
      "INTEGRATEWISE IS WHERE OPERATIONAL WORK REGAINS CONTINUITY.",
      { left: 76, top: 505, width: 600, height: 24 },
      { fontSize: 12, bold: true, color: COLORS.teal, charSpacing: 0.8 }
    );
    rect(
      slide,
      { left: 890, top: 178, width: 206, height: 206 },
      "#0A5771",
      "rounded-2xl",
      "#15879B"
    );
    rect(
      slide,
      { left: 927, top: 215, width: 132, height: 132 },
      COLORS.teal,
      "rounded-2xl",
      "none"
    );
    textbox(
      slide,
      "NEXT\nWORK",
      { left: 936, top: 259, width: 114, height: 42 },
      { fontSize: 17, bold: true, color: COLORS.navy, alignment: "center" }
    );
  }

  return presentation;
}

async function writeBlob(filePath, blob) {
  await fs.writeFile(filePath, new Uint8Array(await blob.arrayBuffer()));
}

async function main() {
  await fs.mkdir(previewDir, { recursive: true });
  const presentation = buildDeck();
  for (const [index, slide] of presentation.slides.items.entries()) {
    const png = await presentation.export({ slide, format: "png", scale: 1 });
    await writeBlob(path.join(previewDir, `slide-${String(index + 1).padStart(2, "0")}.png`), png);
  }
  const montage = await presentation.export({ format: "webp", montage: true, scale: 1 });
  await writeBlob(path.join(previewDir, "deck-montage.webp"), montage);
  const file = await PresentationFile.exportPptx(presentation);
  await file.save(output);
  console.log(output);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
