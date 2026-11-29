# Proposal

## Why

Shared dialect walks build expected ids with `compareRows`, which sorts in JavaScript using `<` and each dialect's null rules. `paginate` orders with the engine `ORDER BY`. A shared wrong rule still passes. Keep that engine order as the contract and add one nullable expected-id list from an `ORDER BY` the test writes.

## What Changes

- Leave `src/` unchanged. The library order contract stays the engine `ORDER BY`. Do not make JavaScript collation the library contract. Do not clear a preexisting limit or offset.
- In `test/dialect/shared.ts`, the one nullable walk `respects ${dialectName} NULLS behavior and paginates with NULLs` (rating ascending, id ascending) takes its expected id list from an engine `ORDER BY` that test writes on `baseBuilder()`, not from `compareRows` and not from `applySort`. `compareRows` may stay as a comment on the JavaScript rules.
- File split: change `compiled-sql-snapshots` owns the only `compile()` snapshot file, `test/compiled-sql.test.ts` (row compare, plain OR, null-safe, previous-page inversion, SQL Server TOP versus OFFSET/FETCH). This change does not add a second snapshot file and does not edit `test/compiled-sql.test.ts`. `test/dialect` has no `compile()` snapshot today.

## Capabilities

### New Capabilities

None. No spec-level behavior change. `.openspec.yaml` keeps `skip_specs: true`.

### Modified Capabilities

None.

## Impact

- Later edit is `test/dialect/shared.ts` only, for that one expected-id list. The shared suite is entered from `test/dialect/sqlite.test.ts`, `postgres.test.ts`, `mysql.test.ts`, and `mssql.test.ts`. Verification for this change is `test/dialect/sqlite.test.ts`, which already uses in-memory `better-sqlite3` and does not start Docker. Do not require Docker for the Postgres, MySQL, or SQL Server suites.
- Not this change: `src/`, limit or offset clearing, and `test/compiled-sql.test.ts`. Those SQL snapshots stay in `compiled-sql-snapshots`.
- No new runtime dependency. No behavior spec. Do not add `specs/` and do not remove `skip_specs`.
