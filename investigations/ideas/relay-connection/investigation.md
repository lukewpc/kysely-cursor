# Investigation: relay-connection

- Category: ideas
- Source: docs/ideas/relay-connection.md
- README call: idea

- Verified: yes
- Agrees with README: yes

## Claim

paginateWithEdges is not a Relay connection. PaginatedResultWithEdges is flat: edges plus top-level hasNextPage, hasPrevPage, startCursor, endCursor, nextPage, and prevPage. pageInfo, totalCount, and a before+after range are absent. CursorIncoming is only nextPage, prevPage, or offset. startCursor and endCursor are encoded separately from edge cursors.

## Code path

src/types.ts

## Evidence

- `src/types.ts:80-88` — PaginatedResult is items plus hasNextPage and hasPrevPage intersected with CursorOutgoing. PaginatedResultWithEdges only replaces items with edges. No pageInfo and no totalCount.
- `src/cursor.ts:27-46` — CursorIncoming is exactly one of nextPage, prevPage, or offset. CursorOutgoing puts startCursor, endCursor, nextPage, and prevPage on the result as sibling fields, not under pageInfo.
- `src/paginator.ts:64-91` — paginate returns those flags at the top level. paginateWithEdges spreads that object and adds edges from a second resolveEdges call. There is no paginateConnection or connection flag.
- `src/cursor.ts:105-133` — resolvePageTokens encodes the first and last rows for startCursor and endCursor. resolveEdges encodes every row again, so edge cursors are not those strings.
- `test/reproductions/cursor-tokens.test.ts:165-176` — The edges reproduction asserts edges[0].cursor === startCursor and the last edge cursor === endCursor under createAesCodec.

## Tests named

- `test/reproductions/cursor-tokens.test.ts` — edge cursors match startCursor and endCursor

## Disagreement

Not recorded.

## Unknowns

Not recorded.
