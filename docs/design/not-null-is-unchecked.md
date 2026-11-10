# `notNull: true` drops real nulls

**Kind:** Design issue
**Status:** Open
**Reproduction:** `test/reproductions/sql-clauses.test.ts` (`keeps null rows when notNull is set on a column that contains null`)

## Summary

`notNull: true` selects plain `OR` or row compare and removes the `IS NULL` guards. It is an opt-in promise about the data. Nothing checks the promise. A real null fails the comparison (`NULL > $1` is unknown, and a row compare involving null is unknown) and the row disappears for the rest of the walk.

## What goes wrong

SQLite, `name DESC, id DESC`, `notNull: true` on `name`, rows `('b', 3)`, `('a', 1)`, `(null, 2)`. DESC puts nulls last. The null-safe walk is `[3, 1, 2]`. The `notNull` walk is `[3, 1]`. Row 2 is gone, and `hasNextPage` is false. No error.

`classifyKeyset` falls back to the null-safe predicate when the _cursor value_ is null. That saves a page whose boundary is itself null. It does not save later nulls when the cursor value is non-null. Explicit `nulls: 'first' | 'last'` also forces the null-safe path, so the lie is specifically the default placement plus `notNull: true`.

TypeScript only allows `notNull: true` on a non-null field type. A column that is nullable in SQL and typed non-null still typechecks. The README says this. The runtime failure mode is silent data loss, which is harsher than a throw.

The flag is not part of the sort signature. Turning it on does not invalidate old tokens. Those tokens still hold the same values. They become wrong only when nulls exist.

## Direction

Keep the fast path for columns that are actually non-null. For a violation:

- Prefer the null-safe predicate whenever a fetched page contains a null in a `notNull` key, and throw if that happens so the bad flag is visible.
- That throw does not restore rows the `WHERE` already removed. A debug mode that runs the null-safe predicate in parallel is expensive. The practical check is a partial index or a schema test outside the library, plus a loud error when a returned row breaks the flag.

The reproduction locks the safe result: the null row is part of the walk. See also [nullable key forces the slow predicate](./nullable-key-forces-null-safe-predicate.md).
