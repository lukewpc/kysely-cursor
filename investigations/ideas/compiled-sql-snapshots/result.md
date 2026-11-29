# Result: compiled-sql-snapshots

- Category: ideas
- Source: docs/ideas/compiled-sql-snapshots.md
- README call: idea
- Decision: accept
- Confidence: high
- Investigation: verified
- Review: confirmed
- Proof commands: 2

This file is rendered from the phase outputs. A missing phase is not evidence for the claim.

## Recommendation

Add one compile-only test of inline SQL for today's emit shapes on clean builders, and leave the SQL Server leftover-clause reproductions and all runtime code unchanged.

## Why this decision

Compiled SQL snapshots are absent. selectKeysetStrategy already picks row compare, plain OR, or null-safe OR; MySQL forces null-safe even when notNull is set; the < or > is sql.raw. SQL Server applyLimit emits top or fetch and does not clear a prior limit. The mssql tests call applyLimit directly and only check substrings, so they stay reproductions of the clause bug. Inline strings in one compile-only file are the whole idea.

## Proof summary

Snapshots are absent (no test/compiled-sql.test.ts, no test .snap). Postgres notNull desc: ("created_at", "id") < ($1, $2), operator not a parameter. portable: plain OR, no row constructor. Nullable key: is not null tree. MySQL notNull:true still has is null. Prev flips to > and asc. MSSQL applyLimit keeps a prior limit: top(6) plus limit @1, or offset @1 rows; offset cursor is fetch next and no top. The two named tests only check top( vs leftover limit/offset and fail with no connection.

Disproved: Not recorded.

Not tested: Not recorded.

## Review

No compiled-sql test or .snap file. selectKeysetStrategy picks row_compare, plain_or, or null_safe_or; portable skips row compare; multi-column < or > is sql.raw. MySQL sets both flags false, so notNull still uses the IS NULL tree. MSSQL applyLimit is top or fetch and does not clear a prior limit or offset; Kysely still emits that leftover clause. The two named tests only assert top( against limit or offset and compile with a throwing factory. The vitest tail shows both failing on that SQL.

Gaps: The node tail shows prev row-compare and the three MSSQL strings, not portable OR, the nullable tree, or MySQL notNull SQL. Those three match the emitters, not that output. The proof script was not re-run.

## Follow-ups

Not recorded.

The node tail shows prev row-compare and the three MSSQL strings, not portable OR, the nullable tree, or MySQL notNull SQL. Those three match the emitters, not that output. The proof script was not re-run.
