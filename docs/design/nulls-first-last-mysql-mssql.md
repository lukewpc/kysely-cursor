# MySQL and SQL Server place explicit nulls with a leading key

**Kind:** Design issue
**Status:** The throw is replaced. Explicit nulls emit a leading key. Omitted nulls stay on the engine default.

## Summary

`nulls: 'first' | 'last'` on Postgres and SQLite still emits `NULLS FIRST` / `NULLS LAST`. MySQL and SQL Server have no NULLS directive, so `supportsNullSortDirective` stays false. This change replaces the old `INVALID_SORT` throw (`This dialect does not support nulls first/last`). `applySort` no longer rejects an explicit placement on those dialects.

When `nulls` is `first` or `last`, the order clause is a leading non-cursor key and then the column. MySQL supplies `(col IS NULL)`. SQL Server supplies `IIF(col IS NULL, 1, 0)`. The key is ASC when that `nulls` value is last and DESC when it is first. `applySort` uses the value already on the sort after `invertSorts`. It does not flip the placement again. The key is not added to cursor `k` or `sortSignature`.

Omitted `nulls` add no leading key and no `NULLS FIRST` or `NULLS LAST` clause. Null order stays on the engine default. The predicate still uses `defaultNullsSortAsc` for that case.

## Engine defaults when `nulls` is omitted

| Dialect    | ASC         |
| ---------- | ----------- |
| Postgres   | nulls last  |
| MySQL      | nulls first |
| SQL Server | nulls first |
| SQLite     | nulls first |

Previous-page inversion flips an explicit `nulls` together with the direction, so the backward order is the reverse of the forward order, including across a null boundary. The leading key follows that flipped value.
