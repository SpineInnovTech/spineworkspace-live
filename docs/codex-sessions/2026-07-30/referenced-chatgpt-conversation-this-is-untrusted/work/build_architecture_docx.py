from __future__ import annotations

import re
from pathlib import Path
from typing import Iterable

from PIL import Image, ImageDraw, ImageFont
from docx import Document
from docx.enum.section import WD_SECTION
from docx.enum.table import WD_CELL_VERTICAL_ALIGNMENT, WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK, WD_LINE_SPACING
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "outputs" / "SpineWorkspace_End_to_End_Product_and_Platform_Architecture.md"
OUTPUT = ROOT / "outputs" / "SpineWorkspace_End_to_End_Product_and_Platform_Architecture.docx"
DIAGRAM_DIR = ROOT / "work" / "architecture_diagrams"

BLUE = "2E74B5"
DARK_BLUE = "1F4D78"
INK = "172B4D"
MUTED = "5E6C84"
LIGHT_BLUE = "E8EEF5"
LIGHT_GRAY = "F2F4F7"
PALE_BLUE = "F5F8FC"
WHITE = "FFFFFF"
BLACK = "111111"
TABLE_WIDTH = 9360
TABLE_INDENT = 120


def rgb(hex_value: str) -> RGBColor:
    return RGBColor.from_string(hex_value)


def set_cell_shading(cell, fill: str) -> None:
    tc_pr = cell._tc.get_or_add_tcPr()
    shd = tc_pr.find(qn("w:shd"))
    if shd is None:
        shd = OxmlElement("w:shd")
        tc_pr.append(shd)
    shd.set(qn("w:fill"), fill)


def set_cell_margins(cell, top=80, start=120, bottom=80, end=120) -> None:
    tc = cell._tc
    tc_pr = tc.get_or_add_tcPr()
    tc_mar = tc_pr.first_child_found_in("w:tcMar")
    if tc_mar is None:
        tc_mar = OxmlElement("w:tcMar")
        tc_pr.append(tc_mar)
    for m, value in (("top", top), ("start", start), ("bottom", bottom), ("end", end)):
        node = tc_mar.find(qn(f"w:{m}"))
        if node is None:
            node = OxmlElement(f"w:{m}")
            tc_mar.append(node)
        node.set(qn("w:w"), str(value))
        node.set(qn("w:type"), "dxa")


def set_repeat_table_header(row) -> None:
    tr_pr = row._tr.get_or_add_trPr()
    tbl_header = OxmlElement("w:tblHeader")
    tbl_header.set(qn("w:val"), "true")
    tr_pr.append(tbl_header)


def set_table_geometry(table, widths: list[int]) -> None:
    total = sum(widths)
    tbl_pr = table._tbl.tblPr
    tbl_w = tbl_pr.find(qn("w:tblW"))
    if tbl_w is None:
        tbl_w = OxmlElement("w:tblW")
        tbl_pr.append(tbl_w)
    tbl_w.set(qn("w:w"), str(total))
    tbl_w.set(qn("w:type"), "dxa")

    tbl_ind = tbl_pr.find(qn("w:tblInd"))
    if tbl_ind is None:
        tbl_ind = OxmlElement("w:tblInd")
        tbl_pr.append(tbl_ind)
    tbl_ind.set(qn("w:w"), str(TABLE_INDENT))
    tbl_ind.set(qn("w:type"), "dxa")

    layout = tbl_pr.find(qn("w:tblLayout"))
    if layout is None:
        layout = OxmlElement("w:tblLayout")
        tbl_pr.append(layout)
    layout.set(qn("w:type"), "fixed")

    old_grid = table._tbl.tblGrid
    for child in list(old_grid):
        old_grid.remove(child)
    for width in widths:
        grid_col = OxmlElement("w:gridCol")
        grid_col.set(qn("w:w"), str(width))
        old_grid.append(grid_col)

    for row in table.rows:
        for idx, cell in enumerate(row.cells):
            tc_pr = cell._tc.get_or_add_tcPr()
            tc_w = tc_pr.find(qn("w:tcW"))
            if tc_w is None:
                tc_w = OxmlElement("w:tcW")
                tc_pr.append(tc_w)
            tc_w.set(qn("w:w"), str(widths[min(idx, len(widths) - 1)]))
            tc_w.set(qn("w:type"), "dxa")
            set_cell_margins(cell)
            cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER


def set_paragraph_border(paragraph, *, left=None, bottom=None) -> None:
    p_pr = paragraph._p.get_or_add_pPr()
    p_bdr = p_pr.find(qn("w:pBdr"))
    if p_bdr is None:
        p_bdr = OxmlElement("w:pBdr")
        p_pr.append(p_bdr)
    for edge, color, size, space in (
        ("left", left, 14, 8),
        ("bottom", bottom, 6, 2),
    ):
        if not color:
            continue
        el = OxmlElement(f"w:{edge}")
        el.set(qn("w:val"), "single")
        el.set(qn("w:sz"), str(size))
        el.set(qn("w:space"), str(space))
        el.set(qn("w:color"), color)
        p_bdr.append(el)


def shade_paragraph(paragraph, fill: str) -> None:
    p_pr = paragraph._p.get_or_add_pPr()
    shd = p_pr.find(qn("w:shd"))
    if shd is None:
        shd = OxmlElement("w:shd")
        p_pr.append(shd)
    shd.set(qn("w:fill"), fill)


def add_hyperlink(paragraph, text: str, url: str):
    part = paragraph.part
    r_id = part.relate_to(url, "http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink", is_external=True)
    hyperlink = OxmlElement("w:hyperlink")
    hyperlink.set(qn("r:id"), r_id)
    new_run = OxmlElement("w:r")
    r_pr = OxmlElement("w:rPr")
    color = OxmlElement("w:color")
    color.set(qn("w:val"), BLUE)
    r_pr.append(color)
    underline = OxmlElement("w:u")
    underline.set(qn("w:val"), "single")
    r_pr.append(underline)
    r_fonts = OxmlElement("w:rFonts")
    r_fonts.set(qn("w:ascii"), "Calibri")
    r_fonts.set(qn("w:hAnsi"), "Calibri")
    r_pr.append(r_fonts)
    new_run.append(r_pr)
    text_node = OxmlElement("w:t")
    text_node.text = text
    new_run.append(text_node)
    hyperlink.append(new_run)
    paragraph._p.append(hyperlink)


def set_run_font(run, size=None, color=BLACK, bold=None, italic=None, name="Calibri"):
    run.font.name = name
    run._element.get_or_add_rPr().get_or_add_rFonts().set(qn("w:ascii"), name)
    run._element.get_or_add_rPr().get_or_add_rFonts().set(qn("w:hAnsi"), name)
    if size is not None:
        run.font.size = Pt(size)
    if color:
        run.font.color.rgb = rgb(color)
    if bold is not None:
        run.bold = bold
    if italic is not None:
        run.italic = italic


INLINE_RE = re.compile(r"(\*\*.*?\*\*|`.*?`|\[[^\]]+\]\([^)]+\)|<https?://[^>]+>)")


def add_inline(paragraph, text: str, *, base_size=10.7, base_color=BLACK, bold=False):
    position = 0
    for match in INLINE_RE.finditer(text):
        if match.start() > position:
            run = paragraph.add_run(text[position:match.start()])
            set_run_font(run, size=base_size, color=base_color, bold=bold)
        token = match.group(0)
        if token.startswith("**"):
            run = paragraph.add_run(token[2:-2])
            set_run_font(run, size=base_size, color=base_color, bold=True)
        elif token.startswith("`"):
            run = paragraph.add_run(token[1:-1])
            set_run_font(run, size=max(base_size - 0.3, 8.5), color=DARK_BLUE, name="Menlo")
            run._element.get_or_add_rPr().append(OxmlElement("w:shd"))
            run._element.rPr[-1].set(qn("w:fill"), LIGHT_GRAY)
        elif token.startswith("["):
            label, url = re.match(r"\[([^\]]+)\]\(([^)]+)\)", token).groups()
            add_hyperlink(paragraph, label, url)
        else:
            url = token[1:-1]
            add_hyperlink(paragraph, url, url)
        position = match.end()
    if position < len(text):
        run = paragraph.add_run(text[position:])
        set_run_font(run, size=base_size, color=base_color, bold=bold)


def font_path(bold=False):
    candidates = [
        "/System/Library/Fonts/Supplemental/Arial Bold.ttf" if bold else "/System/Library/Fonts/Supplemental/Arial.ttf",
        "/System/Library/Fonts/Supplemental/Calibri Bold.ttf" if bold else "/System/Library/Fonts/Supplemental/Calibri.ttf",
        "/System/Library/Fonts/Helvetica.ttc",
    ]
    for path in candidates:
        if Path(path).exists():
            return path
    return None


def pil_font(size, bold=False):
    path = font_path(bold)
    return ImageFont.truetype(path, size) if path else ImageFont.load_default()


def rounded_box(draw, box, title, subtitle=None, fill="#F5F8FC", outline="#2E74B5", title_fill=None):
    x1, y1, x2, y2 = box
    draw.rounded_rectangle(box, radius=22, fill=fill, outline=outline, width=3)
    if title_fill:
        draw.rounded_rectangle((x1, y1, x2, y1 + 52), radius=20, fill=title_fill, outline=title_fill)
        draw.rectangle((x1, y1 + 30, x2, y1 + 52), fill=title_fill)
    title_font = pil_font(28, True)
    subtitle_font = pil_font(22, False)
    title_color = "#FFFFFF" if title_fill else "#172B4D"
    bbox = draw.textbbox((0, 0), title, font=title_font)
    tx = x1 + (x2 - x1 - (bbox[2] - bbox[0])) / 2
    ty = y1 + 12 if title_fill else y1 + 22
    draw.text((tx, ty), title, font=title_font, fill=title_color)
    if subtitle:
        lines = subtitle if isinstance(subtitle, list) else [subtitle]
        sy = y1 + 70
        for line in lines:
            bbox = draw.textbbox((0, 0), line, font=subtitle_font)
            sx = x1 + (x2 - x1 - (bbox[2] - bbox[0])) / 2
            draw.text((sx, sy), line, font=subtitle_font, fill="#42526E")
            sy += 32


def arrow(draw, start, end, color="#2E74B5", width=5):
    draw.line((start, end), fill=color, width=width)
    x2, y2 = end
    x1, y1 = start
    import math
    angle = math.atan2(y2 - y1, x2 - x1)
    length = 18
    spread = 0.55
    p1 = (x2 - length * math.cos(angle - spread), y2 - length * math.sin(angle - spread))
    p2 = (x2 - length * math.cos(angle + spread), y2 - length * math.sin(angle + spread))
    draw.polygon([end, p1, p2], fill=color)


def build_diagrams():
    DIAGRAM_DIR.mkdir(parents=True, exist_ok=True)

    img = Image.new("RGB", (1800, 1030), "white")
    d = ImageDraw.Draw(img)
    rounded_box(d, (80, 55, 1720, 225), "Connected AI Hosts", ["ChatGPT  •  Claude  •  Perplexity  •  Future MCP-capable hosts"], title_fill="#1F4D78")
    rounded_box(d, (80, 310, 1720, 535), "SpineWorkspace Product Runtime", ["Host adapters and plugin UI", "Workbench • projections • operational cache • agent working memory"], title_fill="#2E74B5")
    rounded_box(d, (80, 620, 1720, 900), "SpineWorkspace Platform Runtime", ["Identity • Activation Hub • Integration Manager • Capability Manager", "Pipeline • Spine • Knowledge • Continuity • Governance • Audit"], title_fill="#526D82")
    arrow(d, (900, 225), (900, 310))
    arrow(d, (900, 535), (900, 620))
    d.text((80, 950), "One product contract. Host-specific adapters. Platform-owned canonical continuity.", font=pil_font(26, True), fill="#172B4D")
    img.save(DIAGRAM_DIR / "system_context.png", dpi=(180, 180))

    img = Image.new("RGB", (1800, 720), "white")
    d = ImageDraw.Draw(img)
    titles = ["Product runtime", "Platform gateway", "Pipeline", "Canonical Spine", "Projection service", "Workbench"]
    subtitles = ["command", "auth + policy", "normalize + resolve", "version + lineage", "authorized read model", "refresh"]
    left = 45
    box_w = 245
    gap = 50
    boxes = []
    for i, (title, sub) in enumerate(zip(titles, subtitles)):
        x1 = left + i * (box_w + gap)
        box = (x1, 205, x1 + box_w, 420)
        boxes.append(box)
        rounded_box(d, box, title, [sub], fill="#F5F8FC", outline="#2E74B5")
        if i:
            arrow(d, (boxes[i - 1][2], 312), (box[0], 312))
    d.text((45, 70), "Operational-to-canonical synchronization", font=pil_font(42, True), fill="#1F4D78")
    d.text((45, 510), "Commands move right. Canonical changes return as projections or invalidations—not database copies.", font=pil_font(27, True), fill="#172B4D")
    arrow(d, (boxes[-2][0] + 30, 585), (boxes[0][2] - 30, 585), color="#526D82", width=4)
    d.text((690, 610), "projection stream", font=pil_font(23, False), fill="#526D82")
    img.save(DIAGRAM_DIR / "operational_to_canonical.png", dpi=(180, 180))

    img = Image.new("RGB", (1800, 720), "white")
    d = ImageDraw.Draw(img)
    titles = ["Context", "Proposal", "Policy", "Approval", "Execute", "Verify", "Reconcile", "Project"]
    box_w = 175
    gap = 38
    left = 45
    boxes = []
    for i, title in enumerate(titles):
        x1 = left + i * (box_w + gap)
        box = (x1, 235, x1 + box_w, 385)
        boxes.append(box)
        fill = "#E8EEF5" if i in (2, 3, 5, 6) else "#F5F8FC"
        rounded_box(d, box, title, fill=fill, outline="#2E74B5")
        if i:
            arrow(d, (boxes[i - 1][2], 310), (box[0], 310))
    d.text((45, 70), "Governed action loop", font=pil_font(42, True), fill="#1F4D78")
    d.text((45, 475), "Every external effect is verified, reconciled into the canonical lifecycle, and re-projected to affected users.", font=pil_font(27, True), fill="#172B4D")
    arrow(d, (boxes[-1][0] + 50, 590), (boxes[0][2] - 50, 590), color="#526D82", width=4)
    d.text((700, 615), "next context", font=pil_font(23, False), fill="#526D82")
    img.save(DIAGRAM_DIR / "governed_action_loop.png", dpi=(180, 180))


def configure_styles(doc: Document):
    styles = doc.styles
    normal = styles["Normal"]
    normal.font.name = "Calibri"
    normal._element.rPr.rFonts.set(qn("w:ascii"), "Calibri")
    normal._element.rPr.rFonts.set(qn("w:hAnsi"), "Calibri")
    normal.font.size = Pt(10.7)
    normal.font.color.rgb = rgb(BLACK)
    normal.paragraph_format.space_before = Pt(0)
    normal.paragraph_format.space_after = Pt(6)
    normal.paragraph_format.line_spacing = 1.10
    normal.paragraph_format.widow_control = True

    specs = {
        "Heading 1": (16, BLUE, 16, 8),
        "Heading 2": (13, BLUE, 12, 6),
        "Heading 3": (12, DARK_BLUE, 8, 4),
    }
    for style_name, (size, color, before, after) in specs.items():
        style = styles[style_name]
        style.font.name = "Calibri"
        style._element.rPr.rFonts.set(qn("w:ascii"), "Calibri")
        style._element.rPr.rFonts.set(qn("w:hAnsi"), "Calibri")
        style.font.size = Pt(size)
        style.font.bold = True
        style.font.color.rgb = rgb(color)
        style.paragraph_format.space_before = Pt(before)
        style.paragraph_format.space_after = Pt(after)
        style.paragraph_format.keep_with_next = True
        style.paragraph_format.keep_together = True

    for style_name in ("List Bullet", "List Number"):
        style = styles[style_name]
        style.font.name = "Calibri"
        style._element.rPr.rFonts.set(qn("w:ascii"), "Calibri")
        style._element.rPr.rFonts.set(qn("w:hAnsi"), "Calibri")
        style.font.size = Pt(10.7)
        style.paragraph_format.left_indent = Inches(0.5)
        style.paragraph_format.first_line_indent = Inches(-0.25)
        style.paragraph_format.space_after = Pt(6)
        style.paragraph_format.line_spacing = 1.167


def add_custom_numbering(doc: Document):
    numbering = doc.part.numbering_part.element
    existing_abs = [int(el.get(qn("w:abstractNumId"))) for el in numbering.findall(qn("w:abstractNum"))]
    existing_num = [int(el.get(qn("w:numId"))) for el in numbering.findall(qn("w:num"))]

    def create(kind: str, marker: str):
        abs_id = max(existing_abs + [0]) + 1
        existing_abs.append(abs_id)
        num_id = max(existing_num + [0]) + 1
        existing_num.append(num_id)
        abstract = OxmlElement("w:abstractNum")
        abstract.set(qn("w:abstractNumId"), str(abs_id))
        multi = OxmlElement("w:multiLevelType")
        multi.set(qn("w:val"), "multilevel")
        abstract.append(multi)
        for level in range(3):
            lvl = OxmlElement("w:lvl")
            lvl.set(qn("w:ilvl"), str(level))
            start = OxmlElement("w:start")
            start.set(qn("w:val"), "1")
            lvl.append(start)
            num_fmt = OxmlElement("w:numFmt")
            num_fmt.set(qn("w:val"), "bullet" if kind == "bullet" else "decimal")
            lvl.append(num_fmt)
            lvl_text = OxmlElement("w:lvlText")
            lvl_text.set(qn("w:val"), marker if kind == "bullet" else f"%{level + 1}.")
            lvl.append(lvl_text)
            suff = OxmlElement("w:suff")
            suff.set(qn("w:val"), "tab")
            lvl.append(suff)
            p_pr = OxmlElement("w:pPr")
            tabs = OxmlElement("w:tabs")
            tab = OxmlElement("w:tab")
            tab.set(qn("w:val"), "num")
            tab.set(qn("w:pos"), str(720 + level * 360))
            tabs.append(tab)
            p_pr.append(tabs)
            ind = OxmlElement("w:ind")
            ind.set(qn("w:left"), str(720 + level * 360))
            ind.set(qn("w:hanging"), "360")
            p_pr.append(ind)
            spacing = OxmlElement("w:spacing")
            spacing.set(qn("w:after"), "160")
            spacing.set(qn("w:line"), "280")
            spacing.set(qn("w:lineRule"), "auto")
            p_pr.append(spacing)
            lvl.append(p_pr)
            r_pr = OxmlElement("w:rPr")
            fonts = OxmlElement("w:rFonts")
            fonts.set(qn("w:ascii"), "Calibri")
            fonts.set(qn("w:hAnsi"), "Calibri")
            r_pr.append(fonts)
            lvl.append(r_pr)
            abstract.append(lvl)
        numbering.append(abstract)
        num = OxmlElement("w:num")
        num.set(qn("w:numId"), str(num_id))
        abs_ref = OxmlElement("w:abstractNumId")
        abs_ref.set(qn("w:val"), str(abs_id))
        num.append(abs_ref)
        numbering.append(num)
        return num_id

    return create("bullet", "•"), create("decimal", "%1.")


def add_number_instance(doc: Document, base_num_id: int) -> int:
    numbering = doc.part.numbering_part.element
    base_num = None
    for num in numbering.findall(qn("w:num")):
        if int(num.get(qn("w:numId"))) == base_num_id:
            base_num = num
            break
    if base_num is None:
        return base_num_id
    abs_ref = base_num.find(qn("w:abstractNumId"))
    abs_id = abs_ref.get(qn("w:val"))
    existing = [int(el.get(qn("w:numId"))) for el in numbering.findall(qn("w:num"))]
    new_id = max(existing + [0]) + 1
    num = OxmlElement("w:num")
    num.set(qn("w:numId"), str(new_id))
    new_abs_ref = OxmlElement("w:abstractNumId")
    new_abs_ref.set(qn("w:val"), abs_id)
    num.append(new_abs_ref)
    override = OxmlElement("w:lvlOverride")
    override.set(qn("w:ilvl"), "0")
    start_override = OxmlElement("w:startOverride")
    start_override.set(qn("w:val"), "1")
    override.append(start_override)
    num.append(override)
    numbering.append(num)
    return new_id


def apply_num(paragraph, num_id: int, level: int):
    p_pr = paragraph._p.get_or_add_pPr()
    num_pr = p_pr.find(qn("w:numPr"))
    if num_pr is None:
        num_pr = OxmlElement("w:numPr")
        p_pr.append(num_pr)
    ilvl = OxmlElement("w:ilvl")
    ilvl.set(qn("w:val"), str(min(level, 2)))
    num_pr.append(ilvl)
    num_id_el = OxmlElement("w:numId")
    num_id_el.set(qn("w:val"), str(num_id))
    num_pr.append(num_id_el)


def add_page_field(paragraph):
    paragraph.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    run = paragraph.add_run("Page ")
    set_run_font(run, size=9, color=MUTED)
    fld_char1 = OxmlElement("w:fldChar")
    fld_char1.set(qn("w:fldCharType"), "begin")
    instr = OxmlElement("w:instrText")
    instr.set(qn("xml:space"), "preserve")
    instr.text = " PAGE "
    fld_char2 = OxmlElement("w:fldChar")
    fld_char2.set(qn("w:fldCharType"), "end")
    run._r.append(fld_char1)
    run._r.append(instr)
    run._r.append(fld_char2)


def setup_sections(doc: Document):
    for section in doc.sections:
        section.top_margin = Inches(0.82)
        section.bottom_margin = Inches(0.78)
        section.left_margin = Inches(1)
        section.right_margin = Inches(1)
        section.header_distance = Inches(0.35)
        section.footer_distance = Inches(0.35)
        header_p = section.header.paragraphs[0]
        for run in list(header_p.runs):
            header_p._p.remove(run._r)
        header_p.alignment = WD_ALIGN_PARAGRAPH.LEFT
        header_p.paragraph_format.space_after = Pt(0)
        run = header_p.add_run("SPINEWORKSPACE  |  END-TO-END ARCHITECTURE")
        set_run_font(run, size=8.5, color=MUTED, bold=True)
        footer_p = section.footer.paragraphs[0]
        for run in list(footer_p.runs):
            footer_p._p.remove(run._r)
        footer_p.paragraph_format.space_before = Pt(0)
        add_page_field(footer_p)


def parse_table(lines: list[str], start: int):
    rows = []
    i = start
    while i < len(lines) and lines[i].strip().startswith("|"):
        cells = [c.strip() for c in lines[i].strip().strip("|").split("|")]
        rows.append(cells)
        i += 1
    if len(rows) >= 2 and all(re.fullmatch(r":?-{3,}:?", c.replace(" ", "")) for c in rows[1]):
        rows.pop(1)
    return rows, i


def calculate_widths(rows: list[list[str]]) -> list[int]:
    cols = max(len(row) for row in rows)
    if cols == 2:
        first = max(len(row[0]) if row else 0 for row in rows)
        return [2700, 6660] if first > 24 else [2200, 7160]
    weights = []
    for col in range(cols):
        max_len = max((len(row[col]) if col < len(row) else 0) for row in rows)
        weights.append(max(8, min(max_len, 45)))
    total = sum(weights)
    widths = [max(1100, round(TABLE_WIDTH * w / total)) for w in weights]
    diff = TABLE_WIDTH - sum(widths)
    widths[-1] += diff
    if widths[-1] < 950:
        need = 950 - widths[-1]
        donor = max(range(len(widths) - 1), key=lambda x: widths[x])
        widths[donor] -= need
        widths[-1] = 950
    return widths


def add_table(doc: Document, rows: list[list[str]]):
    cols = max(len(r) for r in rows)
    table = doc.add_table(rows=len(rows), cols=cols)
    table.alignment = WD_TABLE_ALIGNMENT.LEFT
    table.style = "Table Grid"
    table.autofit = False
    widths = calculate_widths(rows)
    set_table_geometry(table, widths)
    for r_idx, source_row in enumerate(rows):
        row = table.rows[r_idx]
        for c_idx in range(cols):
            cell = row.cells[c_idx]
            value = source_row[c_idx] if c_idx < len(source_row) else ""
            p = cell.paragraphs[0]
            p.paragraph_format.space_before = Pt(0)
            p.paragraph_format.space_after = Pt(2)
            p.paragraph_format.line_spacing = 1.05
            add_inline(p, value, base_size=9.2, bold=(r_idx == 0))
            if r_idx == 0:
                set_cell_shading(cell, LIGHT_GRAY)
                for run in p.runs:
                    run.font.color.rgb = rgb(INK)
            elif c_idx == 0 and cols == 2:
                set_cell_shading(cell, PALE_BLUE)
        if r_idx == 0:
            set_repeat_table_header(row)
    spacer = doc.add_paragraph()
    spacer.paragraph_format.space_after = Pt(2)
    return table


def add_code_block(doc: Document, content: str):
    p = doc.add_paragraph()
    p.paragraph_format.left_indent = Inches(0.16)
    p.paragraph_format.right_indent = Inches(0.12)
    p.paragraph_format.space_before = Pt(4)
    p.paragraph_format.space_after = Pt(8)
    p.paragraph_format.line_spacing = 1.0
    shade_paragraph(p, LIGHT_GRAY)
    set_paragraph_border(p, left="B7C5D5")
    run = p.add_run(content.rstrip())
    set_run_font(run, size=8.1, color=INK, name="Menlo")


def add_diagram(doc: Document, path: Path, caption: str):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(4)
    p.paragraph_format.space_after = Pt(4)
    run = p.add_run()
    shape = run.add_picture(str(path), width=Inches(6.35))
    shape._inline.docPr.set("descr", caption)
    shape._inline.docPr.set("title", caption.split(".", 1)[0])
    cp = doc.add_paragraph()
    cp.alignment = WD_ALIGN_PARAGRAPH.CENTER
    cp.paragraph_format.space_after = Pt(9)
    r = cp.add_run(caption)
    set_run_font(r, size=8.8, color=MUTED, italic=True)


def add_cover(doc: Document, lines: list[str], start_index: int):
    title = lines[start_index].lstrip("# ").strip()
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(28)
    p.paragraph_format.space_after = Pt(6)
    run = p.add_run(title)
    set_run_font(run, size=26, color=DARK_BLUE, bold=True)

    subtitle_line = lines[start_index + 2].strip().strip("*")
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(20)
    run = p.add_run(subtitle_line)
    set_run_font(run, size=13.5, color=MUTED, bold=True)

    metadata = []
    i = start_index + 3
    while i < len(lines) and lines[i].strip():
        line = lines[i].strip()
        if line.startswith("**"):
            cleaned = line.replace("**", "").replace("  ", "").strip()
            cleaned = cleaned.replace("`", "")
            if ":" in cleaned:
                label, value = cleaned.split(":", 1)
                metadata.append((label.strip(), value.strip()))
        i += 1
    for label, value in metadata:
        p = doc.add_paragraph()
        p.paragraph_format.space_before = Pt(0)
        p.paragraph_format.space_after = Pt(3)
        r = p.add_run(label + ": ")
        set_run_font(r, size=10.5, color=INK, bold=True)
        r = p.add_run(value)
        set_run_font(r, size=10.5, color=BLACK)

    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(14)
    p.paragraph_format.space_after = Pt(18)
    set_paragraph_border(p, bottom="B7C5D5")

    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(4)
    r = p.add_run("Purpose")
    set_run_font(r, size=11, color=BLUE, bold=True)
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(18)
    add_inline(p, "One authoritative end-state specification joining product architecture, platform boundaries, marketplace distribution, data flows, integrations, governance, and user journeys.", base_size=10.7)

    doc.add_page_break()
    return i


def add_contents(doc: Document):
    p = doc.add_paragraph("Contents", style="Heading 1")
    p.paragraph_format.space_before = Pt(0)
    sections = [
        "Executive definition and architecture lock",
        "Marketplace distribution and provisioning profiles",
        "Product information architecture and entity-driven Work",
        "Product/platform runtime and repository ownership",
        "State, memory, canonical data model, and data flows",
        "Integrations, hosts, capabilities, and governance",
        "Identity, continuity, user flows, and failure recovery",
        "Contracts, operations, implementation alignment, and acceptance",
        "Responsibility summary, glossary, and sources",
    ]
    for item in sections:
        p = doc.add_paragraph()
        apply_num(p, BULLET_NUM_ID, 0)
        add_inline(p, item)
    doc.add_page_break()


def build_docx():
    build_diagrams()
    text = SOURCE.read_text(encoding="utf-8")
    lines = text.splitlines()

    doc = Document()
    section = doc.sections[0]
    section.page_width = Inches(8.5)
    section.page_height = Inches(11)
    configure_styles(doc)
    global BULLET_NUM_ID, NUMBER_NUM_ID
    BULLET_NUM_ID, NUMBER_NUM_ID = add_custom_numbering(doc)

    i = add_cover(doc, lines, 0)
    add_contents(doc)

    diagram_index = 0
    page_break_sections = {4, 6, 9, 12, 14, 15, 17, 21, 26}
    code_mode = False
    code_language = ""
    code_lines = []
    first_heading_seen = False
    ordered_list_active = False
    ordered_list_num_id = NUMBER_NUM_ID

    while i < len(lines):
        raw = lines[i]
        stripped = raw.strip()

        if code_mode:
            if stripped.startswith("```"):
                content = "\n".join(code_lines)
                if code_language == "mermaid":
                    paths = [
                        DIAGRAM_DIR / "system_context.png",
                        DIAGRAM_DIR / "operational_to_canonical.png",
                        DIAGRAM_DIR / "governed_action_loop.png",
                    ]
                    captions = [
                        "Figure 1. Host, product runtime, and platform runtime boundaries.",
                        "Figure 2. Governed synchronization between operational and canonical state.",
                        "Figure 3. Closed-loop governed execution and reconciliation.",
                    ]
                    if diagram_index < len(paths):
                        add_diagram(doc, paths[diagram_index], captions[diagram_index])
                        diagram_index += 1
                else:
                    add_code_block(doc, content)
                code_mode = False
                code_language = ""
                code_lines = []
                ordered_list_active = False
            else:
                code_lines.append(raw)
            i += 1
            continue

        if stripped.startswith("```"):
            ordered_list_active = False
            code_mode = True
            code_language = stripped[3:].strip()
            i += 1
            continue
        if not stripped or stripped == "---":
            i += 1
            continue
        if stripped.startswith("|") and i + 1 < len(lines) and lines[i + 1].strip().startswith("|"):
            ordered_list_active = False
            rows, i = parse_table(lines, i)
            add_table(doc, rows)
            continue
        if stripped.startswith("#"):
            ordered_list_active = False
            match = re.match(r"^(#{1,3})\s+(.*)$", stripped)
            if match:
                level = len(match.group(1))
                title = match.group(2)
                if level == 1:
                    section_match = re.match(r"(\d+)", title)
                    if first_heading_seen and section_match and int(section_match.group(1)) in page_break_sections:
                        doc.add_page_break()
                    first_heading_seen = True
                p = doc.add_paragraph(style=f"Heading {level}")
                add_inline(p, title, base_size={1: 16, 2: 13, 3: 12}[level], base_color={1: BLUE, 2: BLUE, 3: DARK_BLUE}[level], bold=True)
                i += 1
                continue
        if stripped.startswith(">"):
            ordered_list_active = False
            quote = stripped.lstrip("> ")
            p = doc.add_paragraph()
            p.paragraph_format.left_indent = Inches(0.18)
            p.paragraph_format.right_indent = Inches(0.12)
            p.paragraph_format.space_before = Pt(5)
            p.paragraph_format.space_after = Pt(10)
            p.paragraph_format.line_spacing = 1.12
            shade_paragraph(p, PALE_BLUE)
            set_paragraph_border(p, left=BLUE)
            add_inline(p, quote, base_size=10.8, base_color=INK, bold=True)
            i += 1
            continue
        bullet = re.match(r"^(\s*)-\s+(.*)$", raw)
        number = re.match(r"^(\s*)\d+\.\s+(.*)$", raw)
        if bullet or number:
            match = bullet or number
            level = min(len(match.group(1)) // 2, 2)
            p = doc.add_paragraph()
            if number:
                if not ordered_list_active:
                    ordered_list_num_id = add_number_instance(doc, NUMBER_NUM_ID)
                    ordered_list_active = True
                apply_num(p, ordered_list_num_id, level)
            else:
                ordered_list_active = False
                apply_num(p, BULLET_NUM_ID, level)
            add_inline(p, match.group(2))
            i += 1
            continue

        ordered_list_active = False
        paragraph_lines = [stripped]
        i += 1
        while i < len(lines):
            nxt = lines[i].strip()
            if not nxt or nxt.startswith(("#", "```", "|", ">", "- ")) or re.match(r"\d+\.\s+", nxt):
                break
            paragraph_lines.append(nxt)
            i += 1
        p = doc.add_paragraph()
        add_inline(p, " ".join(paragraph_lines))

    setup_sections(doc)
    core_props = doc.core_properties
    core_props.title = "SpineWorkspace End-to-End Product and Platform Architecture"
    core_props.subject = "Product architecture, platform design, data flows, integrations, and user journeys"
    core_props.author = "SpineWorkspace"
    core_props.keywords = "SpineWorkspace, architecture, Workbench, Spine, MCP, marketplace, integrations"
    core_props.comments = "End-state design baseline dated 30 July 2026"
    doc.save(OUTPUT)


if __name__ == "__main__":
    build_docx()
    print(OUTPUT)
