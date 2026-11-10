# Existing ORDER BY, OFFSET, and LIMIT are not the page

**Kind:** Bug
**Status:** Open
**Reproduction:**

- `test/reproductions/sql-clauses.test.ts` (`walks rows in sort order when the query already has orderBy`)
- `test/reproductions/sql-clauses.test.ts` (`starts at the first row when the query already has offset`)
- `test/reproductions/mssql-clauses.test.ts` (`keyset SQL Server queries do not keep a previous LIMIT`)
- `test/reproductions/mssql-clauses.test.ts` (`keyset SQL Server queries do not keep a previous OFFSET`)

## Summary

`paginate` appends its `ORDER BY` and, on SQL Server, its `TOP`. It does not remove `ORDER BY`, `LIMIT`, or `OFFSET` already on the builder. Kysely exposes `clearOrderBy()`, `clearLimit()`, and `clearOffset()`. None of them are called.

The seek predicate only mentions the `sorts` passed to `paginate`. Any earlier `ORDER BY` changes which row is "next" without being part of the cursor. Any earlier `OFFSET` skips rows after the seek.

## What goes wrong

`orderBy` accumulates. A base query people already wrote as `.orderBy('pinned', 'desc')` compiles to:

```sql
ORDER BY pinned DESC, created_at DESC, id DESC
```

The `WHERE` only seeks on `(created_at, id)`.

Rows:

| id  | created_at | pinned |
| --- | ---------- | ------ |
| 1   | 2023-01-01 | 1      |
| 2   | 2023-01-02 | 1      |
| 3   | 2023-01-03 | 0      |
| 4   | 2023-01-04 | 0      |

Sorts are `created_at DESC, id DESC`, page size 2. The sort order is `4, 3, 2, 1`. The actual walk is page `[2, 1]`, then an empty page. Rows 4 and 3 are skipped. The shared dialect tests start from `selectFrom().select()` with no clauses, so they miss this.

`limit()` replaces a previous limit, so Postgres, MySQL, and SQLite ignore a leftover `.limit()`. `MssqlPaginationDialect.applyLimit` uses `top()` / `fetch()` and leaves `limit` in place. Compiling a keyset page on a builder that already has `.limit(10)` emits both:

```sql
select top(6) "id" from "users" order by "users"."id" asc limit @1
```

SQL Server rejects `LIMIT`. A leftover `.offset(5)` on a keyset page is emitted as `OFFSET` without `FETCH`, which SQL Server also rejects. On the other dialects that offset is applied and the first page starts on the wrong row.

## Why

`paginate` in `src/paginator.ts` applies the sort and the limit and never clears prior clauses:

```ts
const sortsApplied = decodedCursor?.type === 'prev' ? invertSorts(sorts) : sorts

let q = dialect.applySort(query, sortsApplied)
q = dialect.applyLimit(q, limit + 1, decodedCursor?.type)
// applyOffset / applyCursor follow
```

`BasePaginationDialect.applySort` loops `builder.orderBy(...)`. `MssqlPaginationDialect.applyLimit` returns `builder.top(limit)` or `builder.fetch(limit)`.

## Direction

`sorts` is the only ordering, and the paginator owns limit and offset. Clear `orderBy`, `limit`, and `offset` before applying the page, and document that. Throwing `INVALID_SORT` when those clauses are already present is the alternative that makes the mistake loud. The reproduction tests lock the clear-and-page behavior: the walk matches `sorts`, and SQL Server SQL has `TOP` without `LIMIT` or a stray `OFFSET`.
