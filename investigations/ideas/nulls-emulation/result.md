# Result: nulls-emulation

- Category: ideas
- Source: docs/ideas/nulls-emulation.md
- README call: idea
- Decision: accept
- Confidence: high
- Investigation: verified
- Review: confirmed
- Proof commands: 2

This file is rendered from the phase outputs. A missing phase is not evidence for the claim.

## Recommendation

Build the emulation in applySort with no new option: when supportsNullSortDirective is false and nulls is set, emit a leading non-cursor IS NULL or IIF key, and enable the existing explicit-nulls tests on MySQL and SQL Server.

## Why this decision

MySQL and SQL Server leave supportsNullSortDirective false, so applySort throws INVALID_SORT before the predicate. buildCursorPredicateRecursive and invertSorts already honor explicit nulls, including the backward flip. The smallest API is the existing nulls field: emulate only that ORDER BY key, and only on those two dialects. Postgres and SQLite stay on native NULLS FIRST/LAST.

## Proof summary

MySQL and SQL Server set supportsNullSortDirective false (ASC default first). applySort with nulls throws INVALID_SORT "This dialect does not support nulls first/last" and emits no IS NULL or IIF. Postgres compiles nulls last; SQLite compiles nulls first. The predicate adds rating is null for nulls last and omits it for nulls first. A prev page flipped asc/last to desc/first and replayed ids 2,3. SQLite explicit-nulls tests passed (2) when the flag is true.

Disproved: Not recorded.

Not tested: MySQL and SQL Server shared tests were not run; those files start database containers. The it.skip of the explicit-nulls backward walk when the flag is false was not executed under vitest. The throw that test expects was reproduced by applySort. No index plan or bench.

## Review

MySQL and SQL Server set supportsNullSortDirective false and defaultNullsSortAsc first. applySort throws INVALID_SORT when nulls is set and otherwise calls nullsFirst or nullsLast. The predicate handles both placements; invertSorts flips explicit nulls. Shared tests expect the throw and skip the explicit-nulls backward walk when the flag is false. Postgres and SQLite keep native NULLS FIRST/LAST. That matches the idea note.

Gaps: Command tail shows the SQLite prev flip, the IIF/IS NULL sketches, and two passing explicit SQLite tests. It does not print the INVALID_SORT lines. MySQL and SQL Server suites and an index bench were not run. Source already shows the throw and the it.skip.

## Follow-ups

Not recorded.

Command tail shows the SQLite prev flip, the IIF/IS NULL sketches, and two passing explicit SQLite tests. It does not print the INVALID_SORT lines. MySQL and SQL Server suites and an index bench were not run. Source already shows the throw and the it.skip.
