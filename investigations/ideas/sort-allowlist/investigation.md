# Investigation: sort-allowlist

- Category: ideas
- Source: docs/ideas/sort-allowlist.md
- README call: idea

- Verified: yes
- Agrees with README: yes

## Claim

There is no query-string sort allowlist. A direction other than exact 'desc' is ordered and sought as asc in applySort and the keyset predicates, so a typo is a stable wrong order rather than INVALID_SORT.

## Code path

src/dialect/base.ts

## Evidence

- `src/dialect/base.ts:31-35` — applySort uses s.dir ?? 'asc' and calls desc() only when dir === 'desc'. Any other string, including 'DESC', becomes asc(). It does not throw.
- `src/cursor.ts:177-193` — buildCursorPredicateRecursive sets cmp to '<' only when applyDefaultDirection(sort.dir) === 'desc'. Every other direction is sought with '>'.
- `src/keyset.ts:129-140` — buildPlainOrPredicate uses the same rule: a direction that is not exactly 'desc' compares with '>'.
- `src/sorting.ts:12-64` — applyDefaultDirection returns dir ?? 'asc' and does not reject other strings. SortItem has optional dir plus col/output. This file defines no allowlist helper.
- `src/index.ts:28-42` — Public exports are SortItem, SortSet, and paginate. Callers pass SortSet columns directly; nothing maps a query-string name or rejects an unknown direction.

## Tests named

Not recorded.

## Disagreement

Not recorded.

## Unknowns

Not recorded.
