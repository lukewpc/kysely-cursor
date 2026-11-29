# Investigation: hybrid-row-compare

- Category: ideas
- Source: docs/ideas/hybrid-row-compare.md
- README call: idea

- Verified: yes
- Agrees with README: yes

## Claim

Hybrid row compare is still unimplemented. A non-null prefix plus a later nullable key makes classifyKeyset return null_safe for the whole list, and emitKeysetPredicate emits one null-safe OR tree from index 0 instead of a prefix range plus a null-safe tail.

## Code path

src/keyset.ts

## Evidence

- `docs/README.md:81-86` — Ideas are capabilities not in the library yet. hybrid-row-compare is listed as row compare on a non-null prefix with null-safe only after that.
- `src/keyset.ts:44-50` — Any explicit nulls, or any non-final key that is not notNull or whose cursor value is null, returns {kind:'null_safe'} for the whole sort list.
- `src/keyset.ts:70-112` — Emission is all-or-nothing: null_safe_or calls buildCursorPredicateRecursive from index 0, otherwise plain_or or a full-tuple row_compare. No prefix split.
- `src/cursor.ts:167-203` — buildCursorPredicateRecursive accepts a start index, but the null-safe path always recurses through the remaining keys from the caller’s index, defaulting to 0.
- `src/dialect/mysql.ts:10-13` — MySQL sets supportsRowValueCompare and supportsPlainOrKeyset false, so it never leaves the null-safe OR tree.

## Tests named

Not recorded.

## Disagreement

Not recorded.

## Unknowns

Not recorded.
