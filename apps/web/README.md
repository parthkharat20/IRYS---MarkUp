# MarkFlip review app

Use `make app` from the project root to build and start the [local browser workspace](http://127.0.0.1:8765). Import or export v1.0 JSON reports, filter findings, inspect source evidence, compare snapshots for the same case revision, or choose **Run replay** to review four separate local evidence files. The same Python evaluator serves the CLI and the browser.

After a build, open `dist/markflip-review.html` on disk to review reports without a server or network. The review UI uses strict TypeScript and a validator generated at build time from the [report schema](../../contracts/report.schema.json). The local replay form is available when the loopback server is running. Bundled controls are explicitly simulated.

From the project root, run the production build and browser suite.

```sh
uv sync --locked --group app --python 3.12
npm --prefix apps/web ci
npm --prefix apps/web run build
cd apps/web
npx playwright install chromium
npm test
```

The tests cover the production browser bundle, narrow screen layout, keyboard review, import errors, JSON export and file replay. A test opens the standalone viewer from disk with network requests blocked. See the [review design](../../docs/REVIEW.md) and [walkthrough](../../docs/DEMO.md).
