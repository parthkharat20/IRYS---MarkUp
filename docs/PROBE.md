# MarkFlip PDF inspector

[Observed results](PROBE-RESULTS.md) · [Judge walkthrough](PROBE-DEMO.md) · [Field contract](../contracts/field/README.md) · [Design decision](decisions/0002-field-probe.md)

## First minute

Open the [public inspector](https://markflip.suregiraffe512.chatgpt.site/#inspector) in a modern browser with JavaScript and workers enabled. No account or installation is needed. Start with the fictional example or choose a public PDF. Your selected document and imported observations are read inside the browser.

1. Compare the crossed-out April date on the fictional notice with PDF.js plain text. The amber highlight is a visual suggestion.
2. Pick **Use the sample’s reviewed test**. Check the crops. Click **1 · Plain text**, then **2 · Preserve marks**. Both observations were produced locally by the Python adapter on the same file. The review is synthetic. The inspector computes the results on demand.
3. Open **Blind challenge**. Try to answer from the text. After you choose, MarkFlip renders three owned documents and reports whether the freshly extracted strings match.
4. To author a test, open a PDF, pick the correct page and give the field a name and a stable ID. For a changed field, select the active and cancelled values against the source. Check **Unchanged field** for a fixed control. Use **Mark a region** if the date has no box. Draw it or enter percentages. Confirm only when the source is clear.
5. Choose **Save test**. Keep the resulting `reviewed.json` out of the input to the pipeline. Import an observation or paste the complete isolated date cell. A pasted check is always manual. Saving a raw observation exports field text. You can load the original PDF and saved test to repeat a check later. Replacing the source or changing pages clears unsaved review state.

## Local and hosted builds

The production app uses GitHub Pages with the [publish workflow](../.github/workflows/pages.yml). Repository Settings → Pages uses **GitHub Actions** as its source. The workflow builds the same static Vite output under the project path. The existing Sites link stays available. A custom domain can be connected after its owner supplies the domain and configures DNS. Use the [GitHub Pages address](https://parthkharat20.github.io/IRYS---MarkUp/) for the latest public build.

For an optional local copy use Node 24, npm, Python 3.12 and Make. Run `make probe` and open [the local inspector](http://127.0.0.1:4178/#inspector). After the first build, use `npm --prefix apps/web run probe:serve`. The PDF worker needs an HTTP origin. The build uses the Python standard library to assemble a public, allowlisted replay archive.

The public deployment is a static snapshot of `apps/web/probe/dist/` from `make probe-build`. GitHub Actions tests and packages the artifact. A push alone does not update the public site. For a release, publish the contents of that directory to the existing MarkFlip site, including its worker, fonts, CMaps, decoder assets, fictional controls and notices. Do not publish the checkout, raw captures or local API. The build embeds a document content security policy and a no-referrer policy. Apply the [full headers](../apps/web/probe/vite.config.ts) where the host supports them. The browser cannot enforce frame-ancestor restrictions from a meta element.

## Use your own conversion

The inspector previews PDF.js's page text. That is not evidence of what your production assistant saw. Capture your actual field after extraction, cleanup or retrieval using the [observation schema](../contracts/field/observation.schema.json). A developer integrating an existing pipeline should supply an exact field excerpt with stage, format, selector, version and origin. If the row cannot be isolated, return an uncertain mapping. Never use the reviewed date to choose the row.

For an independent local reference implementation, install Python 3.12 and uv on macOS or Linux. From the repository root, after the web build, run

```sh
uv sync --locked --group app --group field --python 3.12
node examples/field/reproduce.mjs
```

That command creates fresh plain and marked captures on a fictional revision and unchanged row, checks both CLI and SDK, compares the captured sample to the shipped observations and checks the image-only control. It exits successfully only when the expected negative and positive controls behave as documented.

For your own ruled table, select the exact printed **row label** and the **one-based column index** in pdfplumber’s extracted table. Blank columns count. Set `--field-id` to the ID used in the browser. The capture process never receives `reviewed.json`.

```sh
.venv/bin/python examples/field/capture.py --pdf source.pdf --page 1 \
  --row "Bid Due Date" --column 2 --field-id bid-due > observed.json
node apps/web/probe/build/cli/main.js check --pdf source.pdf \
  --assertion reviewed.json --observation observed.json --ci
```

Use `--fold-whitespace` to compare complete row labels with runs of whitespace collapsed. Duplicate matches require review. For an alternative extraction, add `--preserve-strikes` and direct stdout to a fresh file. Or run both commands together with a new private output directory

```sh
mkdir -p .local/runs
sh examples/field/compare.sh source.pdf 1 "Bid Due Date" 2 bid-due .local/runs/trial-01
```

Compare `plain.json` and `strike.json` in the browser or CLI. The two `*.raw.json` files contain the full page text and tables for private inspection. Keep them out of Git. An existing run directory is rejected.

## Local SDK

After `npm --prefix apps/web run probe:compile`, an ES module from the repository root can use the same typed checker as the UI.

```js
import { readFileSync as read } from 'node:fs'
import { checkField, exitCode } from './apps/web/probe/build/core/index.js'

const result = await checkField(read('source.pdf'), read('reviewed.json'), read('observed.json'))
console.log(JSON.stringify(result))
process.exitCode = exitCode(result, true)
```

This is a local module with generated declarations. There is no separately published npm package. Node 24 and a secure browser origin provide Web Crypto. The existing `markflip` Python CLI still scores task snapshots separately.

## Verification and limits

For a fresh test environment, install Chromium after npm dependencies, then run the release checks.

```sh
npm --prefix apps/web ci
npm --prefix apps/web exec -- playwright install chromium
make probe-check
```

The production build serves static assets, including an isolated module worker. Use the [preview headers](../apps/web/probe/vite.config.ts) on any deployment and keep resource paths and worker MIME types intact. No page content is interpreted as HTML, no interactive annotation layer is attached and files stay in memory unless the user explicitly copies or exports data. The help link opens GitHub only on request.

Use public test material. The browser accepts PDFs up to 8 MiB and 200 pages, with individual checks limited to pages 1–20. Rendering is capped at 4 million pixels, 10 seconds per page, 4,000 text items, 64 KiB per text preview or JSON input and a 16,384-character field. The Python adapter accepts documents up to 200 pages with selection restricted to pages 1–20 and has additional process and complexity limits. A browser worker cannot guarantee a hard memory cap. Ink hints are heuristic. They can miss faint, rotated, scanned, annotated or fragmented dates. The adapter covers upright words crossed by short horizontal lines or filled rectangles. Text alone cannot demonstrate a downstream model error. Image-only pages need manual review or a separately evaluated OCR pipeline.
