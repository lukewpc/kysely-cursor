# Proposals: preexisting-order-limit-offset

## Options

### Option 1: Clear before the page

- Change: In paginate, call clearOrderBy, clearLimit, and clearOffset before applySort. At the start of BasePaginationDialect.applyLimit and MssqlPaginationDialect.applyLimit, call clearLimit and clearOffset before limit, top, or fetch. Teach the pagination.test.ts builder double those three methods. State in the README that sorts replace ORDER BY and the paginator owns limit and offset.
- Files: src/paginator.ts, src/dialect/base.ts, src/dialect/mssql.ts, test/pagination.test.ts, README.md
- Risk: The unit-test builder has no clear methods, so paginate throws until that double returns this. Callers lose an extra orderBy, limit, or offset. clearLimit does not remove an existing top or fetch node.
- Rejected because: Not recorded.

### Option 2: Clear only in paginate

- Change: Strip orderBy, limit, and offset only at the start of paginate, update the test builder double, and document the replacement.
- Files: src/paginator.ts, test/pagination.test.ts, README.md
- Risk: Keyset SQL Server SQL still has LIMIT or OFFSET beside TOP, because those tests never enter paginate.
- Rejected because: The SQL Server reproductions call applyLimit directly, so a paginate-only clear leaves them red.

### Option 3: Throw INVALID_SORT

- Change: If the builder already has orderBy, limit, or offset, throw INVALID_SORT instead of clearing and paging.
- Files: src/paginator.ts, README.md
- Risk: Existing filtered queries that also set a clause start failing, and the four reproductions stay red.
- Rejected because: The reproductions lock a successful clear-and-page walk and TOP without LIMIT or OFFSET, not an error.


## Recommendation

Clear orderBy, limit, and offset in paginate before applySort, and clear limit and offset in base and SQL Server applyLimit so a direct applyLimit drops a previous LIMIT or OFFSET; document that replacement.

## Why

paginate never clears an existing order, limit, or offset. ORDER BY is appended, so a pinned order sits outside the seek and the walk is [2, 1] not [4, 3, 2, 1]. limit() replaces limit but not offset, so a leftover offset skips rows. SQL Server top/fetch leaves a previous limit or offset, and the compiler emits both, which SQL Server rejects. The reproductions lock a clear. The SQL Server tests call applyLimit directly, so that method must clear too.

## Out of scope

Does not throw INVALID_SORT when orderBy, limit, or offset is already set, and does not stop after a clear only inside paginate. Does not switch SQL Server applyLimit to limit(), which the compiler still emits and the engine rejects.
