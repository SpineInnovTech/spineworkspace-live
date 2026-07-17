import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Presentation, PresentationFile } from "@oai/artifact-tool";

const here = path.dirname(fileURLToPath(import.meta.url));
const output = path.join(here, "IntegrateWise-Daily-Work-AI-Pitch-Deck.pptx");
const previewDir = path.join(here, "qa-daily-work-deck");
const page = { left: 72, top: 58, width: 1136 };
const colors = {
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

function text(slide, value, position, style = {}) {
  const shape = slide.shapes.add({
    geometry: "textbox",
    position,
    fill: "none",
    line: { style: "solid", fill: "none", width: 0 },
  });
  shape.text = value;
  shape.text.style = { typeface: "Aptos", fontSize: 16, color: colors.ink, ...style };
  return shape;
}

function box(slide, position, fill, border = "none") {
  return slide.shapes.add({
    geometry: "roundRect",
    position,
    fill,
    line: { style: "solid", fill: border, width: border === "none" ? 0 : 1 },
    borderRadius: "rounded-xl",
  });
}

function rule(slide, left, top, width, fill = colors.teal, height = 4) {
  return slide.shapes.add({
    geometry: "rect",
    position: { left, top, width, height },
    fill,
    line: { style: "solid", fill: "none", width: 0 },
  });
}

function chrome(slide, number, title, dark = false) {
  const muted = dark ? "#A8C7D5" : colors.slate;
  text(
    slide,
    "INTEGRATEWISE",
    { left: page.left, top: 30, width: 150, height: 18 },
    { fontSize: 10, bold: true, color: colors.teal, charSpacing: 1.1 }
  );
  text(
    slide,
    title.toUpperCase(),
    { left: 255, top: 30, width: 520, height: 18 },
    { fontSize: 10, bold: true, color: muted }
  );
  text(
    slide,
    String(number).padStart(2, "0"),
    { left: 1152, top: 30, width: 56, height: 18 },
    { fontSize: 10, bold: true, color: muted, alignment: "right" }
  );
}

function heading(slide, title, subtitle, dark = false) {
  text(
    slide,
    title,
    { left: page.left, top: 94, width: 880, height: 92 },
    {
      fontSize: 35,
      bold: true,
      color: dark ? colors.white : colors.ink,
      verticalAlignment: "middle",
    }
  );
  if (subtitle)
    text(
      slide,
      subtitle,
      { left: page.left, top: 198, width: 920, height: 44 },
      { fontSize: 16, color: dark ? "#C6D5DF" : colors.slate, verticalAlignment: "middle" }
    );
}

function card(slide, position, label, title, detail, accent = colors.teal, dark = false) {
  box(slide, position, dark ? "#123E59" : colors.white, dark ? "#20506E" : colors.line);
  rule(slide, position.left + 20, position.top + 20, 34, accent, 4);
  text(
    slide,
    label.toUpperCase(),
    { left: position.left + 20, top: position.top + 34, width: position.width - 40, height: 18 },
    { fontSize: 10, bold: true, color: accent, charSpacing: 0.9 }
  );
  text(
    slide,
    title,
    { left: position.left + 20, top: position.top + 64, width: position.width - 40, height: 48 },
    {
      fontSize: 18,
      bold: true,
      color: dark ? colors.white : colors.ink,
      verticalAlignment: "middle",
    }
  );
  text(
    slide,
    detail,
    {
      left: position.left + 20,
      top: position.top + 124,
      width: position.width - 40,
      height: position.height - 142,
    },
    { fontSize: 12.5, color: dark ? "#C6D5DF" : colors.slate, verticalAlignment: "top" }
  );
}

function pill(slide, position, value, fill, color = colors.ink) {
  box(slide, position, fill, "none");
  text(
    slide,
    value,
    {
      left: position.left + 10,
      top: position.top + 5,
      width: position.width - 20,
      height: position.height - 8,
    },
    { fontSize: 11.5, bold: true, color, alignment: "center", verticalAlignment: "middle" }
  );
}

function slide(presentation, background = colors.cloud) {
  const result = presentation.slides.add();
  result.background.fill = background;
  return result;
}

function buildDeck() {
  const presentation = Presentation.create({ slideSize: { width: 1280, height: 720 } });

  {
    const current = slide(presentation, colors.navy);
    chrome(current, 1, "Daily work AI", true);
    text(
      current,
      "Your work,\nready for you.",
      { left: 72, top: 165, width: 650, height: 160 },
      { fontSize: 54, bold: true, color: colors.white, verticalAlignment: "middle" }
    );
    text(
      current,
      "IntegrateWise connects the tools your team already uses and has the hard lifting done before you start the day.",
      { left: 76, top: 390, width: 610, height: 78 },
      { fontSize: 19, color: "#C6D5DF", verticalAlignment: "middle" }
    );
    rule(current, 76, 510, 130, colors.teal, 6);
    text(
      current,
      "THE HARD LIFTING, HANDLED. YOU STAY IN CONTROL.",
      { left: 76, top: 537, width: 510, height: 20 },
      { fontSize: 11, bold: true, color: colors.teal, charSpacing: 0.8 }
    );
    box(current, { left: 832, top: 142, width: 300, height: 300 }, "#0D4664", "#196484");
    box(current, { left: 878, top: 188, width: 208, height: 208 }, "#0A5771", "#15879B");
    box(current, { left: 924, top: 234, width: 116, height: 116 }, colors.teal, "none");
    text(
      current,
      "READY",
      { left: 933, top: 275, width: 98, height: 20 },
      { fontSize: 13, bold: true, color: colors.navy, alignment: "center" }
    );
    text(
      current,
      "Start with the work\nalready prepared.",
      { left: 824, top: 493, width: 320, height: 48 },
      { fontSize: 15, color: "#C6D5DF", alignment: "center" }
    );
  }

  {
    const current = slide(presentation);
    chrome(current, 2, "The daily grind");
    heading(
      current,
      "Too much of the day is spent\nfinding the work.",
      "People are the bridge between their tools—rebuilding context, checking status, and trying not to miss what changed."
    );
    card(
      current,
      { left: 72, top: 312, width: 344, height: 226 },
      "Search",
      "Where did I see that?",
      "A question sends people through CRM, email, chat, notes, support, and spreadsheets.",
      colors.rose
    );
    card(
      current,
      { left: 468, top: 312, width: 344, height: 226 },
      "Rebuild",
      "What happened yesterday?",
      "A task switch or day away means manually reconstructing the thread of work.",
      colors.amber
    );
    card(
      current,
      { left: 864, top: 312, width: 344, height: 226 },
      "Repeat",
      "What needs follow-through?",
      "The same information gathering, drafting, and checking is repeated again and again.",
      colors.teal
    );
  }

  {
    const current = slide(presentation, colors.navy);
    chrome(current, 3, "A better start to the day", true);
    heading(
      current,
      "I showed up.\nThe hard work was already in progress.",
      "IntegrateWise prepares the work around the user so they can spend their energy on judgment—not reconstruction.",
      true
    );
    const moments = [
      ["MORNING", "What changed? What needs me?"],
      ["PREPARING", "Everything for this work item, together."],
      ["DECIDING", "The signal, the evidence, the context."],
      ["RETURNING", "Where you left off—plus what changed."],
    ];
    moments.forEach(([label, detail], index) => {
      const left = 72 + index * 282;
      box(current, { left, top: 322, width: 246, height: 154 }, "#123E59", "#20506E");
      text(
        current,
        label,
        { left: left + 20, top: 346, width: 200, height: 18 },
        { fontSize: 10, bold: true, color: colors.teal, charSpacing: 0.9 }
      );
      text(
        current,
        detail,
        { left: left + 20, top: 385, width: 205, height: 54 },
        { fontSize: 16, bold: true, color: colors.white, verticalAlignment: "middle" }
      );
    });
    text(
      current,
      "Less hunting. Less context rebuilding. More time for the call only a person can make.",
      { left: 172, top: 545, width: 940, height: 28 },
      { fontSize: 17, color: "#C6D5DF", alignment: "center" }
    );
  }

  {
    const current = slide(presentation);
    chrome(current, 4, "The hard lifting");
    heading(
      current,
      "AI does the lifting\naround the work.",
      "It is not another chatbot to brief. It is the quiet preparation that makes each task easier to start and easier to finish."
    );
    const items = [
      ["FIND", "Bring the right information together."],
      ["REMEMBER", "Keep the thread when work gets interrupted."],
      ["NOTICE", "Surface the change that deserves attention."],
      ["ORGANIZE", "Prepare the context for the task at hand."],
      ["DRAFT", "Start at 70%, grounded in real work."],
      ["TRACK", "Make pending work and follow-through visible."],
    ];
    items.forEach(([label, detail], index) => {
      const column = index % 3;
      const row = Math.floor(index / 3);
      const left = 72 + column * 382;
      const top = 294 + row * 132;
      box(
        current,
        { left, top, width: 350, height: 102 },
        index === 2 ? colors.aqua : colors.white,
        colors.line
      );
      text(
        current,
        label,
        { left: left + 20, top: top + 20, width: 105, height: 18 },
        { fontSize: 10, bold: true, color: colors.teal, charSpacing: 0.9 }
      );
      text(
        current,
        detail,
        { left: left + 20, top: top + 50, width: 295, height: 30 },
        { fontSize: 14, bold: true, color: colors.ink, verticalAlignment: "middle" }
      );
    });
    text(
      current,
      "The user does not need to prompt the AI to rediscover the work. The context is already there.",
      { left: 72, top: 596, width: 830, height: 22 },
      { fontSize: 14, color: colors.slate }
    );
  }

  {
    const current = slide(presentation, "#EFFBFA");
    chrome(current, 5, "People stay in control");
    heading(
      current,
      "Useful AI does not run\nthe work on its own.",
      "It reads, connects, remembers, notices, and suggests. The user decides what happens next."
    );
    const allowed = [
      "Surface a change",
      "Assemble context",
      "Prepare a draft",
      "Track follow-through",
    ];
    const forbidden = [
      "Send without approval",
      "Change records",
      "Make the decision",
      "Hide uncertainty",
    ];
    box(current, { left: 72, top: 306, width: 520, height: 246 }, colors.white, colors.line);
    box(current, { left: 688, top: 306, width: 520, height: 246 }, colors.navy, "none");
    text(
      current,
      "AI CAN",
      { left: 98, top: 336, width: 160, height: 18 },
      { fontSize: 11, bold: true, color: colors.teal, charSpacing: 1 }
    );
    text(
      current,
      "AI NEVER",
      { left: 714, top: 336, width: 160, height: 18 },
      { fontSize: 11, bold: true, color: colors.teal, charSpacing: 1 }
    );
    allowed.forEach((value, index) =>
      pill(current, { left: 98, top: 378 + index * 36, width: 290, height: 28 }, value, colors.aqua)
    );
    forbidden.forEach((value, index) =>
      pill(
        current,
        { left: 714, top: 378 + index * 36, width: 290, height: 28 },
        value,
        "#123E59",
        colors.white
      )
    );
    text(
      current,
      "Nothing is sent, changed, or run without explicit user approval.",
      { left: 210, top: 596, width: 860, height: 23 },
      { fontSize: 15, bold: true, color: colors.ink, alignment: "center" }
    );
  }

  {
    const current = slide(presentation);
    chrome(current, 6, "One work item, ready");
    heading(
      current,
      "Open the work.\nEverything relevant is already there.",
      "The product turns scattered updates into a prepared place to understand, decide, and follow through."
    );
    box(current, { left: 72, top: 305, width: 550, height: 252 }, colors.white, colors.line);
    text(
      current,
      "ACME RENEWAL",
      { left: 98, top: 330, width: 220, height: 18 },
      { fontSize: 11, bold: true, color: colors.teal, charSpacing: 0.8 }
    );
    text(
      current,
      "Risk increased overnight",
      { left: 98, top: 367, width: 350, height: 28 },
      { fontSize: 21, bold: true, color: colors.ink }
    );
    text(
      current,
      "Executive engagement is down. Support activity increased. The last meeting noted an unresolved adoption concern.",
      { left: 98, top: 415, width: 438, height: 54 },
      { fontSize: 14, color: colors.slate }
    );
    pill(current, { left: 98, top: 500, width: 130, height: 28 }, "See the evidence", colors.aqua);
    box(current, { left: 684, top: 305, width: 524, height: 252 }, colors.navy, "none");
    text(
      current,
      "PREPARED FOR YOU",
      { left: 710, top: 330, width: 220, height: 18 },
      { fontSize: 11, bold: true, color: colors.teal, charSpacing: 0.8 }
    );
    text(
      current,
      "Executive follow-up draft",
      { left: 710, top: 367, width: 350, height: 28 },
      { fontSize: 21, bold: true, color: colors.white }
    );
    text(
      current,
      "A context-aware starting point based on recent meetings, engagement, and support history.",
      { left: 710, top: 415, width: 430, height: 48 },
      { fontSize: 14, color: "#C6D5DF" }
    );
    pill(
      current,
      { left: 710, top: 500, width: 150, height: 28 },
      "Review the draft",
      colors.teal,
      colors.navy
    );
  }

  {
    const current = slide(presentation, colors.navy);
    chrome(current, 7, "Your tools, one prepared workspace", true);
    heading(
      current,
      "Keep the tools.\nLose the scavenger hunt.",
      "IntegrateWise works with the systems already in use. The user sees the connected work, not the integration mechanics.",
      true
    );
    const tools = ["CRM", "Email", "Chat", "Support", "Notes", "Calendar"];
    tools.forEach((tool, index) => {
      const column = index % 3;
      const row = Math.floor(index / 3);
      const left = 188 + column * 304;
      const top = 326 + row * 82;
      pill(current, { left, top, width: 212, height: 44 }, tool, "#123E59", colors.white);
      if (index === 1 || index === 4) rule(current, left + 214, top + 21, 90, "#3C6D85", 2);
    });
    box(current, { left: 506, top: 496, width: 268, height: 64 }, colors.teal, "none");
    text(
      current,
      "YOUR WORK, READY",
      { left: 526, top: 519, width: 228, height: 20 },
      { fontSize: 13, bold: true, color: colors.navy, alignment: "center" }
    );
  }

  {
    const current = slide(presentation);
    chrome(current, 8, "The value people feel");
    heading(
      current,
      "Make the day easier\nwithout asking people to change how they work.",
      "The first value should be visible with a single role, a single workflow, and a single connected source of truth."
    );
    const values = [
      ["START READY", "Stop spending the first hour getting oriented."],
      ["MISS LESS", "See the change or risk before it becomes a surprise."],
      ["MOVE FASTER", "Start with the context and draft already prepared."],
      ["STAY IN CONTROL", "Review every recommendation before anything happens."],
    ];
    values.forEach(([label, detail], index) => {
      const column = index % 2;
      const row = Math.floor(index / 2);
      const left = 72 + column * 568;
      const top = 304 + row * 132;
      card(
        current,
        { left, top, width: 536, height: 102 },
        label,
        detail,
        "",
        index === 1 ? colors.amber : colors.teal
      );
    });
  }

  {
    const current = slide(presentation, "#EFFBFA");
    chrome(current, 9, "Start narrow, prove the relief");
    heading(
      current,
      "One role. One connected tool.\nOne daily pain made lighter.",
      "Start with the workflow users repeat every day, prove that they come back tomorrow, then expand from real work."
    );
    const stages = [
      ["01", "Connect", "Bring in the one source the role already trusts."],
      ["02", "Prepare", "Show the account, project, or issue with changes assembled."],
      ["03", "Notice", "Surface a small number of useful signals."],
      ["04", "Draft", "Prepare a reviewable next step from that context."],
    ];
    stages.forEach(([number, title, detail], index) => {
      const left = 72 + index * 284;
      box(current, { left, top: 324, width: 240, height: 178 }, colors.white, colors.line);
      text(
        current,
        number,
        { left: left + 22, top: 348, width: 45, height: 18 },
        { fontSize: 11, bold: true, color: colors.teal }
      );
      text(
        current,
        title,
        { left: left + 22, top: 383, width: 180, height: 24 },
        { fontSize: 17, bold: true }
      );
      text(
        current,
        detail,
        { left: left + 22, top: 423, width: 188, height: 48 },
        { fontSize: 12.5, color: colors.slate }
      );
      if (index < 3) rule(current, left + 240, 412, 44, colors.teal, 2);
    });
    text(
      current,
      "The proof is simple: would this person open it tomorrow morning?",
      { left: 200, top: 572, width: 880, height: 26 },
      { fontSize: 17, bold: true, color: colors.ink, alignment: "center" }
    );
  }

  {
    const current = slide(presentation, colors.navy);
    chrome(current, 10, "The close", true);
    text(
      current,
      "Your work,\nready for you.",
      { left: 72, top: 144, width: 620, height: 130 },
      { fontSize: 48, bold: true, color: colors.white, verticalAlignment: "middle" }
    );
    text(
      current,
      "The hard lifting, handled.\nYou stay in control.",
      { left: 76, top: 336, width: 520, height: 64 },
      { fontSize: 22, color: "#C6D5DF", verticalAlignment: "middle" }
    );
    rule(current, 76, 464, 130, colors.teal, 6);
    text(
      current,
      "CONNECT YOUR TOOLS. START WITH THE WORK ALREADY PREPARED.",
      { left: 76, top: 496, width: 605, height: 22 },
      { fontSize: 12, bold: true, color: colors.teal, charSpacing: 0.7 }
    );
    box(current, { left: 900, top: 172, width: 210, height: 210 }, "#0A5771", "#15879B");
    box(current, { left: 938, top: 210, width: 134, height: 134 }, colors.teal, "none");
    text(
      current,
      "READY\nWORK",
      { left: 948, top: 253, width: 114, height: 40 },
      { fontSize: 17, bold: true, color: colors.navy, alignment: "center" }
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
  for (const [index, current] of presentation.slides.items.entries()) {
    const png = await presentation.export({ slide: current, format: "png", scale: 1 });
    await writeBlob(path.join(previewDir, `slide-${String(index + 1).padStart(2, "0")}.png`), png);
  }
  const file = await PresentationFile.exportPptx(presentation);
  await file.save(output);
  console.log(output);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
