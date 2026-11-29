# Result: preexisting-order-limit-offset

- Category: bugs
- Source: docs/bugs/preexisting-order-limit-offset.md
- README call: fix
- Decision: accept
- Confidence: high
- Investigation: verified
- Review: confirmed
- Proof commands: 2

This file is rendered from the phase outputs. A missing phase is not evidence for the claim.

## Recommendation

Clear orderBy, limit, and offset in paginate before applySort, and clear limit and offset in base and SQL Server applyLimit so a direct applyLimit drops a previous LIMIT or OFFSET; document that replacement.

## Why this decision

paginate never clears an existing order, limit, or offset. ORDER BY is appended, so a pinned order sits outside the seek and the walk is [2, 1] not [4, 3, 2, 1]. limit() replaces limit but not offset, so a leftover offset skips rows. SQL Server top/fetch leaves a previous limit or offset, and the compiler emits both, which SQL Server rejects. The reproductions lock a clear. The SQL Server tests call applyLimit directly, so that method must clear too.

## Proof summary

SQLite orderBy walk is [2, 1], not sorts order [4, 3, 2, 1]; offset(1) starts at [2, 3], not [1, 2] (exit 1). SQL Server keyset applyLimit keeps prior clauses: `select top(6) "id" from "users" order by "users"."id" asc limit @1` and `... asc offset @1 rows` (exit 1). mssql-clauses calls applyLimit directly, so clearing only inside paginate would not turn those green.

Disproved: Not recorded.

Not tested: Not recorded.

## Review

paginate (paginator.ts:33-45) never calls clearOrderBy, clearLimit, or clearOffset. applySort appends orderBy; base applyLimit is limit(); MSSQL applyLimit is top or fetch and keeps a prior limit or offset. ORDER BY items are appended; top/fetch leave limit and offset; the compiler emits each; MSSQL offset adds rows, not FETCH. Seek uses the sorts only. Tails match: [2, 1] vs [4, 3, 2, 1], [2, 3] vs [1, 2], and top(6) SQL with limit @1 or offset @1 rows. MSSQL tests call applyLimit directly.

Gaps: Not recorded.

## Follow-ups

Not recorded.

Not recorded.
