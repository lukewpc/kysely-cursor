# Emulate NULLS FIRST and LAST

**Kind:** Idea
**Related:** [MySQL and SQL Server null placement](../design/nulls-first-last-mysql-mssql.md)

## Proposal

When `meta.supportsNullSortDirective` is false and a sort sets `nulls`, emit a boolean key ahead of the column instead of throwing.

MySQL, nulls last on ASC (nulls are naturally first, so nulls need to sort after values):

```sql
ORDER BY (name IS NULL) ASC, name ASC, id ASC
```

`IS NULL` is `1` for nulls and `0` otherwise, so `ASC` puts nulls last. Flip the boolean direction for nulls first. SQL Server can use `IIF(name IS NULL, 1, 0)` or `CASE WHEN name IS NULL THEN 1 ELSE 0 END`.

The predicate already implements both placements. Point `applySort` at the same effective direction `buildCursorPredicateRecursive` uses, including after `invertSorts` flips explicit `nulls` on a previous page.

## Constraints

- The extra key is not a cursor column. Do not add it to `k` or the sort signature. Signature input stays `col`, direction, and `nulls`, which already includes explicit `nulls`.
- The boolean expression must be deterministic and must not disable the index on `(name, id)` more than `NULLS LAST` does on Postgres. On MySQL the plan should be checked. A leading `IS NULL` expression often blocks a range on `name`. If the bench regresses, keep the throw and document emulation as opt-in.
- SQLite and Postgres keep native `NULLS FIRST` / `LAST`. Emulation is only for `supportsNullSortDirective: false`.

## Test

Take the existing "explicit nulls" shared test and run it on MySQL and SQL Server instead of expecting a throw. The backward walk across a null boundary is the one that fails if the boolean direction is not inverted with the column.
