# Security and data handling

MarkFlip runs as a local read-only evaluator with a loopback browser interface. The standalone report viewer can run without a server. The default is local read-only work with synthetic or public inputs. The following controls are requirements for implementation.

| Risk | Control | Verification |
|---|---|---|
| Documents containing instructions | Treat imported content as data. Keep the agent's tool permissions outside document control. | An embedded instruction cannot trigger a call, change a key or approve an edit. |
| Credentials or private evidence | Use local ignored settings and private capture folders. Restrict inputs to necessary fields and redact diagnostics. | Check staged files, screenshots, test snapshots and logs before sharing. |
| Untrusted PDFs or archives | Enforce input size, page, time and memory limits. Isolate parsing, reject path escapes and disable external fetches. | Exercise oversized files, invalid paths and malformed pages safely. |
| Untrusted CSV or JSON | Validate exact fields and types. No evaluating text as code, HTML or spreadsheet formulas. | Check duplicates, formula-like IDs, unsupported versions and malformed times. |
| Unintended communication or edits | Keep provider calls and writes off by default. Scope approved sandbox access to specific tasks. | Offline tests pass without API keys. A denied or stale proposal cannot write. |
| Incorrect proof | Separate private answer keys from model inputs and capture the destination independently. | No self-reported task is counted as independent evidence. |
| Replay and concurrent edits | Tie proposals to source and store revisions, require human approval and verify after writes. | Repeated events are safe. A conflicting version triggers review. |

## PDF inspector

Use public test material. The inspector uses a local PDF.js worker, static resources and in-memory processing. No PDF is sent to the task API. Rendering is isolated for responsiveness with page, pixel, text, time and input limits. The worker cannot cap the entire browser process's memory. The example capture script runs a separate process with size and time limits, Linux address-space limits and peak-memory checks on macOS. It is a development tool for public sources. Do not run an untrusted parser as a privileged service.

Only serve the built static directory. The public inspector embeds a restrictive document policy and no-referrer metadata. Use the [preview response headers](apps/web/probe/vite.config.ts) where configurable. A meta policy cannot apply `frame-ancestors` or HTTP response headers to a worker. Do not rely on the public demo for sensitive documents. Raw captures can include complete page text and tables. Test files contain reviewed date values. Keep test files out of parser inputs, protect exports and treat declared origins as unauthenticated.

## Handling evidence

- Use public or fictional inputs for demos. Do not ingest personal documents, real contact lists, private contracts or live calendars into public demos. Keep local records only as long as needed and remove them under the agreed retention policy.
- Never log API tokens, cookies, prompts with private information or raw uploads. Keep all secrets outside Git and the web client. An ignore rule cannot remove already tracked files.
- Do not expose development services to public networks by default. Before sharing a service, add authentication, scoped access, request limits, safe error handling and a documented deletion path.
- Keep pull request automation read-only with no secrets. Review pinned action changes and dependency locks.

## Report an issue

Use the maintainer's private reporting channel. When GitHub private vulnerability reporting is enabled, use the repository's Security tab. If unavailable, contact the project owner privately and request a secure channel. Include a minimal redacted reproduction, affected revision and expected impact. Never put private evidence into a public issue. If a credential leaks, revoke it at its issuer and review exposure before resuming tests.
