from pathlib import Path
from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.shared import Inches, Pt
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
import os

path = Path(r"C:\Users\Admin\Downloads\15_NedaKhan_RP.docx")
temp = path.with_name("15_NedaKhan_RP_guidelines.docx")
doc = Document(path)

# Set the guide's A4 portrait page and one-inch margins explicitly.
for section in doc.sections:
    section.page_width = Inches(8.27)
    section.page_height = Inches(11.69)
    section.top_margin = section.bottom_margin = Inches(1)
    section.left_margin = section.right_margin = Inches(1)

font_name = "Times New Roman"
def set_style(style_name, size, bold=None, alignment=None, line=1.25, after=6):
    style = doc.styles[style_name]
    style.font.name = font_name
    style.font.size = Pt(size)
    if bold is not None:
        style.font.bold = bold
    style.paragraph_format.line_spacing = line
    style.paragraph_format.space_after = Pt(after)
    if alignment is not None:
        style.paragraph_format.alignment = alignment
    rpr = style._element.find(qn("w:rPr"))
    if rpr is None:
        rpr = OxmlElement("w:rPr")
        style._element.append(rpr)
    rfonts = rpr.find(qn("w:rFonts"))
    if rfonts is None:
        rfonts = OxmlElement("w:rFonts")
        rpr.insert(0, rfonts)
    for attr in ("ascii", "hAnsi", "eastAsia", "cs"):
        rfonts.set(qn(f"w:{attr}"), font_name)

set_style("Normal", 12, alignment=WD_ALIGN_PARAGRAPH.JUSTIFY)
set_style("Body Text", 12, alignment=WD_ALIGN_PARAGRAPH.JUSTIFY)
set_style("List Bullet", 12, alignment=WD_ALIGN_PARAGRAPH.JUSTIFY)
set_style("List Number", 12, alignment=WD_ALIGN_PARAGRAPH.JUSTIFY)
set_style("Heading 1", 16, bold=True, alignment=WD_ALIGN_PARAGRAPH.CENTER, line=1.0)
set_style("Heading 2", 14, bold=True, alignment=WD_ALIGN_PARAGRAPH.LEFT, line=1.0)
set_style("Title", 16, bold=True, line=1.0)
set_style("Caption", 10, bold=True, line=1.0)

# Reinforce body spacing and justification without changing centered headings/captions.
for paragraph in doc.paragraphs:
    if paragraph.style.name in ("Normal", "Body Text", "List Bullet", "List Number"):
        paragraph.paragraph_format.line_spacing = 1.25
        paragraph.paragraph_format.space_after = Pt(6)
        if paragraph.text.strip():
            if paragraph.text.strip().startswith("Figure "):
                paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER
            elif paragraph.text.strip().startswith("Table "):
                paragraph.alignment = WD_ALIGN_PARAGRAPH.LEFT
            else:
                paragraph.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    if paragraph.style.name == "Heading 1":
        paragraph.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.CENTER
        paragraph.paragraph_format.page_break_before = True
        paragraph.paragraph_format.keep_with_next = True
        paragraph.paragraph_format.space_after = Pt(6)
    elif paragraph.style.name == "Heading 2":
        paragraph.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.LEFT
        paragraph.paragraph_format.keep_with_next = True
        paragraph.paragraph_format.space_after = Pt(6)

# Appendix headings follow the approved index sequence; appendices are not chapters.
for paragraph in doc.paragraphs:
    if paragraph.text.strip() == "CHAPTER 23: APPENDIX A  SCREENSHOTS":
        paragraph.text = "APPENDIX A  SCREENSHOTS"
    elif paragraph.text.strip() == "CHAPTER 22 REFERENCES / BIBLIOGRAPHY":
        paragraph.text = "CHAPTER 22  REFERENCES / BIBLIOGRAPHY"

# Cite the project plan and the official product documentation listed in References.
chapter15 = next(p for p in doc.paragraphs if p.text.strip() == "CHAPTER 15  TOOLS AND TECHNOLOGIES USED")
tech = doc.add_paragraph(style="Normal")
tech.add_run("The technology choices summarized here are described in the project technology plan and in the official documentation for the frameworks and libraries used (")
for i, (text, italic) in enumerate([
    ("FastAPI", False), (", n.d.; scikit-learn developers, n.d.; Vercel, n.d.; ", False),
    ("Student risk management system", True), (", n.d.).", False),
]):
    r = tech.add_run(text); r.italic = italic
chapter15._p.addnext(tech._p)
tech.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
tech.paragraph_format.line_spacing = 1.25
tech.paragraph_format.space_after = Pt(6)

# Add APA-style authorless-title citations to match the reference entries.
def replace_tail_citation(paragraph, old, title, date):
    original = paragraph.text
    if old not in original:
        raise ValueError(f"citation not found: {old}")
    prefix, suffix = original.split(old, 1)
    paragraph.clear()
    paragraph.add_run(prefix + "(")
    title_run = paragraph.add_run(title); title_run.italic = True
    paragraph.add_run(f", {date})" + suffix)

for paragraph in doc.paragraphs:
    if "(Student Risk Management & Early Warning System, n.d.)" in paragraph.text:
        replace_tail_citation(paragraph, "(Student Risk Management & Early Warning System, n.d.)", "Student risk management & early warning system", "n.d.")
    elif "(SREWS source code, n.d.)" in paragraph.text:
        replace_tail_citation(paragraph, "(SREWS source code, n.d.)", "SREWS source code", "n.d.")
    elif "(SREWS project documentation, 2026)" in paragraph.text:
        replace_tail_citation(paragraph, "(SREWS project documentation, 2026)", "SREWS project documentation", "2026")

model_note = next(p for p in doc.paragraphs if p.text.startswith("These values are transcribed from the supplied project evaluation report"))
model_note.add_run(" (")
r = model_note.add_run("SREWS model evaluation report"); r.italic = True
model_note.add_run(", n.d.)")
model_note.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY

# Reformat the reference entries with APA 7 title italics and hanging indents.
refs = [p for p in doc.paragraphs if p.text.strip().startswith((
    "Student risk management & early warning system:",
    "Student risk management system:",
    "SREWS project documentation.",
    "SREWS model evaluation report.",
    "SREWS source code.",
    "FastAPI. (n.d.).",
    "scikit-learn developers. (n.d.).",
    "Vercel. (n.d.).",
))]
expected = 8
if len(refs) != expected:
    raise ValueError(f"Expected {expected} reference entries, found {len(refs)}")

ref_parts = [
    [("Student risk management & early warning system: Project details, functional requirements, and user experience specification.", True), (" (n.d.). [Unpublished project specification].", False)],
    [("Student risk management system: Detailed technology stack, architecture, and development plan.", True), (" (n.d.). [Unpublished project document].", False)],
    [("SREWS project documentation.", True), (" (2026). [Project documentation]. Student Risk Management & Early Warning System repository.", False)],
    [("SREWS model evaluation report.", True), (" (n.d.). [Unpublished project evaluation report]. Student Risk Management & Early Warning System repository.", False)],
    [("SREWS source code.", True), (" (n.d.). [Software repository]. Student Risk Management & Early Warning System project.", False)],
    [("FastAPI. (n.d.). ", False), ("FastAPI documentation.", True), (" https://fastapi.tiangolo.com/", False)],
    [("scikit-learn developers. (n.d.). ", False), ("scikit-learn user guide.", True), (" https://scikit-learn.org/stable/user_guide.html", False)],
    [("Vercel. (n.d.). ", False), ("Next.js documentation.", True), (" https://nextjs.org/docs", False)],
]
for paragraph, parts in zip(refs, ref_parts):
    paragraph.clear()
    for text, italic in parts:
        run = paragraph.add_run(text); run.italic = italic
    paragraph.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    paragraph.paragraph_format.left_indent = Inches(0.5)
    paragraph.paragraph_format.first_line_indent = Inches(-0.5)
    paragraph.paragraph_format.line_spacing = 1.25
    paragraph.paragraph_format.space_after = Pt(6)

# Keep all text runs, including table cells and fields, in Times New Roman.
def format_runs(element):
    for run_el in element.iter(qn("w:r")):
        rpr = run_el.find(qn("w:rPr"))
        if rpr is None:
            rpr = OxmlElement("w:rPr"); run_el.insert(0, rpr)
        rfonts = rpr.find(qn("w:rFonts"))
        if rfonts is None:
            rfonts = OxmlElement("w:rFonts"); rpr.insert(0, rfonts)
        for attr in ("ascii", "hAnsi", "eastAsia", "cs"):
            rfonts.set(qn(f"w:{attr}"), font_name)

format_runs(doc._element.body)
for section in doc.sections:
    for part in (section.header, section.footer, section.first_page_header,
                 section.first_page_footer, section.even_page_header,
                 section.even_page_footer):
        format_runs(part._element)
    # Retain the existing centered page-number footer.
    if not any("PAGE" in text for text in section.footer._element.xpath(".//w:instrText/text()")):
        p = section.footer.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        run = p.add_run()
        begin = OxmlElement("w:fldChar"); begin.set(qn("w:fldCharType"), "begin"); begin.set(qn("w:dirty"), "true")
        instr = OxmlElement("w:instrText"); instr.set("{http://www.w3.org/XML/1998/namespace}space", "preserve"); instr.text = " PAGE "
        sep = OxmlElement("w:fldChar"); sep.set(qn("w:fldCharType"), "separate")
        val = OxmlElement("w:t"); val.text = "1"
        end = OxmlElement("w:fldChar"); end.set(qn("w:fldCharType"), "end")
        for node in (begin, instr, sep, val, end): run._r.append(node)

# Ask Word to refresh page and cross-reference fields when the file opens.
upd = doc.settings.element.find(qn("w:updateFields"))
if upd is None:
    upd = OxmlElement("w:updateFields"); doc.settings.element.append(upd)
upd.set(qn("w:val"), "true")

doc.save(temp)
os.replace(temp, path)
print(f"Updated {path}: layout and APA checks applied; {len(refs)} reference entries formatted.")
