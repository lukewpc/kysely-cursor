# Result: nulls-first-last-mysql-mssql

- Category: design
- Source: docs/design/nulls-first-last-mysql-mssql.md
- README call: design
- Decision: accept
- Confidence: high
- Investigation: verified
- Review: confirmed
- Proof commands: 1

This file is rendered from the phase outputs. A missing phase is not evidence for the claim.

## Recommendation

Keep the documented contract: explicit nulls on MySQL and SQL Server continue to throw INVALID_SORT in applySort, and omitted nulls stay on each engine's default.

## Why this decision

The README and DialectMeta specify the throw, and test/dialect/shared.ts expects it while skipping the explicit-nulls backward walk. The predicate already follows defaultNullsSortAsc (ASC first, DESC inverted). invertSorts flips only explicit nulls, which applySort rejects before applyCursor. The note says the throw is specified; CASE/IIF is docs/ideas/nulls-emulation.md, not a bug patch.

## Proof summary

MySQL and SQL Server set supportsNullSortDirective false and defaultNullsSortAsc first. Explicit nulls both throw INVALID_SORT ('This dialect does not support nulls first/last') in applySort. paginate does not call applyCursor: next keeps asc/last; prev invertSorts to desc/first, then the same throw. Omitted nulls are plain ORDER BY with no NULLS, CASE, or IIF, and prev reaches applyCursor with nulls unset. The predicate matches omitted ASC to explicit first and omitted DESC to explicit last.

Disproved: Not recorded.

Not tested: Shared MySQL and SQL Server dialect tests were not run; they open database containers. Rejection and SQL were compiled with DummyDriver.

## Review

MySQL and SQL Server set supportsNullSortDirective false and defaultNullsSortAsc 'first' and do not override applySort. applySort throws INVALID_SORT for any explicit nulls in the sync orderBy callback, before applyCursor. The predicate branches first vs last and uses defaultNullsSortAsc (DESC inverted). invertSorts flips only explicit nulls. No CASE/IIF in src. shared.ts expects the throw and skips the explicit backward walk.

Gaps: The recorded proof tail is a selected excerpt, not the script's ending stdout (PRED_* lines precede PROVED). This review did not re-run it. Shared MySQL and SQL Server dialect tests were not executed.

## Follow-ups

Not recorded.

The recorded proof tail is a selected excerpt, not the script's ending stdout (PRED_* lines precede PROVED). This review did not re-run it. Shared MySQL and SQL Server dialect tests were not executed.
