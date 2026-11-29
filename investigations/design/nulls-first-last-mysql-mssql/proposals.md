# Proposals: nulls-first-last-mysql-mssql

## Options

### Option 1: Keep the throw

- Change: Leave applySort throwing INVALID_SORT when nulls is set and supportsNullSortDirective is false. Omitted nulls stay on defaultNullsSortAsc (MySQL and SQL Server ASC: first). Do not change the predicate or invertSorts.
- Files: src/dialect/base.ts, src/dialect/mysql.ts, src/dialect/mssql.ts, src/cursor.ts, src/paginator.ts
- Risk: Cross-dialect apps still cannot request a non-default null placement on MySQL or SQL Server; they must omit nulls or fork the query.
- Rejected because: Not recorded.

### Option 2: Emulate with CASE or IIF

- Change: When the flag is false and nulls is set, emit a leading IS NULL or IIF/CASE key from applySort, using the direction invertSorts already flips, and keep the predicate. Do not add that key to k or the sort signature.
- Files: src/dialect/base.ts, src/dialect/mysql.ts, src/dialect/mssql.ts, test/dialect/shared.ts
- Risk: A leading IS NULL expression can block a range on the sort column. A boolean direction that ignores invertSorts returns the wrong page on a backward null boundary.
- Rejected because: The documented and tested contract is the throw. Emulation is a separate idea, and that idea says to keep the throw if the plan regresses.

### Option 3: Turn the dialect flag on

- Change: Set supportsNullSortDirective true on MySQL and SQL Server so applySort calls nullsFirst or nullsLast instead of throwing.
- Files: src/dialect/mysql.ts, src/dialect/mssql.ts
- Risk: Those engines reject NULLS FIRST and NULLS LAST, so explicit nulls fail at execute time instead of as INVALID_SORT.
- Rejected because: The note says there is no native directive. Flipping the flag emits SQL the engines do not accept.


## Recommendation

Keep the documented contract: explicit nulls on MySQL and SQL Server continue to throw INVALID_SORT in applySort, and omitted nulls stay on each engine's default.

## Why

The README and DialectMeta specify the throw, and test/dialect/shared.ts expects it while skipping the explicit-nulls backward walk. The predicate already follows defaultNullsSortAsc (ASC first, DESC inverted). invertSorts flips only explicit nulls, which applySort rejects before applyCursor. The note says the throw is specified; CASE/IIF is docs/ideas/nulls-emulation.md, not a bug patch.

## Out of scope

Do not treat the throw as a bug and replace it with CASE/IIF or native NULLS FIRST/LAST, do not ignore explicit nulls so the engine default wins, and do not rewrite the predicate or add an emulation key to the cursor signature.
