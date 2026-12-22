# What survives PDF extraction?

Local research note · 22 December 2026 · [Product decision](PRODUCT_BET.md) · [Proposed test design](ARCHITECTURE.md)

**We found an observable problem before an AI answers anything.** Some document conversions keep both dates and drop the marks distinguishing them. Others return an empty page. These are measurements of particular representations. We did not test a hosted assistant, a user’s production pipeline, a MarkFlip detector or an external task store.

## Two public documents

These are historical examples selected for investigation. They are development cases. They were visually inspected here, without independent labelling. The links point to the issuers. We did not add their PDFs to the repository.

| Source and field | What the rendered page shows | What a developer receives |
|---|---|---|
| [Ministry of Heavy Industries, addendum 1](https://www.heavyindustries.gov.in/sites/default/files/2026-10/addendum_1_extension_of_bid_submission_date.pdf#page=1), p. 1, clause 1.3 rows 5–6 | The notice explicitly defines its marks. Bid due **10-11-2026** above struck 13-10-2026. Opening **11-11-2026** above struck 14-10-2026. | All four plain-text paths returned all eight numeric dates, including both superseded dates, without associating strikes with those values. Other text or chronology may still let someone infer the answer. |
| [Rajasthan State Highways Authority, addendum 02](https://diprfile.rajasthan.gov.in/nitRelease/4979/2026/131-Corrigendum.pdf#page=4), p. 4, rows 6–7 | Struck 16.03.2026 at 18:00 precedes **07.04.2026 at 18:00**. Opening moves from 18.03.2026 at 11:00 to **08.04.2026 at 15:00**. | All four paths returned zero characters on this populated page. Local OCR recovered old and new date strings without an explicit deletion marker. |

The order reverses between examples. Picking the first or last date is unreliable. Treat dates as printed here. These experiments do not infer times missing from the page or issue bidding advice. A third useful challenge to the premise is [New York DOCCS Addendum 6](https://doccs.ny.gov/system/files/documents/2024/10/addendum-6.pdf#page=1). The revision is also stated in prose, so a missing strike need not cost an answer. That document was read online and excluded from all counts.

### What we counted

Lengths include whitespace, with no normalization. Date counts include repeated matches of `\d\d[.-]\d\d[.-]\d{4}`. The last row is a derived path on the same library.

| Reader and representation | MHI characters | MHI date tokens | RSHA p. 4 characters | RSHA p. 4 date tokens |
|---|---:|---:|---:|---:|
| pdfplumber 0.11.9, page text | 1,193 | 8 | 0 | 0 |
| pypdf 6.21.4, page text | 1,226 | 8 | 0 | 0 |
| pypdfium2 5.13.0, bounded text | 1,224 | 8 | 0 | 0 |
| PDF.js 6.5.438, text item strings joined with spaces | 1,251 | 8 | 0 | 0 |
| Local reproduction of Stateful Swarms text plus tables | 1,936 | 24 | 5, all whitespace | 0 |

[Stateful Swarms dispatch](https://github.com/dl1683/irys-stateful-swarms/blob/df4904836f9132288ecc110192798d59ab00f943/src/ingestion/__init__.py#L25) routes PDFs to [this reader](https://github.com/dl1683/irys-stateful-swarms/blob/df4904836f9132288ecc110192798d59ab00f943/src/ingestion/pdf.py#L8-L25). I reproduced its successful extraction operations locally with pdfplumber. The MHI dates appear three times when table data is appended. The whole four-page RSHA output contains **7,776 characters** despite the near-empty fourth page. A document-wide nonempty check would pass. A check for the presence of the new date would also pass on MHI even though both old dates survive unmarked.

This is a concrete open-source test target. It says nothing about the deployed IRYS service, the repository’s full agent, any other preprocessing path or the answers a model might give. No upstream package, provider or swarm was run.

**The exact cell.** On MHI page 1, pdfplumber returned an outer table with a block of schedule text and a separate inner schedule table. The latter has one row with the exact cell label `Bid Due Date`. Its date cell was `10-11-2026\n13-10-2026`, with a real line break between the dates. This is an extracted table cell. The whole concatenated reader output has repeated values and should be reviewed if a unique row cannot be established.

**Feasibility clue.** Inspecting MHI with pdfplumber found 0 line objects and 139 rectangles. For each exact numeric date word, examine thin rectangles spanning its width. Relative to word height, the top edge lies at 0.524 for both deletions, 0.894 for both underlines, and 1.004 for adjacent lower borders. A line-only detector would miss these marks. A rule counting any horizontal stroke would also hit underlines. This was measured after reading the labels on one file. It is neither a calibrated threshold nor an accuracy result.

**OCR cross-check.** On macOS 27.0.1, render the two pages at 3× via PDFium. Use Apple Vision `VNRecognizeTextRequest` revision 3, accurate, en-US, language correction off. Read only the first candidate string per observation. There were 41 and 40 strings respectively. Both revised and superseded bid dates were readable in each set. This check concerns returned strings only. Other OCR output channels were not scored.

## What the fictional controls establish

The [pair manifest](../../benchmarks/visual/pairs.csv) describes 42 unique, nonempty PDFs and 30 paired comparisons, with some shared originals. The questions concern selected options or surviving numbers. Each cell below counts pairs within one reader. Text comparisons are exact, with no trimming. Each reader produced nonblank text on all 42 files.

| Pair type | Same text in pdfplumber | Same in pypdf | Same in PDFium | Same in PDF.js | Same in text + tables | Different rendered pixels |
|---|---:|---:|---:|---:|---:|---:|
| Answer changes | 12/12 | 12/12 | 12/12 | 12/12 | 12/12 | 12/12 |
| Cosmetic, answer stays fixed | 12/12 | 12/12 | 12/12 | 12/12 | 12/12 | 12/12 |
| Second answer needs review | 6/6 | 6/6 | 6/6 | 6/6 | 6/6 | 6/6 |

**The strongest claim is narrowly mathematical.** For the same question and two different reviewed answers, a deterministic system given exactly the same string and no other information must give the same response to both. It cannot get both right. That is a reproducible loss of information at this boundary. Random guessing can produce different responses without recovering the mark. A difference in strings alone also cannot prove preservation.

If any text change triggers an alert, the plain-string comparison catches **0/12** answer changes. If any pixel change triggers an alert, it catches **12/12** but also alarms on **12/12** cosmetic controls. Report ambiguous pages separately. No MarkFlip detection accuracy follows. These fixtures deliberately exercise visual changes, share templates and give no estimate of market prevalence. Full parser objects, fonts, coordinates, page images and actual model inputs can carry extra information. PDF.js item JSON was not identical in these runs.

## Reproduction recipe

This is a research recipe for the inspected public files and repository fixtures. Keep downloads and dependencies in a separate temporary directory, use no credentials and limit resource use. Run the repository foundation check first. From the repository root, set `PROBE` to that absolute directory and save the issuer files as `addendum.pdf` and `rsha.pdf` there. Compare the hashes before interpreting measurements. If the bytes differ, report a new revision.

| Input | Bytes | SHA-256 |
|---|---:|---|
| addendum.pdf | 101788 | `e29fb4fe87a88c4d40388181312d7bd4d891ab8f6178aa5e75e594504267b521` |
| rsha.pdf | 1023039 | `00834e47ddb959549976e415cee63ac17f1fbe33c58b283abf28bd4f06d07f6a` |
| [pairs.csv](../../benchmarks/visual/pairs.csv) | 2836 | `d8f07e98f23a2f3cb4c931f1254acc45a559b91cc0fd8e711fc7b5dfe0e4004d` |
| [Visual checksums](../../benchmarks/visual/SHA256SUMS) | 3772 | `328472d8d324499825077b4f6eaf77136ea50795b8f041c988cb4c56ffe2799a` |

Use Python 3.12.16 with the Python versions above, pdfminer.six 20251230 and Pillow 13.0.0. The following block uses only those packages. The whole-file digests cover the UTF-8 string from the local text-plus-tables reproduction.

```python
import csv
import hashlib
import os
import re
from pathlib import Path

import pdfplumber
import pypdf
import pypdfium2 as pdfium
from PIL import ImageChops

root = Path("benchmarks/visual")
probe = Path(os.environ["PROBE"])

def parts(page):
    plain = page.extract_text()
    pieces = [plain] if plain else []
    for table in page.extract_tables():
        pieces.extend("\t".join(cell or "" for cell in row) for row in table)
        pieces.append("")
    return pieces

def read(path, number):
    with pdfplumber.open(path) as pdf, pdfium.PdfDocument(path) as doc:
        p = pdf.pages[number - 1]
        page = doc[number - 1]
        text = (p.extract_text(), pypdf.PdfReader(path).pages[number - 1].extract_text(),
                page.get_textpage().get_text_bounded(), "\n".join(parts(p)))
        pixels = page.render(scale=2).to_pil().convert("RGB")
        return text, pixels

with (root / "pairs.csv").open() as stream:
    rows = list(csv.DictReader(stream))
views = {f: read(root / f, 1) for f in {r[s] for r in rows for s in ("left", "right")}}
print(len(views), [sum(bool(t[i].strip()) for t, _ in views.values()) for i in range(4)])
for kind in ("change", "cosmetic", "ambiguous"):
    pairs = [(views[r["left"]], views[r["right"]]) for r in rows if r["test"] == kind]
    print(kind, [sum(a[0][i] == b[0][i] for a, b in pairs) for i in range(4)],
          sum(ImageChops.difference(a[1], b[1]).getbbox() is not None for a, b in pairs))
for name, n in (("addendum.pdf", 1), ("rsha.pdf", 4)):
    path = probe / name
    for t in read(path, n)[0]:
        print(name, len(t), len(t.strip()), re.findall(r"\d\d[.-]\d\d[.-]\d{4}", t))
    with pdfplumber.open(path) as pdf:
        out = "\n".join(s for p in pdf.pages for s in parts(p))
        print(len(out), hashlib.sha256(out.encode()).hexdigest())
        for table in pdf.pages[n - 1].extract_tables():
            for row in table:
                if "Bid Due Date" in row:
                    print([cell for cell in row if cell])
```

Expected whole-file text hashes, in order

- `7971fe1a0464cce5c16273cbb1940776d299a57ba724e8ba0f23bb88bc3c74f1`
- `066776acea7fd646fccae33d5d805c4c71ac60267a0441e8fc006638f9ee7335`

For the fourth reader, use Node 22.16.0 as measured here and install `pdfjs-dist@6.5.438` under `$PROBE/probe`. This research environment differs from the repository’s Node 24 build target. Run in ES module mode from the root. Splitting at commas is limited to this pinned manifest, whose path columns contain no quoted commas.

```js
import { readFileSync } from "node:fs"
import { pathToFileURL } from "node:url"
const dir = process.env.PROBE
const lib = dir + "/probe/node_modules/pdfjs-dist/"
const js = await import(pathToFileURL(lib + "legacy/build/pdf.mjs").href)
async function text(file, n) {
  const job = js.getDocument({ data: new Uint8Array(readFileSync(file)),
    isEvalSupported: false, disableFontFace: true, stopAtErrors: true,
    standardFontDataUrl: lib + "standard_fonts/" })
  try {
    const page = await (await job.promise).getPage(n)
    return (await page.getTextContent()).items.map(item => item.str).join(" ")
  } finally { await job.destroy() }
}
const base = "benchmarks/visual/"
const rows = readFileSync(base+"pairs.csv", "utf8").trim().split(/\r?\n/).slice(1).map(s => s.split(","))
const data = new Map()
for (const f of new Set(rows.flatMap(r => [r[2], r[3]]))) data.set(f, await text(base+f, 1))
console.log(js.version, [...data.values()].filter(s => s.trim()).length)
for (const kind of ["change", "cosmetic", "ambiguous"]) {
  console.log(kind, rows.filter(r => r[1] === kind && data.get(r[2]) === data.get(r[3])).length)
}
for (const [f,n] of [["addendum.pdf",1],["rsha.pdf",4]]) {
  const s = await text(dir+"/"+f,n)
  console.log(f, s.length, s.match(/\d\d[.-]\d\d[.-]\d{4}/g) ?? [])
}
```

The issuer files remain external. The recipes reproduce the counts and hashes, while visual interpretation requires inspecting the cited rows. See the [build plan](BUILD_PLAN.md) for a prospective evaluation that keeps fresh labels away from development.
