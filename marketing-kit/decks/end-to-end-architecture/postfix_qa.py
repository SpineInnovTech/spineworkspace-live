import zipfile, re, shutil, math, sys

SRC = sys.argv[1] if len(sys.argv) > 1 else "the-evolution-of-ai-agents.pptx"
TMP = SRC + ".tmp"

# 1) strip duplicate <a:pPr> inside each paragraph (keep first)
def fix_para(m):
    body = m.group(1)
    prs = list(re.finditer(r'<a:pPr(?:[^>]*/>|[^>]*>.*?</a:pPr>)', body, re.S))
    if len(prs) > 1:
        out = body
        for mm in reversed(prs[1:]):
            out = out[:mm.start()] + out[mm.end():]
        return "<a:p>" + out + "</a:p>"
    return m.group(0)

zin = zipfile.ZipFile(SRC)
zout = zipfile.ZipFile(TMP, "w", zipfile.ZIP_DEFLATED)
fixed = 0
for item in zin.infolist():
    data = zin.read(item.filename)
    if re.match(r"ppt/slides/slide\d+\.xml$", item.filename):
        xml = data.decode("utf-8")
        new = re.sub(r"<a:p>(.*?)</a:p>", fix_para, xml, flags=re.S)
        if new != xml:
            fixed += 1
        data = new.encode("utf-8")
    zout.writestr(item, data)
zin.close(); zout.close()
shutil.move(TMP, SRC)
print("pPr-fix applied to", fixed, "slide parts")

# 2) QA: bounds, estimated overflow, text-box overlap
from pptx import Presentation
EMU = 914400
prs = Presentation(SRC)
print("slides:", len(prs.slides))

def walk(shapes):
    for sh in shapes:
        if sh.shape_type == 6:
            yield from walk(sh.shapes)
        else:
            yield sh

issues = []
for si, slide in enumerate(prs.slides, 1):
    boxes = []
    for sh in walk(slide.shapes):
        try:
            x, y, w, h = sh.left / EMU, sh.top / EMU, sh.width / EMU, sh.height / EMU
        except TypeError:
            continue
        if x < -0.02 or y < -0.02 or x + w > 13.36 or y + h > 7.53:
            issues.append(f"S{si} OUT-OF-BOUNDS ({x:.2f},{y:.2f}) {w:.2f}x{h:.2f}")
        if sh.has_text_frame and sh.text_frame.text.strip():
            need_h = 0.0
            for para in sh.text_frame.paragraphs:
                runs = [(r.text, (r.font.size.pt if r.font.size else 14)) for r in para.runs]
                if not "".join(t for t, _ in runs):
                    continue
                maxfs = max(fs for _, fs in runs)
                est_w = sum(len(t) * fs * 0.0072 for t, fs in runs)
                lines = max(1, math.ceil(est_w / max(0.1, w - 0.04)))
                need_h += lines * maxfs * 1.30 / 72
            if need_h > h * 1.15 + 0.05:
                issues.append(f"S{si} OVERFLOW? est {need_h:.2f} > box {h:.2f} :: {sh.text_frame.text[:46]!r}")
            boxes.append((x, y, w, h, sh.text_frame.text[:22]))
    for i in range(len(boxes)):
        for j in range(i + 1, len(boxes)):
            a, b = boxes[i], boxes[j]
            ox = max(0.0, min(a[0] + a[2], b[0] + b[2]) - max(a[0], b[0]))
            oy = max(0.0, min(a[1] + a[3], b[1] + b[3]) - max(a[1], b[1]))
            if ox > 0.04 and oy > 0.04 and ox * oy > 0.03:
                issues.append(f"S{si} OVERLAP {a[4]!r} x {b[4]!r} ({ox * oy:.2f}in2)")

for i in issues:
    print(i)
print("total issues:", len(issues))
