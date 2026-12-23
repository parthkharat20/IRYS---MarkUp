# Draft question about active entries on repeated ingestion

Package and version are `@iqidis/blackboard-mcp` 0.2.4. With the locked package, replay the [public control](../../benchmarks/comparison/control-events.json) using `make blackboard`. The scripted client removes the supersession links before it writes the changed deadlines, then repeats that write. It observed six active entries after amendment and nine after repeat. The [recorded agent run](../../docs/COMPARISON.md#2-a-real-amendment-persisted-across-processes) instead retired old entries and skipped the repeated write.

Is accepting unlinked competing deadlines expected under the append contract? If so, would a documentation example or opt-in warning for duplicate active labels help integrators detect this before using the board for scheduling? The client created the condition deliberately. This evidence concerns the local package and its saved entries.

This draft awaits owner review before any upstream communication.
