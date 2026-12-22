# Review client · planned

When MF-04 starts, initialise React with strict TypeScript and Tailwind in this directory. Keep the npm lockfile here. No frontend package, build process or server exists yet.

The initial client opens a local JSON file and validates the [report contract](../../contracts/README.md) before rendering it. Follow the [review workflow](../../docs/REVIEW.md). Render evidence and status. Do not recompute decisions, request AI credentials or upload files silently.

Use a conspicuous simulated-data label for the two examples. Test stale, clean, unsupported and invalid states. A future HTTP adapter should supply the same report type.
