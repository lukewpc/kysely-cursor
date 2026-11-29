# Design

## Context

See proposal.md Why. Code read for this plan:

- `paginate` (`src/paginator.ts` 33-45) sets `sortsApplied`, then calls `dialect.applySort` and `dialect.applyLimit`. An offset cursor later calls `dialect.applyOffset` (36-38). Nothing calls `clearOrderBy`, `clearLimit`, or `clearOffset`.
- `BasePaginationDialect.applySort` (`src/dialect/base.ts` 27-56) loops `builder.orderBy` and returns the builder. It appends. It does not clear an existing order.
- `BasePaginationDialect.applyLimit` (`src/dialect/base.ts` 13-18) returns `builder.limit(limit)`. That replaces a limit. It does not clear an offset.
- `MssqlPaginationDialect.applyLimit` (`src/dialect/mssql.ts` 17-23) returns `builder.fetch(limit)` when `cursorType === 'offset'`, otherwise `builder.top(limit)`. It does not clear a previous limit or offset.
- `makeBuilder` (`test/pagination.test.ts` 25-46) implements `limit`, `top`, `orderBy`, `where`, and `execute`. It does not implement `clearOrderBy`, `clearLimit`, or `clearOffset`.
- `test/reproductions/mssql-clauses.test.ts` (31 and 39) calls `applySort` then `applyLimit` and compiles. Those tests never enter `paginate`.

## Goals / Non-Goals

**Goals:**

- A page request replaces a preexisting order, limit, and offset before sorts are applied.
- A direct page limit on the base dialect and on SQL Server drops a previous limit and offset.
- The pagination unit-test double returns itself from the three clears.
- The README states that replacement.

**Non-Goals:**

- Do not throw `INVALID_SORT` when an order, limit, or offset is already set.
- Do not stop after a clear that exists only inside `paginate`.
- Do not change SQL Server `applyLimit` to `limit()`.
- Do not clear order inside `applyLimit`. Sorts are applied first.
- Do not clear an existing TOP or FETCH node. That is outside the accepted recommendation.

## Decisions

### Clear, do not throw

Throwing `INVALID_SORT` for a preexisting order, limit, or offset would reject the queries the reproductions page successfully. `test/reproductions/sql-clauses.test.ts` expects the walk `[4, 3, 2, 1]` and a first page `[1, 2]`. `test/reproductions/mssql-clauses.test.ts` expects TOP without LIMIT or OFFSET. An error leaves those red. Clear is the locked behavior.

### Clear in `paginate` and in both `applyLimit` methods

`paginate` clears order, limit, and offset on the query before `applySort`. `applySort` appends `orderBy`, so a clear after `applySort` would delete the page sorts.

A clear only inside `paginate` does not turn the SQL Server reproductions green. They call `MssqlPaginationDialect.applyLimit` directly.

`BasePaginationDialect.applyLimit` and `MssqlPaginationDialect.applyLimit` clear limit and offset at the start, before `limit`, `top`, or `fetch`. They do not clear order. `paginate` has already called `applySort`, and `applyOffset` runs after `applyLimit` (`src/paginator.ts` 36-38), so the page's own offset is applied after the clear.

`builder.limit` replaces a limit and leaves an offset. The base clear is what drops that offset. `top` and `fetch` leave a previous limit and offset in the tree. The SQL Server clear drops them before TOP or FETCH is set.

### Do not call `limit()` on SQL Server

`MssqlPaginationDialect.applyLimit` uses `top` or `fetch`. Switching it to `limit()` makes the compiler emit LIMIT, which SQL Server rejects. This change removes a previous LIMIT or OFFSET. It does not change the clause the page limit itself uses.

## Risks / Trade-offs

- [Callers lose an extra orderBy, limit, or offset] → State that in the README. Not marked breaking. `README.md` line 230 says the paginator adds order, limit, and the seek, and that filters stay on the query. It does not say a preexisting ORDER BY is kept and combined with the page sorts. The quick start query has no order. The reproductions expect the sorts' order. No in-repo caller asserts the appended order.
- [`makeBuilder` throws once `paginate` clears] → Add `clearOrderBy`, `clearLimit`, and `clearOffset` that return `this` in the same change as the `paginate` clear. `test/pagination.test-d.ts` has the same stub, but `vitest.config.ts` includes only `test/**/*.test.ts`, and that file is typecheck-only. This plan does not teach it.
- [`clearLimit` does not remove an existing TOP or FETCH] → Leave that out. SQL Server still sets `top` or `fetch` for the page limit. Removing a caller TOP or FETCH that those calls do not replace is out of scope.
- [Base direct limit has no locked compile test] → Add one on `SqlitePaginationDialect`, which does not override `applyLimit` (`src/dialect/sqlite.ts` 6-13) and therefore uses `BasePaginationDialect.applyLimit`.
