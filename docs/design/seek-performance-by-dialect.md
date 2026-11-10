# Seek cost is not flat on every dialect

**Kind:** Design issue
**Status:** Open. Numbers are from `bench/baseline/summary.md` (50,000 rows, page size 25, `notNull: true`).

## Summary

Keyset pagination is ahead of `OFFSET` once the skip is deep. It is not ahead on the first page, and SQL Server's plain `OR` still gets slower as the cursor moves right.

## What the baseline shows

Deep page at depth 500, cursor versus offset:

| Dialect    |   Cursor |   Offset | Speedup |
| ---------- | -------: | -------: | ------: |
| Postgres   | 0.493 ms |  1.99 ms |    4.0× |
| MySQL      | 0.635 ms |  68.8 ms |    108× |
| SQL Server |  5.86 ms |  25.5 ms |    4.4× |
| SQLite     | 0.203 ms | 0.458 ms |    2.3× |

SQL Server cursor time grows with depth: 2.07 ms at depth 0, 2.50 ms at depth 100, 5.86 ms at depth 500. Postgres at the same depths is 1.46 ms, 0.772 ms, 0.493 ms. The SQL Server plan for

```sql
created_at < @t OR (created_at = @t AND id < @id)
```

is not a pure range seek on `(created_at, id)`.

At depth 0 every dialect's cursor is slower than offset (about 0.7–0.9×). A 25-page walk is slower than offset on Postgres (13.6 ms vs 12.1 ms, 0.89×) and SQLite (4.85 ms vs 3.53 ms, 0.73×). Short forward walks pay for a heavier predicate and a token round-trip. The win is deep pages and stability under inserts, which the bench README already separates from latency.

MySQL stays on the null-safe `OR` even with `notNull: true`, because plain `OR` and row compare planned worse there. That is why MySQL's deep-page number can look excellent against a large `OFFSET` while the emitted SQL is still the heavy tree.

## Direction

For SQL Server, and as a revisit for MySQL, replace the disjunction with a `UNION ALL` of prefix seeks so each arm is a range. Sketch in [UNION ALL prefix seeks](../ideas/union-all-prefix-seeks.md). Keep publishing depth-0 and short-walk numbers next to the deep-page headline so the README's "deep pages stay fast" claim stays scoped.
