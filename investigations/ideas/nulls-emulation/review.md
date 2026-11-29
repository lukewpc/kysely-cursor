# Review: nulls-emulation

- Verdict: confirmed
- Recommendation stands: yes

## What holds

MySQL and SQL Server set supportsNullSortDirective false and defaultNullsSortAsc first. applySort throws INVALID_SORT when nulls is set and otherwise calls nullsFirst or nullsLast. The predicate handles both placements; invertSorts flips explicit nulls. Shared tests expect the throw and skip the explicit-nulls backward walk when the flag is false. Postgres and SQLite keep native NULLS FIRST/LAST. That matches the idea note.

## What fails

Not recorded.

## Evidence gaps

Command tail shows the SQLite prev flip, the IIF/IS NULL sketches, and two passing explicit SQLite tests. It does not print the INVALID_SORT lines. MySQL and SQL Server suites and an index bench were not run. Source already shows the throw and the it.skip.

## Revised recommendation

Not recorded.
