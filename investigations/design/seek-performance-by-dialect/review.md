# Review: seek-performance-by-dialect

- Verdict: confirmed
- Recommendation stands: yes

## What holds

MSSQL disables row compare and allows plain OR, so selectKeysetStrategy returns plain_or; buildPlainOrPredicate is the disjunction and EmitKind has no union. MySQL sets both capability flags false, so notNull still selects null_safe_or. Baseline mssql cursor means are 2.0659, 2.5008, and 5.8611 ms; depth 500 offset is 25.4977 ms (4.35×). Depth 0 is slower on every dialect; walk=25 loses on postgres (0.89×) and sqlite (0.73×).

## What fails

Not recorded.

## Evidence gaps

No stored SQL Server EXPLAIN, so the non-seek sentence is inferred from the OR and the 2.07→5.86 ms growth. Timings were read from the committed baseline, not re-benched. The note rounds that speedup to 4.4×; summary.md and results.json are 4.35×.

## Revised recommendation

Not recorded.
