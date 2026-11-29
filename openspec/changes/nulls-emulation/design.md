# Design

## Context

MySQL and SQL Server set `supportsNullSortDirective` false and `defaultNullsSortAsc` to `first`. `applySort` throws `PaginationError` `INVALID_SORT` (`This dialect does not support nulls first/last`) when `nulls` is set, inside the `orderBy` callback, before `applyCursor`. Postgres and SQLite set the flag true and call `nullsFirst` or `nullsLast`. `buildCursorPredicateRecursive` already chooses first versus last from explicit `nulls` or from `defaultNullsSortAsc` (DESC inverted). `invertSorts` flips direction and explicit `nulls` only, then `applySort` sees that set on a previous page. `test/dialect/shared.ts` expects the throw and skips the explicit-nulls backward walk when the flag is false. See proposal.md Why.

## Goals / Non-Goals

**Goals:**

- Emit a leading non-cursor key only when the dialect flag is false and `nulls` is `first` or `last`.
- ASC when that value is last, DESC when it is first, using the value after `invertSorts`.
- Leave cursor `k` and `sortSignature` without the boolean.
- Keep native NULLS FIRST/LAST on Postgres and SQLite.
- Run the existing explicit-nulls shared tests on MySQL and SQL Server.

**Non-Goals:**

- No `emulateNullSort` flag and no other new option.
- Do not replace Postgres or SQLite NULLS FIRST/LAST with the expression.
- Do not clear the throw by ignoring explicit `nulls` and using the engine default.
- No index bench and no opt-in fallback in this change.

## Decisions

### Leading expression

MySQL emits `(col IS NULL)` on the same sort reference, qualified when the sort is. The expression is 1 for null and 0 otherwise, so ASC puts nulls last and DESC puts nulls first. SQL Server emits `IIF(col IS NULL, 1, 0)` with that same direction map.

`applySort` adds that `orderBy` before the column when `supportsNullSortDirective` is false and `nulls` is `first` or `last`. MySQL and SQL Server each supply the expression through a narrow override. That override is not a public option. The column `orderBy` is then plain asc or desc, with no `nullsFirst` or `nullsLast`. Dialects with the flag true stay on `nullsFirst` / `nullsLast` and never emit the expression. An unrecognized `nulls` value still throws `INVALID_SORT` on every dialect.

Rejected: `CASE WHEN col IS NULL THEN 1 ELSE 0 END`. The proof sketched it for an inverted SQL Server key. The accepted recommendation is `IIF`. Same 1/0 map, one expression.

Rejected: set `supportsNullSortDirective` true and call `nullsFirst` / `nullsLast`. Those engines do not accept the clause.

### Order relative to invertSorts

`paginate` already sets the applied sorts to `invertSorts(sorts)` for a previous page before `applySort`. That flip turns explicit asc/last into desc/first and leaves omitted `nulls` unset. `applySort` uses `sort.nulls` as passed. It does not flip again and does not read the caller's original placement. Boolean direction follows that value alone: ASC for last, DESC for first, independent of the column direction. Omitted `nulls` add no leading key and no NULLS clause. The engine default remains, and the predicate keeps using `defaultNullsSortAsc`.

### Cursor and signature

The leading key is not a cursor column. `k` stays one entry per sort output. `sortSignature` input stays column-or-output, direction, and explicit `nulls` or the omitted marker. Do not hash the boolean expression. Omitted-nulls tokens keep the same signature.

### Rejected opt-in flag

An off-by-default `emulateNullSort` flag would keep the throw until a caller finds it. Rejected. The existing `nulls` field is the switch. Opt-in is only a future fallback if a bench regresses, and it is out of scope here. Do not add the flag in reserve.

### Replaced throw contract

`investigations/design/nulls-first-last-mysql-mssql` is accept/high and says explicit nulls on MySQL and SQL Server continue to throw `INVALID_SORT`, while omitted nulls stay on the engine default. This change keeps the omitted-nulls half and replaces the throw. Callers who set `nulls` on those dialects and catch `INVALID_SORT` now get ordered rows. That loss is **BREAKING**. Update the README `INVALID_SORT` row (`Empty sorts, or nulls on a dialect that does not support it`) and `docs/design/nulls-first-last-mysql-mssql.md` in the same change. Do not drop explicit `nulls` and use the dialect default instead of the key.

## Risks / Trade-offs

- [A leading `IS NULL` or `IIF` often blocks a range on `(name, id)`] → Accepted here. No bench gate. A later regression may restore the throw behind an opt-in. This change does not add that flag.
- [**BREAKING** for `INVALID_SORT` catch sites] → README states the new contract. No data rewrite. Omitted-nulls tokens stay valid because the signature input does not change. These dialects never issued explicit-nulls tokens.
- [Boolean direction wrong on a previous page] → Use post-`invertSorts` `nulls` only. The existing explicit-nulls backward walk is the check.

## Migration Plan

Ship the order-clause change with the README row and the design-note edit. Rollback restores the `INVALID_SORT` throw and the shared-test skip. No stored data moves.
