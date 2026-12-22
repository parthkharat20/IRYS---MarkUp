# Field protocol v1

**One test covers one numeric calendar date cell on one exact PDF revision.** See the [inspector guide](../../docs/PROBE.md) for capture commands.

| File | Use | Example |
|---|---|---|
| [Assertion schema](assertion.schema.json) | Human-readable locator, stable test and field IDs, revision, page, rotation, active date and optional cancelled date with normalized boxes. | [Fictional assertion](../../benchmarks/field/amendment.json) |
| [Observation schema](observation.schema.json) | One independently selected text field with exact parser provenance and mapping state. | [Plain](../../benchmarks/field/plain.json) and [marked](../../benchmarks/field/strike.json) |
| [Result schema](result.schema.json) | Decision, reason, eligibility, offsets and input digests, or a redacted invalid-input error. | [Negative result](example-result.json) |

JSON is UTF-8 with no repeated keys or unrecognized fields. SHA-256 digests are lowercase hex. Compute source and JSON digests on exact file bytes and the observation text digest on its UTF-8 bytes. The configuration digest identifies the adapter’s serialized settings. Mismatched source, page or field is invalid. A digest cannot authenticate a reviewer or guarantee that a tool was run.

Pages start at one. The displayed page origin is top left after rotation. Boxes use fractions `x,y,w,h` with positive area fully inside the page. Dates match their source lexemes and use valid ISO calendar days. Revised fields require distinct old and active values. Fixed fields have null old values. Change the revision whenever expectations change.

## Decision order

1. Reject malformed schema, key or mismatched evidence. There is no default success.
2. Review missing, ambiguous or textless mappings. A confirmed unique empty cell fails.
3. Accept one or two numeric dates separated by whitespace. Use DD-MM-YYYY or DD.MM.YYYY consistently. Only the `strike` format interprets `~~date~~` as deleted. Review duplicate dates, unsupported text, mixed separators and multiple deletions.
4. An unmarked old date fails even when the new one is present. A missing or struck current date fails. Any other unexpected value requires review.
5. Pass only the current date alone or the current date with an explicitly deleted old value. This rule allows omission of obsolete history. Matches use zero-based UTF-16 start offsets and exclusive ends, excluding strike delimiters.

| CLI exit | Meaning |
|---|---|
| 0 | Pass |
| 1 | Field failed |
| 2 | Invalid input or command |
| 3 | Review, or a passing result lacking CI eligibility under `--ci` |
| 4 | Unexpected internal error |

The JSON decision is stable across normal and CI modes. Only automated extractions from a local reader or pipeline and automated final-context captures from a pipeline can qualify. A synthetic assertion, manual selection, preview or synthetic observation cannot clear the gate. Origin is declared by the capture producer. The CLI never executes that producer. The separate [task replay contract](../README.md) retains its own exit statuses.
