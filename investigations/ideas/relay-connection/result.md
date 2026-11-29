# Result: relay-connection

- Category: ideas
- Source: docs/ideas/relay-connection.md
- README call: idea
- Decision: accept
- Confidence: high
- Investigation: verified
- Review: confirmed
- Proof commands: 2

This file is rendered from the phase outputs. A missing phase is not evidence for the claim.

## Recommendation

Defer the Relay connection. The smallest later API is paginateConnection returning only edges and pageInfo, leaving paginate and paginateWithEdges unchanged.

## Why this decision

The README call is idea: the connection shape is not implemented. paginateWithEdges only replaces items with edges; flags and tokens stay top-level, and CursorIncoming is nextPage, prevPage, or offset. pageInfo, totalCount, and before+after are absent. The note's AES equality is blocked on encoding each row once, a separate Later fix, and the flat paginate result must stay.

## Proof summary

paginateWithEdges returns keys edges, hasNextPage, hasPrevPage, startCursor, endCursor, nextPage, prevPage. pageInfo, totalCount, and paginateConnection are absent from that object, from createPaginator, and from dist/index.d.ts. CursorIncoming is only nextPage, prevPage, or offset; {before, after} throws INVALID_TOKEN Invalid cursor. createAesCodec encodes boundary tokens separately: edges[0].cursor !== startCursor (vitest exit 1).

Disproved: Not recorded.

Not tested: Not recorded.

## Review

Flat PaginatedResultWithEdges is edges plus top-level hasNext/PrevPage and CursorOutgoing tokens (types.ts:80-88, cursor.ts:27-46). No pageInfo, totalCount, before+after, or paginateConnection in src or dist/index.d.ts. paginateWithEdges re-encodes edges after boundary tokens (paginator.ts:64-91, cursor.ts:105-134). AES test cursor-tokens.test.ts:165-176 and the vitest tail show those strings differ. README lists the note as an idea, not a fix.

Gaps: Not recorded.

## Follow-ups

Not recorded.

Not recorded.
