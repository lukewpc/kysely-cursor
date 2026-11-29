# Tasks

## 1. Order-clause emulation

- [ ] 1.1 In `src/dialect/base.ts` `applySort`, when `supportsNullSortDirective` is false and `nulls` is `first` or `last`, order by a leading key and then the column. ASC if that `nulls` value is last, DESC if first. Use the value already on the sort after `invertSorts`; do not flip again. Unrecognized `nulls` still throws `INVALID_SORT`. `src/dialect/mysql.ts` supplies `(col IS NULL)`. `src/dialect/mssql.ts` supplies `IIF(col IS NULL, 1, 0)`. No new option and no `emulateNullSort` flag. Verify with a compile-only SQL assertion that does not open a server, in the style of `test/reproductions/mssql-clauses.test.ts`: MySQL nulls last contains `(col IS NULL)` ascending before the column and no `NULLS LAST`; SQL Server nulls first contains `IIF` descending; omitted nulls contain neither expression nor `NULLS FIRST` or `NULLS LAST`.

- [ ] 1.2 Leave Postgres and SQLite on `nullsFirst` / `nullsLast` in `src/dialect/postgres.ts` and `src/dialect/sqlite.ts`. Verify with the same server-free compile-only assertion: explicit nulls SQL contains `NULLS FIRST` or `NULLS LAST` and does not contain the MySQL `(col IS NULL)` key or SQL Server `IIF`.

- [ ] 1.3 Update the README `INVALID_SORT` row and `docs/design/nulls-first-last-mysql-mssql.md` so they no longer say explicit nulls on MySQL and SQL Server throw. State that this change replaces that throw and that omitted nulls stay on the engine default. Verify the README row no longer lists that throw, and the design note describes the leading key.

## 2. Cursor contract and explicit-nulls tests

- [ ] 2.1 Do not add the boolean to cursor `k` or `sortSignature` in `src/cursor.ts`. Verify with a server-free assertion that a token's sort values are only the requested columns and that an omitted-nulls signature is unchanged.

- [ ] 2.2 In `test/dialect/shared.ts`, enable the existing explicit-nulls tests on MySQL and SQL Server. `handles explicit NULLS directive according to dialect support` must order nulls instead of expecting `/does not support nulls first\/last/`. `walks backward across a NULL boundary with an explicit nulls directive` must run instead of `it.skip`. The explicit-nulls variants inside `round-trips: forward then backward pagination replays identical pages` must run too. MySQL (`test/dialect/mysql.test.ts`, container `mysql:8.4`) and SQL Server (`test/dialect/mssql.test.ts`, container `mcr.microsoft.com/mssql/server:2022-latest`) need Docker. Verify with vitest on those two files filtered to `explicit` and `round-trips`. SQLite needs no Docker. Postgres uses container `postgres:17`. Both must still pass those same named tests.
