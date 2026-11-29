# Review: nulls-first-last-mysql-mssql

- Verdict: confirmed
- Recommendation stands: yes

## What holds

MySQL and SQL Server set supportsNullSortDirective false and defaultNullsSortAsc 'first' and do not override applySort. applySort throws INVALID_SORT for any explicit nulls in the sync orderBy callback, before applyCursor. The predicate branches first vs last and uses defaultNullsSortAsc (DESC inverted). invertSorts flips only explicit nulls. No CASE/IIF in src. shared.ts expects the throw and skips the explicit backward walk.

## What fails

Not recorded.

## Evidence gaps

The recorded proof tail is a selected excerpt, not the script's ending stdout (PRED_* lines precede PROVED). This review did not re-run it. Shared MySQL and SQL Server dialect tests were not executed.

## Revised recommendation

Not recorded.
