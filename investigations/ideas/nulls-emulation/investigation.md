# Investigation: nulls-emulation

- Category: ideas
- Source: docs/ideas/nulls-emulation.md
- README call: idea

- Verified: yes
- Agrees with README: yes

## Claim

MySQL and SQL Server still set supportsNullSortDirective to false, and applySort throws INVALID_SORT when a sort sets nulls instead of emitting a leading IS NULL or IIF key. The predicate already handles nulls first and last, and invertSorts flips explicit nulls. Postgres and SQLite still use native NULLS FIRST/LAST. Shared tests expect the throw and skip the explicit-nulls backward walk when the flag is false.

## Code path

src/dialect/base.ts

## Evidence

- `src/dialect/mysql.ts:7-9` — MysqlPaginationDialect sets supportsNullSortDirective to false and defaultNullsSortAsc to first, so ASC nulls are naturally first and there is no native NULLS LAST clause.
- `src/dialect/mssql.ts:8-23` — MssqlPaginationDialect also sets supportsNullSortDirective false and defaultNullsSortAsc first. The class only overrides applyLimit, so explicit nulls still go through base applySort.
- `src/dialect/base.ts:37-49` — If a sort sets nulls and the dialect flag is false, applySort throws INVALID_SORT with message about not supporting nulls first/last. Supported dialects call nullsFirst or nullsLast.
- `src/cursor.ts:186-223` — Effective nulls are explicit sort.nulls or the dialect ASC default, with DESC inverted. Null and non-null cursor values take different predicate branches for nulls first versus last.
- `src/paginator.ts:114-122` — invertSorts reverses direction and, when nulls is set, replaces it via invertNulls so explicit NULLS LAST becomes FIRST on the inverted order.

## Tests named

- `test/dialect/shared.ts` — handles explicit NULLS directive according to dialect support
- `test/dialect/shared.ts` — walks backward across a NULL boundary with an explicit nulls directive

## Disagreement

Not recorded.

## Unknowns

Not recorded.
