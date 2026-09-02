"""Programmatic QA for spineworkspace-pitch.pptx: bounds, overflow estimate, text overlap."""
import os

from pptx import Presentation
from pptx.util import Emu

HERE = os.path.dirname(os.path.abspath(__file__))
prs = Presentation(os.path.join(HERE, "spineworkspace-pitch.pptx"))
SW, SH = prs.slide_width, prs.slide_height
issues = 0


def walk(shapes):
    for sp in shapes:
        if sp.shape_type == 6:
            yield from walk(sp.shapes)
        else:
            yield sp


for idx, slide in enumerate(prs.slides, 1):
    boxes = []
    for sp in walk(slide.shapes):
        if sp.left is None:
            continue
        l, t, w, h = sp.left, sp.top, sp.width or 0, sp.height or 0
        # fully outside canvas
        if l >= SW or t >= SH or l + w <= 0 or t + h <= 0:
            print(f"S{idx}: OFF-CANVAS {sp.shape_id} at ({Emu(l).inches:.2f},{Emu(t).inches:.2f})")
            issues += 1
            continue
        if not getattr(sp, "has_text_frame", False) or not sp.text_frame.text.strip():
            continue
        txt = sp.text_frame.text.strip()
        for bad in ("lorem", "TODO", "[insert", "xxx", "Click to add"):
            if bad.lower() in txt.lower():
                print(f"S{idx}: PLACEHOLDER {bad!r} in {txt[:40]!r}")
                issues += 1
        # crude single-line width estimate: longest paragraph vs box width
        widest = 0
        for p in sp.text_frame.paragraphs:
            size = max((r.font.size.pt if r.font.size else 12) for r in p.runs) if p.runs else 12
            est = sum(len(r.text) for r in p.runs) * size * 0.0075  # ~0.54em avg Inter, in inches
            widest = max(widest, est)
        box_w = Emu(w).inches
        box_lines_cap = max(1, int(Emu(h).inches / (size * 1.25 / 72))) if size else 1
        # flag only if est width far exceeds what wrap can absorb
        if widest > box_w * (box_lines_cap + 0.35):
            print(f"S{idx}: OVERFLOW? est {widest:.2f}in > box {box_w:.2f}in x{box_lines_cap} — {txt[:48]!r}")
            issues += 1
        boxes.append((sp.shape_id, l, t, w, h, txt[:32]))

    for i in range(len(boxes)):
        for j in range(i + 1, len(boxes)):
            _, l1, t1, w1, h1, x1 = boxes[i]
            _, l2, t2, w2, h2, x2 = boxes[j]
            ox = max(0, min(l1 + w1, l2 + w2) - max(l1, l2))
            oy = max(0, min(t1 + h1, t2 + h2) - max(t1, t2))
            inter = ox * oy
            small = min(w1 * h1, w2 * h2) or 1
            if inter / small > 0.35:
                print(f"S{idx}: TEXT OVERLAP {x1!r} <-> {x2!r} ({inter / small:.0%})")
                issues += 1

print("QA issues:", issues)
