# Investigation: not-null-is-unchecked

- Category: design
- Source: docs/design/not-null-is-unchecked.md
- README call: design

- Verified: yes
- Agrees with README: yes

## Claim

notNull: true is still an unchecked fast path. On SQLite a uniform sort emits row compare with no IS NULL guards, so a later NULL fails the seek and the walk stops with hasNextPage false and no error. classifyKeyset falls back to null-safe SQL only for explicit nulls or a null cursor value. MySQL stays null-safe even with the flag. sortSignature omits notNull, and TypeScript allows notNull: true only on non-null field types.

## Code path

src/keyset.ts

## Evidence

- `src/keyset.ts:44-50` — Explicit nulls forces null_safe on any key. A leading key without notNull: true, or whose cursor value is null, also forces null_safe. A non-null cursor on a notNull key does not.
- `src/keyset.ts:70-84` — simple_non_null uses row_compare when the dialect supports it and direction is uniform, else plain_or. supportsPlainOrKeyset false (MySQL) stays null_safe_or. SQLite supports row compare.
- `src/keyset.ts:189-203` — The row-compare predicate is (cols) < or > (vals) with bound parameters and no IS NULL or IS NOT NULL guards, so a NULL component does not satisfy the WHERE.
- `src/paginator.ts:48-72` — Fetched rows are sliced and returned with no check that a notNull key is non-null. hasNextPage is only whether nextPage was minted, so a dropped null ends the walk with no error.
- `src/cursor.ts:143-147` — sortSignature hashes output-or-col, direction, and nulls only. notNull is omitted, so turning the flag on does not invalidate existing tokens.

## Tests named

- `test/reproductions/sql-clauses.test.ts` — keeps null rows when notNull is set on a column that contains null

## Disagreement

The note treats the reproduction's [3, 1, 2] as the walk to lock. Keeping that null row while notNull is set would ignore the flag. README is right to leave this a design note: omitting notNull already uses the null-safe predicate.

## Unknowns

Not recorded.
