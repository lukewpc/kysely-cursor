# Proposals: compiled-sql-snapshots

## Options

### Option 1: Inline compile snapshots

- Change: Add test/compiled-sql.test.ts: one it per table row, Kysely compile() and a throwing connection, full SQL inline, test name pinned to the kysely peer floor. Clean builders only. Offset cursor is applyOffset plus applyLimit(..., 'offset'). Prev page passes inverted sorts. Do not touch runtime.
- Files: test/compiled-sql.test.ts
- Risk: Freezes kysely quoting and placeholders (peer >=0.28.6, tests on ^0.29.4). A clean-builder TOP snapshot does not cover a leftover LIMIT; that reproduction stays separate.
- Rejected because: Not recorded.

### Option 2: Defer until the clause bug

- Change: Add no snapshots until paginate clears prior order, limit, and offset or throws INVALID_SORT, then inline-snapshot only the SQL that path emits.
- Files: docs/ideas/compiled-sql-snapshots.md, src/paginator.ts
- Risk: Row compare, portable OR, the MySQL null-safe tree, and sql.raw operators can change with no compile-only failure until that bug lands.
- Rejected because: Those emit shapes are already set by dialect meta and do not wait on clearLimit. Deferring folds this idea into the clause bug.

### Option 3: Leave the code alone

- Change: Add no snapshot file and do not change keyset emission, MySQL flags, or SQL Server applyLimit. Keep the behavioral suite and the existing top( substring checks.
- Files: src/keyset.ts, src/dialect/mysql.ts, src/dialect/mssql.ts, test/reproductions/mssql-clauses.test.ts
- Risk: Nothing fails without Docker if an edit swaps emit kinds or binds the comparison operator as a parameter.
- Rejected because: The proposal is test-only and already matches the code; leaving it drops the only reviewable lock on those SQL strings.


## Recommendation

Add one compile-only test of inline SQL for today's emit shapes on clean builders, and leave the SQL Server leftover-clause reproductions and all runtime code unchanged.

## Why

Compiled SQL snapshots are absent. selectKeysetStrategy already picks row compare, plain OR, or null-safe OR; MySQL forces null-safe even when notNull is set; the < or > is sql.raw. SQL Server applyLimit emits top or fetch and does not clear a prior limit. The mssql tests call applyLimit directly and only check substrings, so they stay reproductions of the clause bug. Inline strings in one compile-only file are the whole idea.

## Out of scope

Do not recast test/reproductions/mssql-clauses.test.ts as a snapshot that fails until clearLimit, and do not clear limit or offset inside applyLimit for this idea. Do not move MySQL notNull off the null-safe tree, bind the row-compare operator, loosen matches to a regex, or add .snap files or a public compile helper.
