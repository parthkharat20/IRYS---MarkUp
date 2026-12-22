# Fictional field demo

Alder Quay is an invented procurement office. Both PDFs depict the same
fictional notice. The amendment has selectable text and vector marks. The scan
is an image-only control with no OCR layer.

To regenerate locally outside the application, install Poppler (including
`pdftoppm`) and use a disposable Python environment with
`reportlab==4.4.10`. Run `python benchmarks/field/generate.py` from the
repository root. Poppler versions and fonts may affect raster output.

The schedule is a two-column table. The second column contains the dates.
The bid date has a struck-through superseded value and an underlined current
value. The site visit remains unchanged.
