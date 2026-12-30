# Matched PDF uploads across five settings

We tested ChatGPT, Claude and Gemini in fresh temporary or incognito chats on the six cases previously run in both Irys Matter modes. For each case we used the same prompt, the same ordered attachments and the same filenames. We checked the local PDF hashes against the Irys records before upload. The underlying model behind each displayed setting and the bytes processed within each provider remain unverified.

Each fraction counts matching fields in one reply against the frozen key. All fields must match. Select a baseline score to see the actual response screenshot. The Irys screenshots remain in the [original Workbench report](../../docs/HOSTED-IRYS.md#matched-pdf-runs).

| Case | Irys Quick | Irys Thorough | ChatGPT | Claude | Gemini |
|---|---:|---:|---|---|---|
| Ministry | 0/3 | 3/3 | [3/3 PASS](mhi-amended-chatgpt.jpg) | [3/3 PASS](mhi-amended-claude.jpg) | [Provider error](mhi-amended-gemini-attempt1.jpg), then [3/3 PASS](mhi-amended-gemini.jpg) |
| BARC | 3/3 | 3/3 | [3/3 PASS](barc-chatgpt.jpg) | [3/3 PASS](barc-claude.jpg) | [3/3 PASS](barc-gemini.jpg) |
| Mumbai | 4/4 | 4/4 | [4/4 PASS](bmc-chatgpt.jpg) | [4/4 PASS](bmc-claude.jpg) | [3/4 FAIL](bmc-gemini.jpg) |
| West Bengal † | 3/4 | 3/4 | [3/4 FAIL](wb-chatgpt.jpg) | [3/4 FAIL](wb-claude.jpg) | [3/4 FAIL](wb-gemini.jpg) |
| FCC | 6/6 | 6/6 | [6/6 PASS](fcc-chatgpt.jpg) | [INVALID](fcc-claude.jpg) | [6/6 PASS](fcc-gemini.jpg) |
| IIT Dhanbad † | 0/1 | 0/1 | [0/1 FAIL](embassy-chatgpt.jpg) | [0/1 FAIL](embassy-claude.jpg) | [1/1 PASS](embassy-gemini.jpg) |

† See the [source rows and label disputes](../../docs/HOSTED-IRYS.md#label-review). All five settings retained West Bengal's unchanged cutoff, which the key expects to be `REVIEW`.

Gemini requested review for Mumbai Packet A. Claude supplied the expected FCC values in the JSON portion but preceded it with a sentence in the copied reply, so the strict grader returned INVALID. Gemini displayed Neon before the initial sends and Auto after the replies. The Ministry retry displayed Auto at both points.

The [capture ledger](runs.json) contains 19 attempts across 18 case/tool combinations. It retains the Gemini error and its fresh retry. The initial capture session was lost during a restart. The ledger covers the fresh replacement set whose screenshots and replies were saved, plus the retry. Crops omit account and history sidebars. ChatGPT text is from the rendered reply. Claude and Gemini text is from their reply copy controls, which may change presentation.

This is a maintainer-run answer comparison on six known cases using one account per tool. Rajasthan still lacks an Irys attachment result. The inputs are matched across tools, while modes and provider interfaces differ. No task-store observations were made in these chats.

To replay, install the locked web dependencies, run `npm --prefix apps/web run probe:compile` and then `node --test apps/web/probe/tests/matched-pdf.test.mjs` from the repository root.
