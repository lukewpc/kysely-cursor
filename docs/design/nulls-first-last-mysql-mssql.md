# MySQL and SQL Server cannot place nulls

**Kind:** Design issue
**Status:** Open. The throw is specified. The gap is the missing emulation.

## Summary

`nulls: 'first' | 'last'` works on Postgres and SQLite, which accept `NULLS FIRST` / `NULLS LAST`. MySQL and SQL Server set `supportsNullSortDirective: false`. `BasePaginationDialect.applySort` throws `INVALID_SORT` (`This dialect does not support nulls first/last`) before the predicate runs.

## What goes wrong

The predicate already knows both placements. `buildCursorPredicateRecursive` takes the effective nulls direction from the sort or from `meta.defaultNullsSortAsc`. Only the `ORDER BY` clause refuses to express a non-default placement.

Engine defaults when `nulls` is omitted:

| Dialect    | ASC         |
| ---------- | ----------- |
| Postgres   | nulls last  |
| MySQL      | nulls first |
| SQL Server | nulls first |
| SQLite     | nulls first |

A product that wants "null scores last" on every database can say so on Postgres and SQLite and must drop the option, or fork the query, on MySQL and SQL Server. Previous-page inversion flips an explicit `nulls` so the backward order is the reverse of the forward order. An emulated `ORDER BY` has to use the same flipped direction or the backward walk breaks. The regression tests around null boundaries are the spec for that.

## Direction

Emulate the clause with `CASE` / `IIF` and keep the existing predicate. Sketch in [nulls emulation](../ideas/nulls-emulation.md). Generated SQL has to match the predicate's idea of which nulls are already passed, including after `invertSorts`.
