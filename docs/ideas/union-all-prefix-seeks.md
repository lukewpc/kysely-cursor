# UNION ALL prefix seeks

**Kind:** Idea
**Related:** [seek performance](../design/seek-performance-by-dialect.md)

## Proposal

Emit the keyset as a short `UNION ALL` of range seeks instead of one `OR` tree, for dialects where the disjunction does not seek. SQL Server is the measured case: cursor time grows from 2.07 ms at depth 0 to 5.86 ms at depth 500 in `bench/baseline/summary.md`. MySQL is the other candidate. It already rejects plain `OR` and row compare because those plans were worse. A union of ranges is a different shape and should be benched on its own before it becomes the MySQL default.

For `ORDER BY created_at DESC, id DESC` and cursor `(t, i)`, limit `n`:

```sql
SELECT * FROM (
  SELECT ... FROM posts WHERE created_at < @t ORDER BY created_at DESC, id DESC LIMIT @n
  UNION ALL
  SELECT ... FROM posts WHERE created_at = @t AND id < @i ORDER BY created_at DESC, id DESC LIMIT @n
) page
ORDER BY created_at DESC, id DESC
LIMIT @n
```

Each arm can use `(created_at, id)`. The outer limit keeps the page at `n` (the library still asks for `n + 1` to detect `hasNextPage`).

## Constraints

- The wrapper has to be a subquery. Kysely's `where` on the user's builder will not by itself produce this shape. The dialect would compile the user's select as the inner query twice, or wrap it once and filter in the outer query. Wrapping once and filtering outside can defeat the per-arm limit. Two inners with `LIMIT n + 1` are the usual form.
- Nulls do not belong in this shape. Keep the null-safe `OR` when `classifyKeyset` says `null_safe`.
- Mixed directions need one arm per prefix, same as plain `OR`, and the comparison operator follows each column's direction.
- Previous page inverts directions before this choice, so the union uses the inverted operators.
- `ORDER BY` inside each arm must be exactly the paginator sorts. Clear any user `ORDER BY` first. See [existing clauses](../bugs/preexisting-order-limit-offset.md).

## Rollout

Hide it behind `keysetStrategy: 'union'` until a bench on SQL Server shows flat time at depth 500 and 2000. If it wins, make it the SQL Server default and leave `'portable'` on plain `OR`. Add a compiled-SQL snapshot so the wrap does not drift. See [compiled SQL snapshots](./compiled-sql-snapshots.md).
