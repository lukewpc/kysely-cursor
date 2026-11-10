# Sub-millisecond timestamps are replayed

**Kind:** Bug
**Status:** Open
**Reproduction:** `test/reproductions/timestamp-precision.test.ts` (`pages each timestamptz row once when values differ by microseconds`)

## Summary

The quick start sorts a `Date` column. JavaScript `Date` keeps milliseconds. Postgres `timestamptz`, MySQL `DATETIME(fsp > 3)`, and SQL Server `datetime2` store finer values. The usual drivers (`pg`, `mysql2`, `tedious`) turn those columns into `Date` before this library sees the row, so the cursor holds a truncated instant. The next seek compares the original column to that truncated value and the boundary row matches again.

## What goes wrong

V8 parses extra digits by keeping only milliseconds:

```text
2023-01-01T00:00:00.000123Z -> 2023-01-01T00:00:00.000Z
2023-01-01T00:00:00.000600Z -> 2023-01-01T00:00:00.000Z
```

Take two Postgres rows inserted as `00:00:00.000100+00` and `00:00:00.000200+00`, sorted `created_at ASC, id ASC`, page size 1. `node-pg` returns the same `Date` for both. The first page is row 1. Its cursor binds `00:00:00.000`. In the database, row 1's real timestamp is still greater than that value, so `(created_at, id) > (truncated, id)` is true for row 1. Page 2 is row 1 again. A client that follows `nextPage` loops on that row.

Rows that share the truncated millisecond and were already returned also match `column > truncated`, so the whole bucket can be replayed, not only the boundary row.

Millisecond-aligned values are unaffected: `new Date()` from the app, `timestamp(3)`, `datetime2(3)`, `DATETIME(3)`. The shared dialect fixture inserts `Date.UTC(...)` midnights, so it never hits this. `now()`, `CURRENT_TIMESTAMP(6)`, and `GETUTCDATE()` do.

## Why

`resolveCursor` stores `item[output]` as the driver returned it. SuperJSON round-trips that `Date`. The seek then binds it with `eb(col, cmp, value)` or `sql.val`. The library never had the microseconds. The comparison is still wrong because the column has more precision than the parameter.

Text timestamps do not have this bug. A SQLite `TEXT` column holding `2023-01-01 00:00:00.000100` round-trips the full string and pages each row once.

## Direction

Document the trap next to the `Date` example. Recommend one of:

- Store the sort column as `timestamp(3)` / `datetime2(3)` / `DATETIME(3)`.
- Select a full-precision string (`created_at::text`, or a driver type parser that returns strings) and sort that output.
- Offer a small helper that adds the text projection and the matching `SortItem`. See [full-precision timestamps](../ideas/full-precision-timestamps.md).

The library cannot recover digits the driver already dropped. A test that inserts microseconds through SQL and walks with the default `pg` parser is the regression lock.
