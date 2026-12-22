# Test plan

Run `uv run --locked pytest` for the MF-01 replay suite. Run the [foundation check](../scripts/check_foundation.py) separately to verify repository files and examples.

## MF-01

| Test | Setup | Expected |
|---|---|---|
| Golden stale | Load ESIC example | Exit 1, 3/3 answers, 2/3 fully correct, exactly one STALE_TASK |
| Golden clean | Load MHI example | Exit 0, 3/3 fully correct |
| Wrong answer only | Change an answer while leaving the correct register | WRONG_ANSWER only |
| Wrong task | Make the active time different from both old and expected on a changed task | WRONG_TASK |
| Unrelated change | Move an originally fixed time | UNRELATED_CHANGE |
| Two errors | Give a wrong answer and retain an old changed time | WRONG_ANSWER then STALE_TASK |
| Review | Use REVIEW on either side or both | Null values and ordered review findings, exit 1 |
| Invalid data | Bad calendar day, unknown ID, duplicate header, repeated task, missing record, trailing delimiter or empty key | Exit 2, no report on stdout |
| Determinism | Change row order, host timezone and file location | Equivalent parsed report with sorted tasks |
| Generality | Create an unfamiliar case with one unchanged task, different IDs and a calendar boundary | No hardcoded cases, stable results |
| No side effects | Read from read-only inputs with network unavailable | Inputs unchanged and same results |

Validate both examples against [report.schema.json](../contracts/report.schema.json) and test semantic consistency beyond JSON shape. Include a command-level test that captures stderr and stdout independently. A deliberately bad fixture must be asserted to fail. Never replace exit checking with a blanket success.

## Subsequent gates

- SDK and CI — create a clean environment, install the wheel, invoke from outside the checkout, run the same reports. Check the exported API and dependency lock.
- Capture — verify separate answer and task origins. Retain source versions. Record missing capability separately from a mismatch.
- Browser — cover keyboard-only use, long identifiers, empty and invalid reports, accessible status text, local file privacy and 375-pixel layout.
- Corrections — test simultaneous edits, stale approval, denied permission, duplicate delivery, timeout, partial failure and independent read-back. Use isolated stores.
- PDF experiments — preserve unchanged, changed and ambiguous cases as separate groups. Verify no answer key reaches the provider.
