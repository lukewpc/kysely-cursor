# Result: sort-allowlist

- Category: ideas
- Source: docs/ideas/sort-allowlist.md
- README call: idea
- Decision: accept
- Confidence: medium
- Investigation: verified
- Review: partial
- Proof commands: 1

This file is rendered from the phase outputs. A missing phase is not evidence for the claim.

## Recommendation

Defer defineSortAllowlist. Keep non-'desc' directions as asc on the SortSet path; when the helper is added, reject bad dirs only in resolve and append the tie as asc unless the caller set it.

## Why this decision

README lists this under Ideas, not bugs. applySort (base.ts 31-35), both seek predicates, and applyDefaultDirection treat any dir other than exact 'desc' as asc and do not throw. index.ts has no name map. resolve must not replace SortSet. The sample sets the appended tie to desc, but the constraint says default asc unless the caller set it, so do not ship the helper until that rule is the constraint.

## Proof summary

dist/index.js has no defineSortAllowlist. applySort compiles dir 'DESC' as ORDER BY created_at asc, id asc and does not throw. That typo is sought with > in row compare and in portable plain OR. Exact 'desc' compiles desc and <. Omitted dir and 'descending' also order and seek asc, so a typo is a stable wrong page rather than INVALID_SORT.

Disproved: Not recorded.

Not tested: Not recorded.

## Review

No defineSortAllowlist in src/index.ts or dist/index.js. applySort (base.ts 32-35) uses desc() only for exact 'desc', otherwise asc(), and does not throw. cursor.ts 193, keyset.ts 140, and row compare (185, 194) use '<' only for exact 'desc'. README files this under Ideas. The proof script's notNull DESC checks match that code.

Gaps: Did not re-run node /tmp/sort-allowlist-proof.mjs. The recorded tail is not the script suffix: sketch and several ORDER/SEEK lines always print before PROOF_OK. Kysely OrderByDirection is only 'asc' | 'desc', so 'DESC' is untyped at SortItem.

## Follow-ups

Not recorded.

Did not re-run node /tmp/sort-allowlist-proof.mjs. The recorded tail is not the script suffix: sketch and several ORDER/SEEK lines always print before PROOF_OK. Kysely OrderByDirection is only 'asc' | 'desc', so 'DESC' is untyped at SortItem.
