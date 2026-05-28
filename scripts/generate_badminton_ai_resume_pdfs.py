from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_JUSTIFY, TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import SimpleDocTemplate, Paragraph, HRFlowable


ROOT = Path(__file__).resolve().parents[1]
FILES = [
    (
        ROOT / "badminton_ai_pm_resume.md",
        Path("/Users/luoxinyue/Downloads/骆鑫玥_羽毛球AI产品经理版简历.pdf"),
        Path("/Users/luoxinyue/Downloads/骆鑫玥_羽毛球AI产品经理版简历.md"),
        False,
    ),
    (
        ROOT / "badminton_ai_pm_resume_short.md",
        Path("/Users/luoxinyue/Downloads/骆鑫玥_羽毛球AI产品经理版简历_1页精简版.pdf"),
        Path("/Users/luoxinyue/Downloads/骆鑫玥_羽毛球AI产品经理版简历_1页精简版.md"),
        True,
    ),
]


def register_fonts() -> tuple[str, str]:
    regular_candidates = [
        "/System/Library/Fonts/STHeiti Light.ttc",
        "/Library/Fonts/Arial Unicode.ttf",
        "/System/Library/Fonts/Supplemental/Arial Unicode.ttf",
    ]
    bold_candidates = [
        "/System/Library/Fonts/STHeiti Medium.ttc",
        "/System/Library/Fonts/STHeiti Light.ttc",
        "/Library/Fonts/Arial Unicode.ttf",
    ]
    regular = "Helvetica"
    bold = "Helvetica-Bold"
    for p in regular_candidates:
        if Path(p).exists():
            pdfmetrics.registerFont(TTFont("CNFontBDM", p))
            regular = "CNFontBDM"
            break
    for p in bold_candidates:
        if Path(p).exists():
            pdfmetrics.registerFont(TTFont("CNFontBDMBold", p))
            bold = "CNFontBDMBold"
            break
    return regular, bold


def escape(text: str) -> str:
    return (
        text.replace("&", "&amp;")
        .replace("<", "&lt;")
        .replace(">", "&gt;")
        .replace("｜", "|")
    )


def build_styles(font: str, bold_font: str, compact: bool):
    base_size = 8.7 if compact else 9.2
    leading = 12.6 if compact else 13.5
    h2_size = 10.8 if compact else 11.8
    h3_size = 9.2 if compact else 9.9
    title_size = 17.5 if compact else 19
    base = ParagraphStyle(
        "Base",
        parent=getSampleStyleSheet()["Normal"],
        fontName=font,
        fontSize=base_size,
        leading=leading,
        textColor=colors.HexColor("#222222"),
        alignment=TA_JUSTIFY,
        spaceAfter=1.8 if compact else 2.2,
        wordWrap="CJK",
    )
    return {
        "title": ParagraphStyle(
            "Title",
            parent=base,
            fontName=bold_font,
            fontSize=title_size,
            leading=21 if compact else 23,
            alignment=TA_CENTER,
            textColor=colors.HexColor("#1B1B1B"),
            spaceAfter=2.5,
        ),
        "contact": ParagraphStyle(
            "Contact",
            parent=base,
            fontSize=8.0 if compact else 8.4,
            leading=10.2 if compact else 10.8,
            alignment=TA_CENTER,
            textColor=colors.HexColor("#444444"),
            spaceAfter=3.5,
        ),
        "h2": ParagraphStyle(
            "H2",
            parent=base,
            fontName=bold_font,
            fontSize=h2_size,
            leading=13.2 if compact else 14.2,
            textColor=colors.HexColor("#0F4C81"),
            alignment=TA_LEFT,
            spaceBefore=4.3 if compact else 5,
            spaceAfter=1.2,
        ),
        "h3": ParagraphStyle(
            "H3",
            parent=base,
            fontName=bold_font,
            fontSize=h3_size,
            leading=11.6 if compact else 12.4,
            textColor=colors.HexColor("#1F3A5F"),
            alignment=TA_LEFT,
            spaceBefore=2.2 if compact else 3,
            spaceAfter=0.8,
        ),
        "body": base,
        "bullet": ParagraphStyle(
            "Bullet",
            parent=base,
            leftIndent=9 if compact else 10,
            firstLineIndent=-5.5 if compact else -6,
            bulletIndent=2,
            alignment=TA_JUSTIFY,
            spaceAfter=1.1 if compact else 1.4,
            wordWrap="CJK",
        ),
    }


def format_bullet(text: str) -> str:
    text = escape(text)
    for sep in ("：", ":"):
        if sep in text:
            label, rest = text.split(sep, 1)
            if 2 <= len(label) <= 10:
                return f'<font color="#0F4C81">{label}{sep}</font>{rest}'
    return text


def parse_markdown(text: str, styles, compact: bool):
    story = []
    first_title = True
    after_title = False
    for raw in text.splitlines():
        line = raw.strip()
        if not line:
            continue
        if line.startswith("# "):
            if first_title:
                story.append(Paragraph(escape(line[2:]), styles["title"]))
                first_title = False
                after_title = True
            else:
                story.append(Paragraph(escape(line[2:]), styles["h2"]))
            continue
        if after_title:
            story.append(Paragraph(escape(line), styles["contact"]))
            story.append(
                HRFlowable(
                    width="100%",
                    thickness=0.45,
                    color=colors.HexColor("#D9E2EC"),
                    spaceBefore=1,
                    spaceAfter=3.5 if compact else 4,
                )
            )
            after_title = False
            continue
        if line.startswith("## "):
            story.append(Paragraph(escape(line[3:]), styles["h2"]))
            story.append(
                HRFlowable(
                    width="100%",
                    thickness=0.32,
                    color=colors.HexColor("#E1EAF2"),
                    spaceBefore=0,
                    spaceAfter=1.8 if compact else 2.2,
                )
            )
        elif line.startswith("### "):
            story.append(Paragraph(escape(line[4:]), styles["h3"]))
        elif line.startswith("- "):
            story.append(Paragraph(format_bullet(line[2:]), styles["bullet"], bulletText="•"))
        else:
            story.append(Paragraph(escape(line), styles["body"]))
    return story


def render(src: Path, out_pdf: Path, out_md: Path, compact: bool):
    text = src.read_text(encoding="utf-8")
    out_md.write_text(text, encoding="utf-8")
    font, bold_font = register_fonts()
    styles = build_styles(font, bold_font, compact)
    story = parse_markdown(text, styles, compact)
    margins = (12, 12, 12, 12) if compact else (15, 15, 13, 13)
    doc = SimpleDocTemplate(
        str(out_pdf),
        pagesize=A4,
        rightMargin=margins[0] * mm,
        leftMargin=margins[1] * mm,
        topMargin=margins[2] * mm,
        bottomMargin=margins[3] * mm,
        title=out_pdf.stem,
        author="骆鑫玥",
    )

    def white_background(canvas, doc):
        canvas.saveState()
        canvas.setFillColor(colors.white)
        canvas.rect(0, 0, A4[0], A4[1], fill=1, stroke=0)
        canvas.restoreState()

    doc.build(story, onFirstPage=white_background, onLaterPages=white_background)


def main():
    for src, out_pdf, out_md, compact in FILES:
        render(src, out_pdf, out_md, compact)
        print(out_pdf)
        print(out_md)


if __name__ == "__main__":
    main()
