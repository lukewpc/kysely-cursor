# Review: preexisting-order-limit-offset

- Verdict: confirmed
- Recommendation stands: yes

## What holds

paginate (paginator.ts:33-45) never calls clearOrderBy, clearLimit, or clearOffset. applySort appends orderBy; base applyLimit is limit(); MSSQL applyLimit is top or fetch and keeps a prior limit or offset. ORDER BY items are appended; top/fetch leave limit and offset; the compiler emits each; MSSQL offset adds rows, not FETCH. Seek uses the sorts only. Tails match: [2, 1] vs [4, 3, 2, 1], [2, 3] vs [1, 2], and top(6) SQL with limit @1 or offset @1 rows. MSSQL tests call applyLimit directly.

## What fails

Not recorded.

## Evidence gaps

Not recorded.

## Revised recommendation

Not recorded.
