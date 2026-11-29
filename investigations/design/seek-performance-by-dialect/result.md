# Result: seek-performance-by-dialect

- Category: design
- Source: docs/design/seek-performance-by-dialect.md
- README call: design
- Decision: accept
- Confidence: high
- Investigation: verified
- Review: confirmed
- Proof commands: 2

This file is rendered from the phase outputs. A missing phase is not evidence for the claim.

## Recommendation

Leave the keyset contract: SQL Server stays on plain OR, MySQL stays on null-safe OR even with notNull, and UNION ALL stays the separate idea until a bench justifies keysetStrategy: 'union'.

## Why this decision

Design, not a wrong page. selectKeysetStrategy returns plain_or on SQL Server and null_safe_or on MySQL, and the keyset tests lock both. The baseline matches: mssql cursor 2.07ms, 2.50ms, 5.86ms, still 4.35× versus offset 25.5ms at depth 500. Depth-0 and short-walk losses are already published. There is no stored EXPLAIN, so the non-seek sentence is an inference. The predicate contract stays.

## Proof summary

notNull:true SQL Server auto SQL is plain OR (created_at < @1 or (created_at = @2 and id < @3)), with no row compare and no UNION ALL. MySQL supportsPlainOrKeyset=false, so the same sorts stay null-safe OR (is not null/is null). Stored mssql cursor means are 2.0659, 2.5008, 5.8611 ms (2.07, 2.50, 5.86); depth 500 offset 25.50 ms, speedup 4.35. Depth 0 is slower than offset on every dialect. Walk=25 loses on postgres (0.89×) and sqlite (0.73×). The three keyset unit tests passed.

Disproved: Not recorded.

Not tested: No SQL Server EXPLAIN was run or stored, so the claim that plain OR is not a pure (created_at, id) range seek stays an inference from the SQL and the 2.07→5.86ms growth. Timings were read from the committed baseline, not re-benched. No database container was started.

## Review

MSSQL disables row compare and allows plain OR, so selectKeysetStrategy returns plain_or; buildPlainOrPredicate is the disjunction and EmitKind has no union. MySQL sets both capability flags false, so notNull still selects null_safe_or. Baseline mssql cursor means are 2.0659, 2.5008, and 5.8611 ms; depth 500 offset is 25.4977 ms (4.35×). Depth 0 is slower on every dialect; walk=25 loses on postgres (0.89×) and sqlite (0.73×).

Gaps: No stored SQL Server EXPLAIN, so the non-seek sentence is inferred from the OR and the 2.07→5.86 ms growth. Timings were read from the committed baseline, not re-benched. The note rounds that speedup to 4.4×; summary.md and results.json are 4.35×.

## Follow-ups

No stored SQL Server EXPLAIN; the non-seek plan sentence is inferred from plain-OR emission and the 2.07→5.86ms growth, not from a saved plan.

No stored SQL Server EXPLAIN, so the non-seek sentence is inferred from the OR and the 2.07→5.86 ms growth. Timings were read from the committed baseline, not re-benched. The note rounds that speedup to 4.4×; summary.md and results.json are 4.35×.
