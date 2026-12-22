# Reviewer experience

**Primary question** — which active task is wrong, what did the assistant say and where is the supporting evidence?

## Screen 1 · Open a report

Offer a local JSON file picker and an explicit “Open simulated example” action. Display schema support and a concise privacy notice. No background uploads. A malformed file gets a field-specific error, never a blank dashboard or a zero score.

## Screen 2 · Compare

Show case ID, revision and origin above the task table. Separate “Answers correct” from “Answers and tasks correct”. The bundled ESIC example reads 3 of 3 and 2 of 3, respectively. Always display a simulation banner for examples.

| Column | What the reviewer needs |
|---|---|
| Task | Stable ID and readable label |
| Before | Previous recorded time |
| Expected | Independently reviewed time |
| Assistant | Reported time or explicit request for review |
| Active task | Value from the register |
| Finding | Text status plus a non-colour indicator |

Show all timestamps as day, abbreviated month, four-digit year and 24-hour IST. Sort failures before passes in the viewer without mutating the report. Provide “Show all” and “Needs attention”. Use a true table on desktop and labelled rows on mobile.

## Screen 3 · Explain and rerun

Select a row to show the source ID, location in the document, and the specific disagreement. If the source is absent, show “Source unavailable”. Keep an obvious way to return to the same row. For v1 export a read-only report or load a second report. Only compare runs with the same case and revision. Explain provenance differences. No button claims a correction has been applied without fresh evidence.

## Acceptance

- Every control works with a keyboard. Focus is visible and returns after closing details.
- Distinct renderings for empty, loading, unsupported version, invalid, stale, preserved, review and clean states.
- Test at 375 and 1280 CSS pixels, enlarged text and with long task IDs. Do not hide the timezone.
- Render imported strings as text. Source navigation only uses a reviewed source registry. Avoid raw HTML or arbitrary links from report data.
