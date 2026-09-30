"""SpineWorkspace pitch deck — 10 slides, dark enterprise theme.

Built on the repo's design-system v1 foundation tokens and the canonical
product language in docs/canonical/00-SPINEWORKSPACE-SPINEWORKSPACE-CANON.md.

Usage: python3 marketing-kit/deck/build.py
"""
import os

from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_CONNECTOR, MSO_SHAPE
from pptx.enum.text import MSO_ANCHOR, PP_ALIGN
from pptx.util import Emu, Inches, Pt

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "spineworkspace-pitch.pptx")

# design-system v1 (dark) foundation tokens
BG = RGBColor(0x0F, 0x11, 0x15)
CARD = RGBColor(0x16, 0x1A, 0x22)
ELEV = RGBColor(0x1C, 0x21, 0x2B)
LINE = RGBColor(0x26, 0x2B, 0x35)
LINE2 = RGBColor(0x34, 0x3B, 0x47)
TXT = RGBColor(0xE6, 0xE8, 0xEC)
HI = RGBColor(0xF4, 0xF6, 0xFA)
MUTED = RGBColor(0x9A, 0xA3, 0xB2)
FAINT = RGBColor(0x6E, 0x76, 0x86)
PRI = RGBColor(0x00, 0xA1, 0xE0)
PRI_HV = RGBColor(0x4D, 0xB8, 0xEC)
DEEP = RGBColor(0x01, 0x76, 0xD3)

FONT = "Inter"
W, H = 13.333, 7.5

prs = Presentation()
prs.slide_width = Inches(W)
prs.slide_height = Inches(H)
BLANK = prs.slide_layouts[6]


def slide_new():
    s = prs.slides.add_slide(BLANK)
    s.background.fill.solid()
    s.background.fill.fore_color.rgb = BG
    return s


def _spc(run, val):
    """Character tracking in 1/100 pt."""
    run.font._rPr.set("spc", str(val))


def text(s, x, y, w, h, runs, size=14, color=TXT, bold=False, align=PP_ALIGN.LEFT,
         anchor=MSO_ANCHOR.TOP, line=1.12, caps_spc=None, wrap=True):
    """runs: str, or list of (txt, {bold/color/size}) tuples."""
    tb = s.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    tf = tb.text_frame
    tf.word_wrap = wrap
    tf.vertical_anchor = anchor
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
    if isinstance(runs, str):
        runs = [(runs, {})]
    for i, item in enumerate(runs):
        txt, o = (item if isinstance(item, tuple) else (item, {}))
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.alignment = o.get("align", align)
        p.line_spacing = o.get("line", line)
        if o.get("space_before"):
            p.space_before = Pt(o["space_before"])
        for j, seg in enumerate(txt.split("\n")):
            if j > 0:
                br = p.add_run()
                br._r.append(br._r.makeelement("{http://schemas.openxmlformats.org/drawingml/2006/main}br", {}))
            r = p.add_run()
            r.text = seg
            r.font.name = FONT
            r.font.size = Pt(o.get("size", size))
            r.font.bold = o.get("bold", bold)
            r.font.color.rgb = o.get("color", color)
            if o.get("caps_spc", caps_spc):
                _spc(r, o.get("caps_spc", caps_spc))
    return tb


def shape(s, kind, x, y, w, h, fill=None, line_color=None, line_w=0.75, radius=None):
    sp = s.shapes.add_shape(kind, Inches(x), Inches(y), Inches(w), Inches(h))
    sp.shadow.inherit = False
    if fill is None:
        sp.fill.background()
    else:
        sp.fill.solid()
        sp.fill.fore_color.rgb = fill
    if line_color is None:
        sp.line.fill.background()
    else:
        sp.line.color.rgb = line_color
        sp.line.width = Pt(line_w)
    if radius is not None and kind == MSO_SHAPE.ROUNDED_RECTANGLE:
        sp.adjustments[0] = radius
    tf = sp.text_frame
    tf.word_wrap = True
    tf.margin_left = tf.margin_right = Inches(0.08)
    tf.margin_top = tf.margin_bottom = Inches(0.04)
    return sp


def hline(s, x, y, w, color=LINE, weight=0.75):
    c = s.shapes.add_connector(MSO_CONNECTOR.STRAIGHT, Inches(x), Inches(y), Inches(x + w), Inches(y))
    c.line.color.rgb = color
    c.line.width = Pt(weight)
    c.shadow.inherit = False
    return c


def vline(s, x, y, h, color=LINE2, weight=1.5):
    c = s.shapes.add_connector(MSO_CONNECTOR.STRAIGHT, Inches(x), Inches(y), Inches(x), Inches(y + h))
    c.line.color.rgb = color
    c.line.width = Pt(weight)
    c.shadow.inherit = False
    return c


def eyebrow(s, label, x=0.55, y=0.42):
    shape(s, MSO_SHAPE.RECTANGLE, x, y + 0.055, 0.13, 0.13, fill=PRI)
    text(s, x + 0.26, y, 9.5, 0.3, [(label.upper(), {"caps_spc": 300})], size=12, color=PRI_HV, bold=True)


def chrome(s, idx, total=10):
    text(s, 0.55, 7.06, 6, 0.3, [("SPINEWORKSPACE  ·  BY SPINEWORKSPACE", {"caps_spc": 250})],
         size=10, color=FAINT)
    text(s, 12.35, 7.06, 0.45, 0.3, f"{idx:02d}", size=10, color=FAINT, align=PP_ALIGN.RIGHT)


def notes(s, txt):
    s.notes_slide.notes_text_frame.text = txt


# ── 1 · Cover ────────────────────────────────────────────────────────────────
s = slide_new()
glow = shape(s, MSO_SHAPE.OVAL, 7.1, -2.3, 9.5, 9.5, fill=PRI)
glow.fill.transparency = 0.93

s.shapes.add_picture(os.path.join(HERE, "assets", "logomark.png"), Inches(0.55), Inches(0.5), Inches(0.62), Inches(0.62))
text(s, 1.32, 0.62, 4, 0.4, "SpineWorkspace", size=16, color=HI, bold=True)
text(s, 9.6, 0.68, 3.18, 0.3, [("BY SPINEWORKSPACE", {"caps_spc": 280})], size=10.5, color=FAINT, align=PP_ALIGN.RIGHT)

eyebrow(s, "The Self-Organizing Workspace", y=1.72)
text(s, 0.52, 2.18, 10.5, 3.2, [
    ("One spine.\nEvery operation.", {}),
    ("Governed.", {"color": PRI_HV}),
], size=54, bold=True, line=1.04)
text(s, 0.55, 5.05, 8.6, 1.0,
     "The workspace where humans and AI work on the same business context — with separate "
     "continuity, governed execution, and one continuous work loop.",
     size=15.5, color=MUTED, line=1.4)

# spine visual, right
vline(s, 11.55, 1.55, 4.9, color=PRI, weight=2.25)
for ny in (2.35, 3.55, 4.75):
    shape(s, MSO_SHAPE.OVAL, 11.475, ny - 0.075, 0.15, 0.15, fill=PRI)
    shape(s, MSO_SHAPE.OVAL, 11.395, ny - 0.155, 0.31, 0.31, fill=None, line_color=PRI, line_w=1)
    hline(s, 10.85, ny, 0.5, color=LINE2, weight=1)
    hline(s, 11.75, ny, 0.5, color=LINE2, weight=1)
hub = shape(s, MSO_SHAPE.ROUNDED_RECTANGLE, 11.14, 0.62, 0.82, 0.82, fill=ELEV, line_color=PRI, line_w=1.25, radius=0.24)
text(s, 11.14, 0.86, 0.82, 0.4, "◉", size=17, color=PRI_HV, align=PP_ALIGN.CENTER)

text(s, 0.55, 6.35, 6, 0.3, [("ONE SPINE. EVERY OPERATION. GOVERNED.", {"caps_spc": 260})],
     size=11, color=FAINT, bold=True)
chrome(s, 1)
notes(s, "Open with the one-liner: SpineWorkspace is the workspace where humans and AI work on the same business context. Everything else in the deck is mechanism behind that sentence.")

# ── 2 · Problem ──────────────────────────────────────────────────────────────
s = slide_new()
eyebrow(s, "The Problem")
text(s, 0.55, 1.02, 11.5, 0.7, [("Work is fragmented. ", {}), ("AI made it worse.", {"color": PRI_HV})],
     size=30, bold=True, color=HI)

rows = [
    ("Context lives in the tools", "What changed, who decided what, what is actually true — rebuilt by hand every morning."),
    ("Decisions live in chat", "The reasoning behind work scatters across threads and inboxes, detached from the work itself."),
    ("AI lives in a separate tab", "It knows none of your business context, carries no authority, and leaves no accountable trail."),
]
ry = 2.25
for lead, desc in rows:
    shape(s, MSO_SHAPE.OVAL, 0.57, ry + 0.09, 0.12, 0.12, fill=PRI)
    text(s, 0.92, ry, 5.6, 0.35, lead, size=16.5, bold=True, color=HI)
    text(s, 0.92, ry + 0.38, 5.5, 0.75, desc, size=12.5, color=MUTED, line=1.3)
    ry += 1.42

def chip_box(s, x, y, w, h, label, dashed=False, small=False):
    sp = shape(s, MSO_SHAPE.ROUNDED_RECTANGLE, x, y, w, h, fill=CARD, line_color=LINE2 if not dashed else LINE, line_w=1, radius=0.18)
    text(s, x, y + h / 2 - 0.13, w, 0.3, [(label, {"caps_spc": 160})],
         size=9.5 if small else 11, color=MUTED, align=PP_ALIGN.CENTER, bold=True)
    return sp

panel = shape(s, MSO_SHAPE.ROUNDED_RECTANGLE, 7.15, 1.9, 5.6, 2.15, fill=CARD, line_color=LINE, line_w=1, radius=0.06)
text(s, 7.45, 2.08, 5, 0.3, [("TODAY — TOOLS WITHOUT CONTEXT", {"caps_spc": 200})], size=10.5, color=FAINT, bold=True)
for cx, cy, lbl in ((7.5, 2.55, "CRM"), (9.15, 2.55, "CHAT"), (10.8, 2.55, "DOCS"),
                    (7.5, 3.35, "SHEETS"), (9.15, 3.35, "TICKETS"), (10.8, 3.35, "AI TAB")):
    chip_box(s, cx, cy, 1.45, 0.5, lbl, dashed=True)
shape(s, MSO_SHAPE.DOWN_ARROW, 9.72, 4.16, 0.45, 0.48, fill=LINE2)

panel = shape(s, MSO_SHAPE.ROUNDED_RECTANGLE, 7.15, 4.78, 5.6, 2.0, fill=ELEV, line_color=PRI, line_w=1.25, radius=0.06)
text(s, 7.45, 4.96, 5, 0.3, [("SPINEWORKSPACE — ONE GOVERNED SPINE", {"caps_spc": 200})], size=10.5, color=PRI_HV, bold=True)
vline(s, 8.0, 5.42, 1.15, color=PRI, weight=2)
for ny, lbl in ((5.5, "HUMAN WORKBENCH"), (6.12, "AI WORKBENCH"), (6.74, "GOVERNED EXECUTION")):
    shape(s, MSO_SHAPE.OVAL, 7.925, ny - 0.055, 0.11, 0.11, fill=PRI)
    chip_box(s, 8.45, ny - 0.21, 2.6, 0.44, lbl, small=True)
text(s, 11.3, 5.6, 1.3, 0.7, "Same context,\nevery actor", size=10.5, color=MUTED, line=1.3)
chrome(s, 2)
notes(s, "Frame the problem as a continuity problem, not a tool problem. The AI tab row is the hook: AI without business context is just a chatbot.")

# ── 3 · What SpineWorkspace is ───────────────────────────────────────────────
s = slide_new()
eyebrow(s, "What SpineWorkspace Is")
text(s, 0.55, 1.02, 11.5, 0.7, [("One workspace. ", {}), ("Five constitutional parts.", {"color": PRI_HV})],
     size=30, bold=True, color=HI)

parts = [
    ("HUMAN\nWORKBENCH", "the human operating experience"),
    ("AI\nWORKBENCH", "where Twin and Spine Agents operate"),
    ("SHARED\nBUSINESS CONTEXT", "one reality, not copies"),
    ("SEPARATE\nCONTINUITY", "personal · AI · organizational"),
    ("GOVERNED\nEXECUTION", "authority before action"),
]
px, pw, gap = 0.55, 2.32, 0.30
for i, (lbl, sub) in enumerate(parts):
    accent = i == 2
    sp = shape(s, MSO_SHAPE.ROUNDED_RECTANGLE, px + i * (pw + gap), 2.35, pw, 1.72,
               fill=ELEV if accent else CARD,
               line_color=PRI if accent else LINE, line_w=1.25 if accent else 1, radius=0.09)
    text(s, px + i * (pw + gap), 2.62, pw, 0.75, lbl.replace("\n", " "), size=13.5, bold=True,
         color=PRI_HV if accent else HI, align=PP_ALIGN.CENTER, line=1.15)
    text(s, px + i * (pw + gap) + 0.12, 3.55, pw - 0.24, 0.45, sub, size=10.5, color=MUTED,
         align=PP_ALIGN.CENTER, line=1.2)
    if i < 4:
        text(s, px + (i + 1) * (pw + gap) - gap, 2.98, gap, 0.4, "+", size=20, color=FAINT,
             align=PP_ALIGN.CENTER, bold=True)

text(s, 0.55, 4.85, 11.5, 0.5, [("“The projection changes. The business reality does not.”", {"color": HI})],
     size=17, bold=True)
text(s, 0.55, 5.5, 11.0, 0.9,
     "The Human Workbench and the AI Workbench are two projections over the same business reality — "
     "not two applications sharing a database. Each side augments the Spine with its own continuity, "
     "never with its own truth.",
     size=13, color=MUTED, line=1.4)
chrome(s, 3)
notes(s, "This is the constitutional rule from the Founder Canon. If the audience remembers one slide, it is this one: five parts, one workspace, constituted by the Business Context Spine.")

# ── 4 · How it works ─────────────────────────────────────────────────────────
s = slide_new()
eyebrow(s, "How It Works")
text(s, 0.55, 1.02, 11.5, 0.7, [("From connected systems to ", {}), ("reconciled outcomes.", {"color": PRI_HV})],
     size=30, bold=True, color=HI)

steps = [
    ("01 · CONNECT", "Identity, connectivity and discovery across the software your business already runs on."),
    ("02 · ASSEMBLE", "Business context is ingested, normalized and assembled into the Business Context Spine."),
    ("03 · PROJECT", "Every person and AI receives a compiled projection: work, context, evidence, permitted actions."),
    ("04 · RECONCILE", "Governed actions run; results are verified against reality and retained as organizational memory."),
]
sx, sw, sy = 0.55, 3.11, 2.45
for i, (lbl, desc) in enumerate(steps):
    x = sx + i * (sw + 0.10)
    last = i == 3
    sp = shape(s, MSO_SHAPE.CHEVRON, x, sy, sw, 1.0,
               fill=DEEP if last else CARD,
               line_color=None if last else LINE2, line_w=1)
    sp.adjustments[0] = 0.28
    text(s, x + 0.42, sy + 0.34, sw - 0.75, 0.4, [(lbl, {"caps_spc": 140})],
         size=14, bold=True, color=RGBColor(0xFF, 0xFF, 0xFF) if last else HI)
    text(s, x + 0.42, sy + 1.3, sw - 0.62, 1.3, desc, size=12, color=MUTED, line=1.35)

band = shape(s, MSO_SHAPE.ROUNDED_RECTANGLE, 0.55, 5.45, 12.23, 0.95, fill=ELEV, line_color=LINE, line_w=1, radius=0.12)
text(s, 0.95, 5.68, 11.5, 0.5, [
    ("Done means reconciled.  ", {"bold": True, "color": PRI_HV}),
    ("Execution closes only after verification against the real business state — never because a provider returned success.", {"color": TXT}),
], size=14)
chrome(s, 4)
notes(s, "Walk the chain left to right. Land on the band: provider success is not business completion — reconciliation is the differentiator.")

# ── 5 · Tier-0 Spine ─────────────────────────────────────────────────────────
s = slide_new()
eyebrow(s, "Tier-0 · The Semantic Foundation")
text(s, 0.55, 1.02, 12.0, 0.7, [("The Spine gives work its ", {}), ("business context.", {"color": PRI_HV})],
     size=30, bold=True, color=HI)
text(s, 0.55, 1.68, 11.5, 0.75,
     "Not a workspace with a Spine — a workspace constituted by it. A view without context is a table; an action without it is an untyped write; an agent without it is a script.",
     size=12.5, color=MUTED, line=1.3)

spine_bar = shape(s, MSO_SHAPE.ROUNDED_RECTANGLE, 3.17, 2.5, 7.0, 0.85,
                  fill=ELEV, line_color=PRI, line_w=1.5, radius=0.1)
text(s, 3.17, 2.66, 7.0, 0.35, [("BUSINESS CONTEXT SPINE", {"caps_spc": 220})],
     size=15, bold=True, color=HI, align=PP_ALIGN.CENTER)
text(s, 3.17, 3.02, 7.0, 0.3, [("THE SEMANTIC SUBSTRATE", {"caps_spc": 300})],
     size=9.5, color=PRI_HV, align=PP_ALIGN.CENTER, bold=True)

vline(s, 6.67, 3.35, 0.35, color=LINE2, weight=1.5)
branches = [
    ("HUMAN", "Human Workbench\nPersonal Contextual Memory"),
    ("AI", "AI Workbench\nAI Continuity Memory"),
    ("ORGANIZATION", "Shared Work\nOrganizational Memory"),
]
bx, bw = 1.87, 3.1
for i, (lbl, sub) in enumerate(branches):
    x = bx + i * (bw + 0.35)
    shape(s, MSO_SHAPE.ROUNDED_RECTANGLE, x, 3.7, bw, 1.02, fill=CARD, line_color=LINE, line_w=1, radius=0.1)
    text(s, x, 3.84, bw, 0.3, [(lbl, {"caps_spc": 200})], size=12, bold=True, color=HI, align=PP_ALIGN.CENTER)
    text(s, x, 4.16, bw, 0.5, sub, size=10, color=MUTED, align=PP_ALIGN.CENTER, line=1.25)
vline(s, 6.67, 4.72, 0.33, color=LINE2, weight=1.5)

exec_bar = shape(s, MSO_SHAPE.ROUNDED_RECTANGLE, 4.57, 5.05, 4.2, 0.6, fill=CARD, line_color=LINE2, line_w=1, radius=0.14)
text(s, 4.57, 5.19, 4.2, 0.3, [("GOVERNED EXECUTION", {"caps_spc": 220})], size=12, bold=True, color=HI, align=PP_ALIGN.CENTER)
vline(s, 6.67, 5.65, 0.33, color=LINE2, weight=1.5)
out_bar = shape(s, MSO_SHAPE.ROUNDED_RECTANGLE, 2.92, 5.98, 7.5, 0.6, fill=CARD, line_color=LINE, line_w=1, radius=0.14)
text(s, 2.92, 6.12, 7.5, 0.3, [
    ("OUTCOME · EVIDENCE · STATE ", {"caps_spc": 160, "color": MUTED}),
    ("→ RECONCILIATION → SPINE", {"caps_spc": 160, "color": PRI_HV}),
], size=11.5, bold=True, align=PP_ALIGN.CENTER)
chrome(s, 5)
notes(s, "Tier-0 from the canon: Business Context is the semantic foundation. Everything below is mechanism. Close with the loop — outcomes reconcile back into the Spine.")

# ── 6 · Ownership ────────────────────────────────────────────────────────────
s = slide_new()
eyebrow(s, "The Operating Principle")
text(s, 0.55, 1.02, 11.5, 0.7, [("Humans govern. ", {}), ("AI helps.", {"color": PRI_HV})],
     size=30, bold=True, color=HI)
text(s, 0.55, 1.72, 11.5, 0.4,
     "Every actor has a bounded responsibility — no component owns context, authority, execution and truth at once.",
     size=13, color=MUTED)

cols = [
    ("HUMANS OWN", PRI_HV, [
        ("Intent", "Goals, priorities, what matters now."),
        ("Judgment", "Ambiguity, trade-offs, ethics, business meaning."),
        ("Authority", "Approve, deny, delegate or escalate consequential actions."),
        ("Accountability", "Customer, financial, legal, people and operational decisions."),
    ]),
    ("AGENTS OWN", HI, [
        ("Context assembly", "Records, history, relationships, evidence, current work."),
        ("Preparation", "Drafts, plans, briefs, tasks and decision material."),
        ("Monitoring", "Changes, deadlines, health signals, exceptions."),
        ("Continuity", "AI working memory across sessions, models and handoffs."),
    ]),
]
for ci, (head, hc, rows6) in enumerate(cols):
    x = 0.55 + ci * 6.35
    text(s, x, 2.42, 5.7, 0.3, [(head, {"caps_spc": 240})], size=12, bold=True, color=hc)
    ry = 2.85
    for t, d in rows6:
        hline(s, x, ry - 0.12, 5.7)
        text(s, x, ry, 5.7, 0.3, t, size=14.5, bold=True, color=HI)
        text(s, x, ry + 0.33, 5.6, 0.55, d, size=11.5, color=MUTED, line=1.25)
        ry += 0.94
text(s, 0.55, 6.6, 11.5, 0.35, [("NO AGENT GRANTS ITSELF ACCESS  ·  NO ACTION SKIPS GOVERNANCE", {"caps_spc": 220})],
     size=11, bold=True, color=FAINT)
chrome(s, 6)
notes(s, "Humans are not reduced to approval buttons — they remain the accountable actors. Agents are not autonomous authorities — every action is bounded and auditable.")

# ── 7 · Governance ───────────────────────────────────────────────────────────
s = slide_new()
eyebrow(s, "Governed by Design")
text(s, 0.55, 1.02, 11.5, 0.7, [("AI never outranks ", {}), ("your authority.", {"color": PRI_HV})],
     size=30, bold=True, color=HI)

eq = [("USER THOUGHT", CARD, LINE), ("≠", None, None), ("AI INFERENCE", CARD, LINE),
      ("≠", None, None), ("ORGANIZATIONAL TRUTH", ELEV, PRI)]
ex, ew, egap = 1.02, 3.1, 0.62
x = ex
for lbl, fill, lc in eq:
    if fill is None:
        text(s, x, 2.28, egap, 0.6, "≠", size=28, bold=True, color=PRI_HV, align=PP_ALIGN.CENTER)
        x += egap
        continue
    shape(s, MSO_SHAPE.ROUNDED_RECTANGLE, x, 2.2, ew, 0.78, fill=fill, line_color=lc, line_w=1.25, radius=0.12)
    text(s, x, 2.44, ew, 0.35, [(lbl, {"caps_spc": 160})], size=12.5, bold=True, color=HI, align=PP_ALIGN.CENTER)
    x += ew
text(s, 0.55, 3.28, 12.2, 0.35, "Governed promotion is the only path into organizational truth.",
     size=12.5, color=FAINT, align=PP_ALIGN.CENTER)

grows = [
    ("Every actor carries identity", "Tenant scope, assigned purpose, defined capabilities, a policy boundary and an audit trail — for your Twin and every Spine Agent."),
    ("Humans own the consequential call", "Your Twin prepares the work, the capability layer executes it, and governance decides whether approval is required."),
    ("Done means reconciled", "Execution closes only after verification and reconciliation against the real business state."),
]
gy = 4.0
for t, d in grows:
    shape(s, MSO_SHAPE.OVAL, 0.57, gy + 0.08, 0.12, 0.12, fill=PRI)
    text(s, 0.92, gy, 11.6, 0.3, t, size=14.5, bold=True, color=HI)
    text(s, 0.92, gy + 0.34, 11.6, 0.35, d, size=12, color=MUTED)
    gy += 0.82

text(s, 0.55, 6.5, 12.2, 0.35, [
    ("CAPABILITY: WHAT COULD BE DONE", {"caps_spc": 180, "color": FAINT}),
    ("   →   ", {"color": PRI, "bold": True}),
    ("GOVERNANCE: WHAT MAY BE DONE", {"caps_spc": 180, "color": FAINT}),
    ("   →   ", {"color": PRI, "bold": True}),
    ("HERMES: WHAT WAS APPROVED", {"caps_spc": 180, "color": FAINT}),
], size=10.5, bold=True)
chrome(s, 7)
notes(s, "The memory rule is the trust anchor: user thought, AI inference and cache content never silently become organizational truth. Then the separation of powers: capability, governance, Hermes.")

# ── 8 · Five views ───────────────────────────────────────────────────────────
s = slide_new()
eyebrow(s, "Projection")
text(s, 0.55, 1.02, 11.5, 0.7, [("One business reality. ", {}), ("Five distinct views.", {"color": PRI_HV})],
     size=30, bold=True, color=HI)

views = [
    ("USER VIEW", "The person doing business work", "What is my work, what does it mean, what should I do next?"),
    ("PLATFORM VIEW", "Authorized platform operators", "Is the substrate healthy, configured, connected and governed?"),
    ("PACKAGE VIEW", "Whoever installs and governs packages", "What is available, installed, versioned and permitted here?"),
    ("PIPELINE EXECUTIONS", "Operators, and audit", "Did information enter, normalize and promote correctly?"),
    ("AGENTIC EXECUTIONS", "Governance, and the responsible human", "What did an agent do, under what authority, with what evidence?"),
]
vy = 2.1
for name, aud, q in views:
    hline(s, 0.55, vy - 0.14, 12.23)
    text(s, 0.55, vy, 3.0, 0.3, [(name, {"caps_spc": 140})], size=13, bold=True, color=HI)
    text(s, 3.75, vy + 0.02, 3.4, 0.55, aud, size=11.5, color=MUTED)
    text(s, 7.35, vy + 0.02, 5.4, 0.55, q, size=11.5, color=TXT)
    vy += 0.83
hline(s, 0.55, vy - 0.14, 12.23)
text(s, 0.55, 6.45, 11.5, 0.4, [("“The projection changes. The business reality does not.”", {"color": PRI_HV})],
     size=14, bold=True)
chrome(s, 8)
notes(s, "Collapsing the five views breaks all five. Pipeline detail in the user view leaks infrastructure into daily work; user framing in the platform view hides operational reality.")

# ── 9 · SpineWorkspace substrate ──────────────────────────────────────────────
s = slide_new()
eyebrow(s, "The Infrastructure Underneath")
text(s, 0.55, 1.02, 12.2, 0.7, [("SpineWorkspace runs the substrate. ", {}), ("SpineWorkspace runs the work.", {"color": PRI_HV})],
     size=28, bold=True, color=HI)

flow = ["IW ONE AUTH", "CONNECTIVITY", "DISCOVERY", "ACTIVATION", "INGESTION", "BUSINESS CONTEXT SPINE",
        "PROJECTION", "WORKBENCHES", "CAPABILITY FABRIC", "GOVERNANCE", "HERMES EXECUTION", "RECONCILIATION"]
fx, fw, fgap = 0.55, 1.93, 0.13
for i, lbl in enumerate(flow):
    r, c = divmod(i, 6)
    x = fx + c * (fw + fgap)
    y = 2.3 + r * 1.06
    accent = lbl == "BUSINESS CONTEXT SPINE"
    shape(s, MSO_SHAPE.ROUNDED_RECTANGLE, x, y, fw, 0.72,
          fill=ELEV if accent else CARD, line_color=PRI if accent else LINE, line_w=1.25 if accent else 1, radius=0.14)
    text(s, x + 0.04, y + 0.16, fw - 0.08, 0.5, [(lbl, {"caps_spc": 90})],
         size=9.5, bold=True, color=PRI_HV if accent else TXT, align=PP_ALIGN.CENTER, line=1.1)
    if c < 5:
        text(s, x + fw - 0.02, y + 0.18, fgap + 0.06, 0.4, "→", size=12, color=FAINT, align=PP_ALIGN.CENTER)

text(s, 0.55, 4.85, 12.2, 0.75, [
    ("SpineWorkspace provides the infrastructure substrate — identity, connectivity, the Spine, capabilities, governance, execution and continuity.  ", {"color": MUTED}),
    ("SpineWorkspace is the business work environment on top.", {"color": HI, "bold": True}),
], size=13.5, line=1.4)
text(s, 0.55, 5.85, 12.2, 0.6,
     "The architecture is complex so the experience does not have to be. OODA, projections, model routing and reconciliation are internal — users see relevant work, assembled context, and verified outcomes.",
     size=12, color=MUTED, line=1.35)
chrome(s, 9)
notes(s, "Position the two brands precisely: SpineWorkspace is the company and the platform substrate; SpineWorkspace is the product the customer buys and logs into.")

# ── 10 · Closing ─────────────────────────────────────────────────────────────
s = slide_new()
glow = shape(s, MSO_SHAPE.OVAL, 3.4, 0.2, 6.5, 6.5, fill=PRI)
glow.fill.transparency = 0.94

s.shapes.add_picture(os.path.join(HERE, "assets", "logomark.png"), Inches(6.24), Inches(1.05), Inches(0.85), Inches(0.85))
text(s, 1.67, 2.35, 10, 1.0, [("Start Workspace ", {}), ("Free.", {"color": PRI_HV})],
     size=44, bold=True, color=HI, align=PP_ALIGN.CENTER)
text(s, 1.67, 3.5, 10, 0.4, [("ACTIVATION.SPINEWORKSPACE.COM", {"caps_spc": 320})],
     size=15, bold=True, color=PRI_HV, align=PP_ALIGN.CENTER)
text(s, 1.67, 4.35, 10, 0.4, "The workspace where humans and AI work on the same business context.",
     size=14, color=MUTED, align=PP_ALIGN.CENTER)
hline(s, 5.42, 5.25, 2.5, color=LINE2)
text(s, 1.67, 5.5, 10, 0.35, [("ONE SPINE. EVERY OPERATION. GOVERNED.", {"caps_spc": 300})],
     size=11.5, bold=True, color=FAINT, align=PP_ALIGN.CENTER)
chrome(s, 10)
notes(s, "Close on the CTA. Activation is self-serve; enterprise onboarding with governed connector setup is available.")

prs.save(OUT)
print("saved", OUT, "—", len(prs.slides._sldIdLst), "slides")
