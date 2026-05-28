from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (
    SimpleDocTemplate,
    Paragraph,
    Spacer,
    HRFlowable,
)


ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "pfh_therapy_dog_cat_resume.md"
OUT = Path("/Users/luoxinyue/Downloads/骆鑫玥_PFH治愈爪爪_训犬师助理公益项目专员简历.pdf")


def register_font() -> str:
    candidates = [
        "/Library/Fonts/Arial Unicode.ttf",
        "/System/Library/Fonts/Supplemental/Arial Unicode.ttf",
        "/System/Library/Fonts/STHeiti Light.ttc",
        "/System/Library/Fonts/STHeiti Medium.ttc",
    ]
    for font_path in candidates:
        if Path(font_path).exists():
            pdfmetrics.registerFont(TTFont("CNFont", font_path))
            return "CNFont"
    return "Helvetica"


def escape(text: str) -> str:
    return (
        text.replace("&", "&amp;")
        .replace("<", "&lt;")
        .replace(">", "&gt;")
        .replace("｜", "|")
    )


def build_styles(font: str):
    styles = getSampleStyleSheet()
    base = ParagraphStyle(
        "BaseCN",
        parent=styles["Normal"],
        fontName=font,
        fontSize=9.8,
        leading=15,
        textColor=colors.HexColor("#222222"),
        alignment=TA_LEFT,
        spaceAfter=3,
    )
    return {
        "title": ParagraphStyle(
            "TitleCN",
            parent=base,
            fontName=font,
            fontSize=19,
            leading=24,
            alignment=TA_CENTER,
            textColor=colors.HexColor("#111111"),
            spaceAfter=4,
        ),
        "contact": ParagraphStyle(
            "ContactCN",
            parent=base,
            fontName=font,
            fontSize=8.8,
            leading=12,
            alignment=TA_CENTER,
            textColor=colors.HexColor("#444444"),
            spaceAfter=6,
        ),
        "h2": ParagraphStyle(
            "H2CN",
            parent=base,
            fontName=font,
            fontSize=12.5,
            leading=16,
            textColor=colors.HexColor("#0F4C81"),
            spaceBefore=7,
            spaceAfter=3,
        ),
        "h3": ParagraphStyle(
            "H3CN",
            parent=base,
            fontName=font,
            fontSize=10.5,
            leading=14,
            textColor=colors.HexColor("#333333"),
            spaceBefore=4,
            spaceAfter=2,
        ),
        "body": base,
        "bullet": ParagraphStyle(
            "BulletCN",
            parent=base,
            leftIndent=12,
            firstLineIndent=-7,
            bulletIndent=3,
            spaceAfter=2,
        ),
    }


def parse_markdown(text: str, styles):
    story = []
    lines = text.splitlines()
    first_title = True
    after_title = False

    for raw in lines:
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
                    thickness=0.6,
                    color=colors.HexColor("#D9E2EC"),
                    spaceBefore=2,
                    spaceAfter=5,
                )
            )
            after_title = False
            continue

        if line.startswith("## "):
            story.append(Paragraph(escape(line[3:]), styles["h2"]))
            continue

        if line.startswith("### "):
            story.append(Paragraph(escape(line[4:]), styles["h3"]))
            continue

        if line.startswith("- "):
            story.append(
                Paragraph(
                    escape(line[2:]),
                    styles["bullet"],
                    bulletText="•",
                )
            )
            continue

        story.append(Paragraph(escape(line), styles["body"]))

    return story


def main():
    font = register_font()
    styles = build_styles(font)
    text = SRC.read_text(encoding="utf-8")
    story = parse_markdown(text, styles)

    doc = SimpleDocTemplate(
        str(OUT),
        pagesize=A4,
        rightMargin=17 * mm,
        leftMargin=17 * mm,
        topMargin=14 * mm,
        bottomMargin=14 * mm,
        title="骆鑫玥_PFH治愈爪爪_简历",
        author="骆鑫玥",
    )
    def white_background(canvas, doc):
        canvas.saveState()
        canvas.setFillColor(colors.white)
        canvas.rect(0, 0, A4[0], A4[1], fill=1, stroke=0)
        canvas.restoreState()

    doc.build(story, onFirstPage=white_background, onLaterPages=white_background)
    print(OUT)


if __name__ == "__main__":
    main()
