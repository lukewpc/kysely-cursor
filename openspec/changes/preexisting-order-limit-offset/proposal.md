# Proposal

## Why

A page appends its sorts onto any ORDER BY already on the query and leaves a previous OFFSET in place, so the seek and the row order disagree and the first page skips rows. On SQL Server the page limit is TOP or FETCH, so a leftover LIMIT or OFFSET is still compiled and the engine rejects the statement. The reproductions lock a successful replacement, and the SQL Server ones apply the page limit directly, so clearing only inside the page request leaves them red.

## What Changes

- Before sorts are applied, drop any ORDER BY, LIMIT, and OFFSET already on the query. The page uses only the requested sorts and page size.
- At the start of a page-limit application on the base dialect and on SQL Server, drop a previous LIMIT and OFFSET. SQL Server stays on TOP for a keyset page and FETCH for an offset page. Do not switch that path to LIMIT.
- Do not fail the page when an order, limit, or offset is already present.
- Teach the pagination unit-test query double to accept the three clears and return itself.
- Document that sorts replace an existing ORDER BY and that the paginator replaces limit and offset.
- Callers who already set an extra order, limit, or offset lose those clauses. Behavior change, not a breaking change: the public README does not say a preexisting order is kept and combined with the page sorts, and no test treats that append as the contract.

## Capabilities

### New Capabilities

- `query-clause-replacement`: A page replaces a preexisting order, limit, and offset. A direct page limit on the base dialect and on SQL Server drops a previous limit and offset.

### Modified Capabilities

None.

## Impact

- `paginate` in `src/paginator.ts` clears order, limit, and offset before sorts. `BasePaginationDialect.applyLimit` in `src/dialect/base.ts` and `MssqlPaginationDialect.applyLimit` in `src/dialect/mssql.ts` clear limit and offset before the page limit.
- `makeBuilder` in `test/pagination.test.ts` has no clear methods. Until those three return the same builder, a page request throws.
- Locked checks: `test/reproductions/sql-clauses.test.ts` (walk `[4, 3, 2, 1]`, first page `[1, 2]`) and `test/reproductions/mssql-clauses.test.ts` (TOP without LIMIT or OFFSET). A base-dialect direct limit check is still missing, because the SQL Server file never uses the base dialect.
- `README.md` under `paginate` currently says the paginator only adds order, limit, and the seek. That sentence becomes: sorts replace an existing ORDER BY, and the paginator replaces limit and offset.
- Callers lose an extra `orderBy`, `limit`, or `offset`. Not marked breaking. `README.md` assigns order and limit to the paginator and filters to the caller. The quick start query has no order. The reproductions expect the sorts' order, not the appended one. Nothing in this repo confirms callers rely on the appended order.
