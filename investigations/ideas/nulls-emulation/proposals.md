# Proposals: nulls-emulation

## Options

### Option 1: Emulate in applySort

- Change: In applySort, if the dialect flag is false and nulls is set, emit a leading key then the column: MySQL (col IS NULL), SQL Server IIF(col IS NULL, 1, 0), ASC when nulls is last and DESC when first. Honor sort.nulls after invertSorts. Do not touch k or sortSignature. Run both explicit-nulls shared tests on MySQL and SQL Server.
- Files: src/dialect/base.ts, src/dialect/mysql.ts, src/dialect/mssql.ts, test/dialect/shared.ts
- Risk: A leading IS NULL or IIF often blocks a range on (name, id). If the MySQL bench regresses, keep the throw and make emulation opt-in instead of the default.
- Rejected because: Not recorded.

### Option 2: Opt-in flag

- Change: Add an off-by-default dialect or paginator flag such as emulateNullSort. Explicit nulls still throw INVALID_SORT until it is set, then applySort emits the same leading boolean. Shared tests stay on the throw unless the flag is on.
- Files: src/types.ts, src/dialect/base.ts, src/dialect/mysql.ts, src/dialect/mssql.ts, test/dialect/shared.ts
- Risk: Callers who set nulls on MySQL or SQL Server still throw unless they find the flag, so the capability the sort field already names stays hidden.
- Rejected because: Opt-in is only the fallback after a bench regression. A new flag is a second API; the existing nulls field is the smallest switch.

### Option 3: Keep the throw

- Change: Leave applySort throwing INVALID_SORT on MySQL and SQL Server when nulls is set. Do not emit IS NULL or IIF. Keep the shared tests that expect the throw and skip the explicit-nulls backward walk.
- Files: src/dialect/base.ts, test/dialect/shared.ts
- Risk: A product that wants nulls last on every dialect can say so on Postgres and SQLite and must omit nulls, or fork the query, on MySQL and SQL Server.
- Rejected because: This idea is the missing ORDER BY emulation. The predicate already places nulls; keeping the throw leaves that capability unimplemented.


## Recommendation

Build the emulation in applySort with no new option: when supportsNullSortDirective is false and nulls is set, emit a leading non-cursor IS NULL or IIF key, and enable the existing explicit-nulls tests on MySQL and SQL Server.

## Why

MySQL and SQL Server leave supportsNullSortDirective false, so applySort throws INVALID_SORT before the predicate. buildCursorPredicateRecursive and invertSorts already honor explicit nulls, including the backward flip. The smallest API is the existing nulls field: emulate only that ORDER BY key, and only on those two dialects. Postgres and SQLite stay on native NULLS FIRST/LAST.

## Out of scope

Do not add the boolean key to cursor k or the sort signature, do not replace Postgres or SQLite NULLS FIRST/LAST with the expression, and do not clear the throw by ignoring explicit nulls and using the dialect default.
