# Result: empty-keyset-page-drops-directions

- Category: bugs
- Source: docs/bugs/empty-keyset-page-drops-directions.md
- README call: leave
- Decision: accept
- Confidence: high
- Investigation: verified
- Review: confirmed
- Proof commands: 3

This file is rendered from the phase outputs. A missing phase is not evidence for the claim.

## Recommendation

Leave empty next and prev keyset pages with both flags false and no tokens; do not change paginate to satisfy the reproduction.

## Why this decision

resolvePageTokens returns {} on zero rows, and hasPrevPage is forced only for an empty offset greater than 0. That offset case is already documented. An empty next or prev seek is not it: both flags stay false, no rows are wrong, and the client still holds the cursor it sent. The reproduction only wants keyset to match offset, which the README leave call refuses.

## Proof summary

Empty next seek: items [] and hasPrevPage false (reproduction expected true at cursor-tokens.test.ts:146). Empty prev seek: items [] and hasNextPage false (line 162). Script print: both pages have startCursor, endCursor, prevPage, and nextPage null and both flags false. Offset 100 with no rows passes: hasPrevPage true, hasNextPage false, prevPage and nextPage undefined. Keyset flags stay false; only empty offset > 0 forces hasPrevPage and still mints no token.

Disproved: Not recorded.

Not tested: Not recorded.

## Review

resolvePageTokens returns {} on zero rows (src/cursor.ts:97; dist/index.js:172). paginate sets hasPrevPage from !!prevPage or an empty offset > 0 only (src/paginator.ts:62-71). Reproductions expect the opposite flags (cursor-tokens.test.ts:146 and 162); the vitest tail shows false vs true. Offset 100 keeps hasPrevPage true with prevPage and nextPage undefined (pagination.test.ts:104-117). README line 38 and the table say Leave. Printed nulls are the proof script's ?? null, not stored nulls.

Gaps: Not recorded.

## Follow-ups

Not recorded.

Not recorded.
