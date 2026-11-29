# Proposal

## Why

MySQL and SQL Server have no NULLS FIRST or NULLS LAST clause, so an explicit null placement throws before a page is ordered. The seek already places nulls, including after a previous page flips that placement, and the order clause does not.

## What Changes

- When a dialect cannot emit a NULLS directive and a sort sets null placement, emit a leading non-cursor key, then the column: MySQL `(col IS NULL)`, SQL Server `IIF(col IS NULL, 1, 0)`. ASC if nulls last, DESC if nulls first.
- Use the null placement already on the sort after a previous page flips direction. Do not flip it again.
- Do not add that key to the page token or the sort signature.
- Enable the existing explicit-nulls tests on MySQL and SQL Server.
- Postgres and SQLite keep native NULLS FIRST and NULLS LAST.
- **BREAKING**: MySQL and SQL Server no longer throw `INVALID_SORT` when null placement is set. Callers that catch that error now receive ordered rows.

## Capabilities

### New Capabilities

- `explicit-null-ordering`: Requested null placement is honored on a dialect with no NULLS directive, the page token does not gain a boolean key, a dialect that already emits NULLS FIRST/LAST keeps that SQL, and omitted placement stays on the engine default.

### Modified Capabilities

None. `openspec/specs/` has no capabilities.

## Impact

- Code: `src/dialect/base.ts`, `src/dialect/mysql.ts`, `src/dialect/mssql.ts`. Tests: `test/dialect/shared.ts`, plus a compile-only SQL assertion that does not start a server. Docs: the README `INVALID_SORT` row and `docs/design/nulls-first-last-mysql-mssql.md`.
- No new public option. No `emulateNullSort` flag. Opt-in is out of scope; it is only a future fallback if a bench regresses.
- The leading key is not part of cursor values or the sort signature. Postgres and SQLite SQL is unchanged. Omitted null placement is not replaced by the engine default as a way to clear the throw.
- Conflict, not hidden: `investigations/design/nulls-first-last-mysql-mssql` is also accept/high and says explicit nulls on MySQL and SQL Server continue to throw `INVALID_SORT`. This change replaces that contract. The loss of the throw is **BREAKING** for callers who set nulls on those dialects and catch `INVALID_SORT`.
