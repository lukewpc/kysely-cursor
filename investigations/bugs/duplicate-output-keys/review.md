# Review: duplicate-output-keys

- Verdict: partial
- Recommendation stands: yes

## What holds

resolveCursor Object.fromEntries on getSortOutput stores only row.id for the two id sorts. sortSignature drops col when output is set and keeps 8 hex digits, so the cursor-tokens aliases share ts:desc:-|id:desc:-. Vitest got [10] not [10, 11, 1], and both signatures c463e5b1. assertLimitSorts rejects only an empty list. Row compare binds both columns to that id. Dist matches. README still wants INVALID_SORT plus col in the hash, not a walk of every row.

## What fails

The hash command is English passed to node -e, not a sha256 program, so its tail does not show that ts:desc:- is 23a670db. The proof script prints JSON {error, pages}, not the page1/page2 summary, so 2d6e6ca9 and the quoted seek SQL are not that command's output. Unknowns say the prefixes were not recomputed, which contradicts proof.disproved.

## Evidence gaps

No created_at token was paginated with the updated_at sorts; only equal signatures were shown. The one-key digest and the links signature were not recomputed from the preimages.

## Revised recommendation

Not recorded.
