# Result: duplicate-output-keys

- Category: bugs
- Source: docs/bugs/duplicate-output-keys.md
- README call: fix
- Decision: accept
- Confidence: medium
- Investigation: verified
- Review: partial
- Proof commands: 4

This file is rendered from the phase outputs. A missing phase is not evidence for the claim.

## Recommendation

Throw INVALID_SORT from assertLimitSorts when two sorts share an output name, and include col in sortSignature when output is set, still sliced to eight hex digits.

## Why this decision

resolveCursor's Object.fromEntries keeps a single id, and the seek binds both columns to that value, so page size 1 returns [10] and then nothing. sortSignature ignores col once output is set, so a created_at token is accepted for an updated_at sort with the same alias. Reject the list and put col in the existing hash. The walk reproduction wants [10, 11, 1], which is the wrong fix. README says c463e5b1 is the two-key digest, not the note's one-key examples.

## Proof summary

Page size 1 on the shared-output links sorts returns [10] then []. Cursor k is only {id:10}; author_id is dropped. The seek is (links.author_id, links.id) > (?, ?) bound to 10, 10. No INVALID_SORT. The two-key created_at and updated_at sorts both sign as c463e5b1. Preimage ts:desc:- is 23a670db; ts:desc:-|id:desc:- is c463e5b1.

Disproved: The note assigns c463e5b1 to its one-key created_at and updated_at examples. That preimage ts:desc:- hashes to 23a670db. c463e5b1 is the two-key preimage ts:desc:-|id:desc:- that the cursor-tokens sorts share. The README digest correction holds.

Not tested: Did not feed a created_at token into an updated_at paginate. Those two signatures are identical, which is the inequality check paginate uses.

## Review

resolveCursor Object.fromEntries on getSortOutput stores only row.id for the two id sorts. sortSignature drops col when output is set and keeps 8 hex digits, so the cursor-tokens aliases share ts:desc:-|id:desc:-. Vitest got [10] not [10, 11, 1], and both signatures c463e5b1. assertLimitSorts rejects only an empty list. Row compare binds both columns to that id. Dist matches. README still wants INVALID_SORT plus col in the hash, not a walk of every row.

Gaps: No created_at token was paginated with the updated_at sorts; only equal signatures were shown. The one-key digest and the links signature were not recomputed from the preimages.

## Follow-ups

The two hex prefixes were not recomputed from the preimages, so the README's digest correction is not independently confirmed.

No created_at token was paginated with the updated_at sorts; only equal signatures were shown. The one-key digest and the links signature were not recomputed from the preimages.
