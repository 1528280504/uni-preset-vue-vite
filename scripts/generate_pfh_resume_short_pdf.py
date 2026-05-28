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
SRC = ROOT / "pfh_therapy_dog_cat_resume_short.md"
OUT = Path("/Users/luoxinyue/Downloads/骆鑫玥_PFH治愈爪爪_简历_精简版.pdf")
OUT_MD = Path("/Users/luoxinyue/Downloads/骆鑫玥_PFH治愈爪爪_简历_精简版.md")


def register_font() -> tuple[str, str]:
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
    for font_path in regular_candidates:
        if Path(font_path).exists():
            pdfmetrics.registerFont(TTFont("CNFont", font_path))
            regular = "CNFont"
            break
    for font_path in bold_candidates:
        if Path(font_path).exists():
            pdfmetrics.registerFont(TTFont("CNFontBold", font_path))
            bold = "CNFontBold"
            break
    return regular, bold


def escape(text: str) -> str:
    return (
        text.replace("&", "&amp;")
        .replace("<", "&lt;")
        .replace(">", "&gt;")
        .replace("｜", "|")
    )


def build_styles(font: str, bold_font: str):
    base = ParagraphStyle(
        "BaseCN",
        parent=getSampleStyleSheet()["Normal"],
        fontName=font,
        fontSize=9.2,
        leading=13.4,
        textColor=colors.HexColor("#222222"),
        alignment=TA_JUSTIFY,
        spaceAfter=2.2,
        wordWrap="CJK",
    )
    return {
        "title": ParagraphStyle(
            "TitleCN",
            parent=base,
            fontName=bold_font,
            fontSize=19,
            leading=23,
            alignment=TA_CENTER,
            textColor=colors.HexColor("#1B1B1B"),
            spaceAfter=2.5,
        ),
        "contact": ParagraphStyle(
            "ContactCN",
            parent=base,
            fontSize=8.3,
            leading=10.5,
            alignment=TA_CENTER,
            textColor=colors.HexColor("#444444"),
            spaceAfter=3.5,
        ),
        "h2": ParagraphStyle(
            "H2CN",
            parent=base,
            fontName=bold_font,
            fontSize=11.6,
            leading=14,
            textColor=colors.HexColor("#0F4C81"),
            alignment=TA_LEFT,
            spaceBefore=5,
            spaceAfter=1.5,
        ),
        "h3": ParagraphStyle(
            "H3CN",
            parent=base,
            fontName=bold_font,
            fontSize=9.8,
            leading=12.2,
            textColor=colors.HexColor("#1F3A5F"),
            alignment=TA_LEFT,
            spaceBefore=3,
            spaceAfter=1,
        ),
        "body": base,
        "bullet": ParagraphStyle(
            "BulletCN",
            parent=base,
            leftIndent=10,
            firstLineIndent=-6,
            bulletIndent=2,
            alignment=TA_JUSTIFY,
            spaceAfter=1.35,
            wordWrap="CJK",
        ),
    }


def format_bullet(text: str) -> str:
    text = escape(text)
    for sep in ("：", ":"):
        if sep in text:
            label, rest = text.split(sep, 1)
            if 2 <= len(label) <= 8:
                return (
                    f'<font color="#0F4C81">{label}{sep}</font>'
                    f"{rest}"
                )
    return text


def parse_markdown(text: str, styles):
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
                    thickness=0.5,
                    color=colors.HexColor("#D9E2EC"),
                    spaceBefore=1,
                    spaceAfter=4,
                )
            )
            after_title = False
            continue
        if line.startswith("## "):
            story.append(Paragraph(escape(line[3:]), styles["h2"]))
            story.append(
                HRFlowable(
                    width="100%",
                    thickness=0.35,
                    color=colors.HexColor("#E1EAF2"),
                    spaceBefore=0,
                    spaceAfter=2.2,
                )
            )
        elif line.startswith("### "):
            story.append(Paragraph(escape(line[4:]), styles["h3"]))
        elif line.startswith("- "):
            story.append(Paragraph(format_bullet(line[2:]), styles["bullet"], bulletText="•"))
        else:
            story.append(Paragraph(escape(line), styles["body"]))
    return story


def main():
    OUT_MD.write_text(SRC.read_text(encoding="utf-8"), encoding="utf-8")
    font, bold_font = register_font()
    styles = build_styles(font, bold_font)
    story = parse_markdown(SRC.read_text(encoding="utf-8"), styles)

    doc = SimpleDocTemplate(
        str(OUT),
        pagesize=A4,
        rightMargin=15 * mm,
        leftMargin=15 * mm,
        topMargin=13 * mm,
        bottomMargin=13 * mm,
        title="骆鑫玥_PFH治愈爪爪_简历_精简版",
        author="骆鑫玥",
    )

    def white_background(canvas, doc):
        canvas.saveState()
        canvas.setFillColor(colors.white)
        canvas.rect(0, 0, A4[0], A4[1], fill=1, stroke=0)
        canvas.restoreState()

    doc.build(story, onFirstPage=white_background, onLaterPages=white_background)
    print(OUT)
    print(OUT_MD)


if __name__ == "__main__":
    main()
