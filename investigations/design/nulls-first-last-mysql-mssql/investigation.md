# Investigation: nulls-first-last-mysql-mssql

- Category: design
- Source: docs/design/nulls-first-last-mysql-mssql.md
- README call: design

- Verified: yes
- Agrees with README: yes

## Claim

MySQL and SQL Server set supportsNullSortDirective to false (ASC default nulls first). applySort throws INVALID_SORT ('This dialect does not support nulls first/last') for any explicit nulls, before applyCursor. The predicate already handles first and last, and invertSorts flips explicit nulls. No CASE/IIF emulation exists.

## Code path

src/dialect/base.ts

## Evidence

- `src/dialect/mysql.ts:7-9` — MysqlPaginationDialect sets supportsNullSortDirective to false and defaultNullsSortAsc to 'first', and does not override applySort.
- `src/dialect/mssql.ts:9-11` — MssqlPaginationDialect uses the same two flags and only overrides applyLimit, so explicit nulls still hit the base sort throw.
- `src/dialect/base.ts:37-49` — If s.nulls is set and the dialect flag is false, applySort throws INVALID_SORT ('This dialect does not support nulls first/last') inside the orderBy callback. Supported dialects call nullsFirst or nullsLast. No CASE or IIF.
- `src/cursor.ts:186-224` — buildCursorPredicateRecursive takes sort.nulls or defaultNullsSortAsc (DESC inverted) and branches IS NULL handling for nulls first versus nulls last.
- `src/paginator.ts:114-122` — invertSorts flips explicit nulls and leaves omitted nulls unset. paginate calls it at line 31, then applySort at 33, and applyCursor only at 44.

## Tests named

- `test/dialect/shared.ts` — handles explicit NULLS directive according to dialect support
- `test/dialect/shared.ts` — walks backward across a NULL boundary with dialect-default null placement
- `test/dialect/shared.ts` — walks backward across a NULL boundary with an explicit nulls directive

## Disagreement

Not recorded.

## Unknowns

Not recorded.
