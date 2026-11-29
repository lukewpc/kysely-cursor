# Review: empty-keyset-page-drops-directions

- Verdict: confirmed
- Recommendation stands: yes

## What holds

resolvePageTokens returns {} on zero rows (src/cursor.ts:97; dist/index.js:172). paginate sets hasPrevPage from !!prevPage or an empty offset > 0 only (src/paginator.ts:62-71). Reproductions expect the opposite flags (cursor-tokens.test.ts:146 and 162); the vitest tail shows false vs true. Offset 100 keeps hasPrevPage true with prevPage and nextPage undefined (pagination.test.ts:104-117). README line 38 and the table say Leave. Printed nulls are the proof script's ?? null, not stored nulls.

## What fails

Not recorded.

## Evidence gaps

Not recorded.

## Revised recommendation

Not recorded.
