# Investigation schema

Each note under `docs/bugs`, `docs/design`, and `docs/ideas` gets one directory:

```text
investigations/<category>/<slug>/
  investigation.md
  proposals.md
  proof.md
  review.md
  result.md
```

`<category>` is `bugs`, `design`, or `ideas`. `<slug>` is the note filename without `.md`. `investigations/README.md` is the index. This file is the contract.

The workflow `.grok/workflows/investigate-discoveries.rhai` fills these files. This repository gitignores `.grok/`, so that script is local until the ignore rule changes.

## How a note moves through the workflow

1. **Investigate.** A reader checks the note against `src/` and the named tests. It does not run the suite.
2. **Propose.** A second reader offers at most three options and one recommendation. The README call (`fix`, `later`, `leave`, `design`, `idea`) is the disposition unless the review later rejects it.
3. **Prove.** An executor runs one targeted check in a scratch worktree. Waves of three, so database containers and Vitest do not all start at once. Nothing in this phase is applied to `src/` or `test/`.
4. **Review.** A skeptic who did not do the earlier phases re-reads the cited lines. A missing or failed review does not count as agreement.
5. **Write up.** The script renders these markdown files from the structured phase outputs. The writer may not invent evidence.
6. **Check.** `git status` must show only `investigations/`.

## Decision and confidence

`result.md` uses the same words as the index.

| Decision | Meaning |
| --- | --- |
| `accept` | The review accepted the proposal. |
| `revise` | The review rejected it, or returned a different recommendation. |
| `unreviewed` | The review phase returned nothing. The proposal is not accepted. |

| Confidence | When |
| --- | --- |
| `high` | The investigation verified the claim, the review verdict is `confirmed`, and at least one proof command was recorded. |
| `medium` | The review is `partial`, or it is `confirmed` but no command was recorded. |
| `low` | The review is missing or `rejected`, or the investigation did not verify the claim. |

A failing reproduction is evidence that the current code does not match that test. It is not, by itself, a reason to override the README call. Several reproductions lock a contract the README explicitly does not want.

## Proof rules

- Do not run `pnpm test`, coverage, or the bench suite.
- SQLite reproductions and compile-only SQL checks are the default.
- Docker only for a claim that cannot be shown any other way, and only when `docker info` succeeds.
- A container or timeout failure is `untested`, not a confirmed bug.
- Prototypes live in `/tmp` or the scratch worktree and import `dist/` when they need the library.

## File headings

`investigation.md`: Claim, Code path, Evidence (`file:lines`), Tests named, Disagreement, Unknowns.

`proposals.md`: Options (change, files, risk, rejected because), Recommendation, Why, Out of scope.

`proof.md`: Approach, Commands (exit code and output tail), Proved, Disproved, Not tested, Prototype.

`review.md`: Verdict (`confirmed`, `partial`, or `rejected`), whether the recommendation stands, What holds, What fails, Evidence gaps, Revised recommendation.

`result.md`: Decision, confidence, recommendation, why, proof summary, review, follow-ups.

Empty phase output is written as "did not return a usable result". That is not confirmation.
