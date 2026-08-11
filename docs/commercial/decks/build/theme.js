// Shared IntegrateWise deck theme.
const C = {
  ink: "0E1330", // dominant dark
  navy: "1E2761", // supporting
  slate: "48507A", // muted body on light
  violet: "6E56F8", // sharp accent
  violetSoft: "EEEBFF", // tinted card
  ice: "CBD5F5", // light text on dark
  mist: "F4F6FC", // light card
  line: "DDE2F2",
  green: "1F9D6B",
  amber: "B8760A",
  red: "B3384A",
  white: "FFFFFF",
};

const F = { head: "Cambria", body: "Calibri" };

function deck(pptxgen) {
  const p = new pptxgen();
  p.layout = "LAYOUT_WIDE"; // 13.3 x 7.5
  p.defineSlideMaster({
    title: "LIGHT",
    background: { color: C.white },
  });
  return p;
}

// --- primitives -------------------------------------------------------------

// The repeated motif: a small solid violet square set left of a label.
function marker(s, x, y, color) {
  s.addShape("rect", { x, y, w: 0.1, h: 0.1, fill: { color: color || C.violet } });
}

function eyebrow(s, text, opts = {}) {
  const x = opts.x ?? 0.75,
    y = opts.y ?? 0.55;
  const col = opts.color ?? C.violet;
  marker(s, x, y + 0.055, col);
  s.addText(text.toUpperCase(), {
    x: x + 0.22,
    y,
    w: opts.w ?? 11.5,
    h: 0.22,
    fontFace: F.body,
    fontSize: 10.5,
    bold: true,
    charSpacing: 1.6,
    color: col,
    margin: 0,
    valign: "middle",
  });
}

function title(s, text, opts = {}) {
  s.addText(text, {
    x: opts.x ?? 0.75,
    y: opts.y ?? 0.85,
    w: opts.w ?? 11.8,
    h: opts.h ?? 0.85,
    fontFace: F.head,
    fontSize: opts.fontSize ?? 33,
    bold: true,
    color: opts.color ?? C.ink,
    margin: 0,
    valign: "top",
  });
}

function sub(s, text, opts = {}) {
  s.addText(text, {
    x: opts.x ?? 0.75,
    y: opts.y ?? 1.72,
    w: opts.w ?? 11.4,
    h: opts.h ?? 0.42,
    fontFace: F.body,
    fontSize: opts.fontSize ?? 14.5,
    color: opts.color ?? C.slate,
    margin: 0,
    valign: "top",
    italic: !!opts.italic,
  });
}

// Rounded tinted card.
function card(s, o) {
  s.addShape("roundRect", {
    x: o.x,
    y: o.y,
    w: o.w,
    h: o.h,
    rectRadius: 0.09,
    fill: { color: o.fill ?? C.mist },
    line: o.line === false ? { type: "none" } : { color: o.lineColor ?? C.line, width: 0.75 },
    shadow: o.shadow
      ? { type: "outer", angle: 90, blur: 8, offset: 0.03, opacity: 0.1, color: "1E2761" }
      : undefined,
  });
}

// Card with header + body text lines.
function textCard(s, o) {
  card(s, o);
  const px = o.x + 0.28;
  let cy = o.y + 0.24;
  if (o.tag) {
    marker(s, px, cy + 0.06, o.accent ?? C.violet);
    s.addText(o.tag.toUpperCase(), {
      x: px + 0.2,
      y: cy,
      w: o.w - 0.6,
      h: 0.2,
      fontFace: F.body,
      fontSize: 9.5,
      bold: true,
      charSpacing: 1.2,
      color: o.accent ?? C.violet,
      margin: 0,
      valign: "middle",
    });
    cy += 0.3;
  }
  if (o.head) {
    s.addText(o.head, {
      x: px,
      y: cy,
      w: o.w - 0.56,
      h: o.headH ?? 0.34,
      fontFace: F.head,
      fontSize: o.headSize ?? 16,
      bold: true,
      color: o.headColor ?? C.ink,
      margin: 0,
      valign: "top",
    });
    cy += (o.headH ?? 0.34) + 0.06;
  }
  if (o.body) {
    s.addText(o.body, {
      x: px,
      y: cy,
      w: o.w - 0.56,
      h: o.y + o.h - cy - 0.2,
      fontFace: F.body,
      fontSize: o.bodySize ?? 12,
      color: o.bodyColor ?? C.slate,
      margin: 0,
      valign: "top",
      lineSpacingMultiple: 1.12,
    });
  }
}

// Big stat block.
function stat(s, o) {
  s.addText(o.value, {
    x: o.x,
    y: o.y,
    w: o.w,
    h: 0.78,
    fontFace: F.head,
    fontSize: o.size ?? 46,
    bold: true,
    color: o.color ?? C.violet,
    margin: 0,
    valign: "middle",
  });
  s.addText(o.label, {
    x: o.x,
    y: o.y + 0.76,
    w: o.w,
    h: o.labelH ?? 0.62,
    fontFace: F.body,
    fontSize: 11.5,
    color: o.labelColor ?? C.slate,
    margin: 0,
    valign: "top",
    lineSpacingMultiple: 1.1,
  });
}

// Dark full-bleed slide background.
function darkBg(s) {
  s.background = { color: C.ink };
  s.addShape("rect", { x: 9.05, y: 0, w: 4.28, h: 7.5, fill: { color: C.navy } });
  s.addShape("roundRect", {
    x: 10.15,
    y: 1.55,
    w: 3.9,
    h: 3.9,
    rectRadius: 0.5,
    fill: { color: C.violet, transparency: 78 },
    line: { type: "none" },
  });
  s.addShape("roundRect", {
    x: 8.5,
    y: 4.4,
    w: 2.5,
    h: 2.5,
    rectRadius: 0.4,
    fill: { color: C.violet, transparency: 88 },
    line: { type: "none" },
  });
}

// Footer on light slides.
function foot(s, left, right) {
  s.addText(left, {
    x: 0.75,
    y: 6.92,
    w: 8.0,
    h: 0.26,
    fontFace: F.body,
    fontSize: 9,
    color: "9AA2C0",
    margin: 0,
    valign: "middle",
  });
  if (right)
    s.addText(right, {
      x: 9.0,
      y: 6.92,
      w: 3.55,
      h: 0.26,
      fontFace: F.body,
      fontSize: 9,
      color: "9AA2C0",
      margin: 0,
      valign: "middle",
      align: "right",
    });
}

// Numbered horizontal process flow.
function flow(s, items, o) {
  const y = o.y,
    h = o.h ?? 1.55;
  const gap = 0.22;
  const w = (11.8 - gap * (items.length - 1)) / items.length;
  items.forEach((it, i) => {
    const x = 0.75 + i * (w + gap);
    card(s, { x, y, w, h, fill: o.fill ?? C.mist });
    s.addText(String(i + 1).padStart(2, "0"), {
      x: x + 0.26,
      y: y + 0.18,
      w: 0.6,
      h: 0.26,
      fontFace: F.body,
      fontSize: 10.5,
      bold: true,
      color: C.violet,
      margin: 0,
      valign: "middle",
    });
    const headH = it.h.length > 16 ? 0.56 : 0.3;
    s.addText(it.h, {
      x: x + 0.26,
      y: y + 0.46,
      w: w - 0.52,
      h: headH,
      fontFace: F.head,
      fontSize: 13.5,
      bold: true,
      color: C.ink,
      margin: 0,
      valign: "top",
    });
    s.addText(it.b, {
      x: x + 0.26,
      y: y + 0.48 + headH,
      w: w - 0.52,
      h: h - 0.68 - headH,
      fontFace: F.body,
      fontSize: 10.5,
      color: C.slate,
      margin: 0,
      valign: "top",
      lineSpacingMultiple: 1.1,
    });
  });
}

module.exports = {
  C,
  F,
  deck,
  marker,
  eyebrow,
  title,
  sub,
  card,
  textCard,
  stat,
  darkBg,
  foot,
  flow,
};
