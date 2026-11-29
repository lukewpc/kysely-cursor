# Investigation: empty-keyset-page-drops-directions

- Category: bugs
- Source: docs/bugs/empty-keyset-page-drops-directions.md
- README call: leave

- Verified: yes
- Agrees with README: yes

## Claim

An empty next or prev keyset page returns no cursors and both flags false: resolvePageTokens returns {} when there are no rows, and hasPrevPage is forced only for a positive offset. Offset past the end still sets hasPrevPage with prevPage empty.

## Code path

src/cursor.ts, src/paginator.ts

## Evidence

- `src/cursor.ts:96-97` — resolvePageTokens returns {} when rows.length is 0, so an empty page gets no startCursor, endCursor, prevPage, or nextPage.
- `src/paginator.ts:60-71` — hasPrevPage is !!prevPage or emptyOffsetPastStart, and that extra is only an empty page with decoded offset > 0. A next or prev seek therefore has both flags false.
- `test/reproductions/cursor-tokens.test.ts:133-162` — The empty next seek expects hasPrevPage true and the empty prev seek expects hasNextPage true. That is the change the note wants, not current behavior.
- `test/pagination.test.ts:104-117` — Offset 100 with no rows expects empty items, no prevPage or nextPage, hasPrevPage true, and hasNextPage false. That is the offset contract the note contrasts.
- `docs/README.md:38-38` — The leave call says both flags stay false, the client still holds the cursor, and no rows are wrong. Setting a flag would only make keyset match offset.

## Tests named

- `test/reproductions/cursor-tokens.test.ts` — an empty next seek reports hasPrevPage
- `test/reproductions/cursor-tokens.test.ts` — an empty prev seek reports hasNextPage
- `test/pagination.test.ts` — marks hasPrevPage when offset is past the end with no rows

## Disagreement

Not recorded.

## Unknowns

Not recorded.
