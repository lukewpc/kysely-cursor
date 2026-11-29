# Tasks

## 1. Page request replaces order, limit, and offset

- [ ] 1.1 Add `clearOrderBy`, `clearLimit`, and `clearOffset` to `makeBuilder` in `test/pagination.test.ts`. Each returns `this`. Verify with `./node_modules/.bin/vitest run test/pagination.test.ts`.
- [ ] 1.2 In `paginate` (`src/paginator.ts`), call those three clears before `applySort`. Do not throw `INVALID_SORT` when an order, limit, or offset is already set. Verify with `./node_modules/.bin/vitest run test/reproductions/sql-clauses.test.ts -t "already has orderBy|already has offset"` (walk `[4, 3, 2, 1]`, first page `[1, 2]`) and `./node_modules/.bin/vitest run test/pagination.test.ts`.

## 2. Direct page limit drops a previous limit and offset

- [ ] 2.1 At the start of `BasePaginationDialect.applyLimit` (`src/dialect/base.ts`) and `MssqlPaginationDialect.applyLimit` (`src/dialect/mssql.ts`), call `clearLimit` and `clearOffset` before `limit`, `top`, or `fetch`. Do not clear order. Do not change SQL Server to `limit()`. Verify with `./node_modules/.bin/vitest run test/reproductions/mssql-clauses.test.ts` (TOP, no `limit`, no `offset`).
- [ ] 2.2 Add a compile test in `test/reproductions/sql-clauses.test.ts` titled `direct page limit on the base dialect drops a previous limit and offset`. Use `SqlitePaginationDialect.applyLimit` on a query that already has a limit and an offset. The SQL uses the new limit and has no offset. Verify with `./node_modules/.bin/vitest run test/reproductions/sql-clauses.test.ts -t "direct page limit on the base dialect"`.
- [ ] 2.3 In `README.md`, replace the `paginate` sentence that says the paginator only adds order, limit, and the seek. State that sorts replace an existing ORDER BY and the paginator replaces limit and offset. Verify by reading that sentence in `README.md`.
