"""Generate the fictional field demo PDFs using reportlab 4.4.10 and Poppler."""
from pathlib import Path
import subprocess
import tempfile
import reportlab
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.lib.utils import ImageReader

if reportlab.Version != "4.4.10":
    raise RuntimeError("Use reportlab 4.4.10")
ROOT = Path(__file__).resolve().parent
W, H = A4
c = canvas.Canvas(str(ROOT / "amendment.pdf"), pagesize=A4, invariant=1)
c.setTitle("Fictional procurement notice | Alder Quay")
ink = "#182F3A"
teal = "#007D78"
muted = "#49616A"
light = "#EAF4F1"

def rect(x, y, w, h, color):
    c.setFillColor(HexColor(color))
    c.rect(x, H-y-h, w, h, stroke=0, fill=1)

def line(x1, y1, x2, y2, color, width=1):
    c.setStrokeColor(HexColor(color))
    c.setLineWidth(width)
    c.line(x1, H-y1, x2, H-y2)

def label(x, y, value, size=12, font="Helvetica", color=ink):
    c.setFillColor(HexColor(color))
    c.setFont(font, size)
    c.drawString(x, H-y, value)

rect(0, 0, W, 9, teal)
rect(48, 42, 36, 36, teal)
line(56, 68, 66, 51, "#FFFFFF", 2.4)
line(66, 51, 76, 68, "#FFFFFF", 2.4)
label(96, 56, "ALDER QUAY", 15, "Helvetica-Bold")
label(96, 73, "Procurement Office", 10, color=muted)
label(402, 56, "FICTIONAL DEMO", 10, "Helvetica-Bold", teal)
line(48, 96, 547, 96, "#B8CECA")
label(48, 130, "PROCUREMENT  /  NOTICE 02", 10, "Helvetica-Bold", teal)
label(48, 173, "Amendment notice", 32, "Helvetica-Bold")
label(48, 201, "Harbour lighting inspection services", 16, color=muted)
label(48, 243, "This notice updates the submission deadline for the service", 13)
label(48, 262, "tender. The site visit remains as previously scheduled.", 13)
label(48, 301, "01  /  Schedule of dates", 14, "Helvetica-Bold", teal)
rect(48, 306, 499, 24, ink)
label(60, 323, "Milestone", 11, "Helvetica-Bold", "#FFFFFF")
label(312, 323, "Date", 11, "Helvetica-Bold", "#FFFFFF")
rect(48, 330, 499, 108, light)
label(60, 370, "Bid Due Date", 15, "Helvetica-Bold")
label(312, 370, "14-04-2027", 19)
line(312, 363, 418, 363, ink, 1.6)
label(312, 405, "21-04-2027", 19, "Helvetica-Bold")
line(312, 410, 427, 410, teal, 2)
rect(48, 438, 499, 56, "#FFFFFF")
label(60, 472, "Site Visit", 15, "Helvetica-Bold")
label(312, 472, "09-04-2027", 19)
for x in (48, 300, 547):
    line(x, 306, x, 494, ink, 0.8)
for y in (306, 330, 438, 494):
    line(48, y, 547, y, ink, 0.8)
label(48, 531, "Reading the amendment", 14, "Helvetica-Bold", teal)
label(48, 555, "Struck through = superseded date", 12)
label(48, 575, "Underlined = current date", 12)
label(48, 621, "02  /  Notice details", 14, "Helvetica-Bold", teal)
label(48, 646, "Reference AQ-27-018  |  Amendment 02", 12)
label(48, 667, "All dates use DD-MM-YYYY.", 12, color=muted)
line(48, 752, 547, 752, "#B8CECA")
label(48, 777, "Fictional procurement document for evaluation only.", 10, color=muted)
label(515, 777, "1 / 1", 10, color=muted)
c.showPage()
c.save()

with tempfile.TemporaryDirectory() as temporary:
    prefix = Path(temporary) / "page"
    subprocess.run(["pdftoppm", "-r", "180", "-png", "-singlefile",
                    str(ROOT / "amendment.pdf"), str(prefix)], check=True)
    scan = canvas.Canvas(str(ROOT / "scan.pdf"), pagesize=A4, invariant=1)
    scan.setTitle("Fictional procurement notice | image-only control")
    scan.drawImage(ImageReader(str(prefix) + ".png"), 0, 0, width=W, height=H)
    scan.showPage()
    scan.save()
