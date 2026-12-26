# Draft question about competing active entries

**Unsent.** The reproduction uses the locked [`@iqidis/blackboard-mcp` 0.2.4](https://registry.npmjs.org/@iqidis%2fblackboard-mcp/0.2.4) in a disposable local board. Run `make blackboard` from the MarkFlip checkout. The [replay script](../../examples/blackboard/replay.mjs) reads the saved state separately after each tool call and checks it against the [recorded control](../../benchmarks/comparison/control-events.json).

| Scripted delivery | Input | Active entries for three labels |
| --- | --- | --- |
| Original | Three original deadlines | 3 |
| Amendment | Three revised entries with supersession links deliberately removed | 6 |
| Repeat | Same revised batch appended again | 9 |

The local [recorded agent](../COMPARISON.md#2-a-real-amendment-persisted-across-processes) explicitly superseded the three prior entries and read the board on repeat. It ended with three active entries. The scripted client created the competing entries deliberately, and the agent path did not attempt an identical write.

Is accepting competing active labels without explicit supersession expected under the append contract? If so, would a documentation example or optional warning help integrators catch this before exporting deadlines? The observation is limited to the pinned local package and these inputs. Hosted Workbench task state was unobserved.

This draft awaits owner approval before any upstream communication.
