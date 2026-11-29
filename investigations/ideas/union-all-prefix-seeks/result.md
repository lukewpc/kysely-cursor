# Result: union-all-prefix-seeks

- Category: ideas
- Source: docs/ideas/union-all-prefix-seeks.md
- README call: idea
- Decision: accept
- Confidence: high
- Investigation: verified
- Review: confirmed
- Proof commands: 1

This file is rendered from the phase outputs. A missing phase is not evidence for the claim.

## Recommendation

Defer UNION ALL prefix seeks and keep today's WHERE strategies; the smallest later API is opt-in keysetStrategy: 'union', not a SQL Server or MySQL default.

## Why this decision

Idea, not a bug. Emission is only null_safe_or, row_compare, or plain_or via query.where; KeysetStrategy is auto | portable. SQL Server plain OR grows from 2.07ms at depth 0 to 5.86ms at depth 500; MySQL keeps null_safe_or because plain OR and row compare were worse. UNION ALL needs a subquery, and the note blocks a SQL Server default until a depth-500 and depth-2000 bench. That bench and the required ORDER BY clear are missing, so defer rather than build or drop.

## Proof summary

Compiled keyset SQL is one WHERE, never UNION ALL. MSSQL auto is plain OR plus TOP: created_at < @1 or (created_at = @2 and id < @3); runtime strategy union matches it. MySQL auto is null-safe OR (is not null / is null). Postgres auto is (created_at, id) < ($1, $2); portable is plain OR. KeysetStrategy is only auto | portable. MySQL disables plain OR and row compare; MSSQL enables plain OR and disables row compare. Baseline MSSQL cursor: 2.07ms, 2.50ms, 5.86ms at depth 0/100/500.

Disproved: Not recorded.

Not tested: No UNION ALL emitter exists, so its depth-500 or depth-2000 plan was not timed. Did not re-bench and did not start a database.

## Review

Keyset emission is only null_safe_or, plain_or, or row_compare through query.where (keyset.ts:70-113, base.ts:62-68). KeysetStrategy is auto|portable (types.ts:26). MSSQL enables plain OR and disables row compare; MySQL disables both. Baseline MSSQL cursor is 2.07, 2.50, and 5.86 ms at depth 0/100/500 (summary.md:54-56; results.json). src has no UNION ALL. Proof exit 0 matches portable WHERE, meta, type, and those times.

Gaps: The kept tail starts at Postgres portable, so it does not show the MSSQL TOP or MySQL null-safe SQL the script logs earlier. Depth 2000 was not timed.

## Follow-ups

Not recorded.

The kept tail starts at Postgres portable, so it does not show the MSSQL TOP or MySQL null-safe SQL the script logs earlier. Depth 2000 was not timed.
