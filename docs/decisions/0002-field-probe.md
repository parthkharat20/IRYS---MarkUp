# 0002 · Inspect PDF conversion before task replay

Accepted for the local inspector · 22 December 2026

The [original decision](0001-local-core.md) governs task replay. Testing whether a document representation contains a cancelled date requires access to the source and conversion, while observing a task requires an independent export. Keep these claims and their contracts separate.

Use a single TypeScript field checker in Chrome and Node 24. Both consume byte arrays, use the same schema validators, compare dates without host timezone conversion and emit a deterministic result. A separate Vite build ships a local PDF.js worker and static assets. The website needs no upload service. The original FastAPI server receives no PDF. A worker is a responsiveness boundary and has no hard memory quota.

Use a separate optional Python 3.12 example with pdfplumber for automatic capture. It reads a neutral table selector. It cannot load an assertion. Its optional geometry pass annotates likely deleted words before serialization. Human review and comparison belong to the checker workflow. Transparent benchmarking is possible without a model call. A browser hint cannot certify an extraction.

We considered server-side authoring, a browser extension, and reimplementing the field rules in Python. Those options add document transfers, installation friction or rule drift without a demonstrated need today. Revisit when a real adopter needs private multi-user history, a non-JS consumer that cannot call the CLI, or stronger resource isolation. Publish versioned migrations for any incompatible policy changes.
