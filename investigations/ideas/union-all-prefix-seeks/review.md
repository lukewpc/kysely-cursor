# Review: union-all-prefix-seeks

- Verdict: confirmed
- Recommendation stands: yes

## What holds

Keyset emission is only null_safe_or, plain_or, or row_compare through query.where (keyset.ts:70-113, base.ts:62-68). KeysetStrategy is auto|portable (types.ts:26). MSSQL enables plain OR and disables row compare; MySQL disables both. Baseline MSSQL cursor is 2.07, 2.50, and 5.86 ms at depth 0/100/500 (summary.md:54-56; results.json). src has no UNION ALL. Proof exit 0 matches portable WHERE, meta, type, and those times.

## What fails

Not recorded.

## Evidence gaps

The kept tail starts at Postgres portable, so it does not show the MSSQL TOP or MySQL null-safe SQL the script logs earlier. Depth 2000 was not timed.

## Revised recommendation

Not recorded.
