# Dialect tests sort the expected order in JavaScript

**Kind:** Design issue
**Status:** Open

## Summary

`fetchAllPlainSorted` in `test/dialect/shared.ts` loads the fixture and sorts it with `compareRows`. Page assertions compare ids to that array. The database's `ORDER BY` is what `paginate` actually runs. The expected list is a second implementation of the same null and direction rules.

## What goes wrong

A predicate that disagrees with `compareRows` fails the test. Good. A predicate, `applySort`, and `compareRows` that share one mistaken rule agree with each other and the test passes. Collation is the sharp case: `compareRows` uses JavaScript `<`. The engines use their column collation. The fixture is mostly ASCII plus `Chloé`. A collation that orders `é` differently from JavaScript would fail. A bug that matches JavaScript and not the engine's `ORDER BY` on data the comparator happens to get right would not.

There is no snapshot of the SQL string. A regression that emits `LIMIT` beside SQL Server `TOP`, or that drops `NULLS LAST`, is caught only when the returned ids change. The `LIMIT` bug is invisible to these tests because they never put a limit on the input query. See [compiled SQL snapshots](../ideas/compiled-sql-snapshots.md).

The oracle also loads every row. That is fine for 15 fixture rows. It is not a check that the seek used an index.

## Direction

Keep the walk tests. Add SQL snapshots per dialect for the null-safe tree, plain `OR`, row compare, previous-page inversion, and SQL Server `TOP` versus `OFFSET/FETCH`. For one nullable sort, also assert against `SELECT ... ORDER BY` executed by the engine with the same nulls clause, and use that result as the expected id list. `compareRows` can stay as a comment on the rules, not as the only oracle.
