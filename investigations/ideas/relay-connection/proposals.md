# Proposals: relay-connection

## Options

### Option 1: Defer; leave the flat API

- Change: Leave paginate and paginateWithEdges unchanged. The smallest later API is paginateConnection returning edges and pageInfo only, with startCursor and endCursor copied from edge cursors after each row is encoded once. No totalCount and no before+after.
- Files: src/types.ts, src/cursor.ts, src/paginator.ts
- Risk: Callers keep assembling pageInfo, and a before+after window stays impossible because prevPage flips the sort instead of ending the range.
- Rejected because: Not recorded.

### Option 2: Build pageInfo only now

- Change: Add paginateConnection now that returns edges and pageInfo, encoding each row once so those cursors match. Leave the flat methods. Omit totalCount and before+after.
- Files: src/types.ts, src/cursor.ts, src/paginator.ts, src/index.ts
- Risk: Ships pageInfo before the Later encode-once bug and still omits the count query and the two-sided seek.
- Rejected because: The note's AES test needs one encode per row, which README ranks as a separate Later bug. Building pageInfo now either fails that test or pulls that fix into this idea.

### Option 3: Build the full connection

- Change: Add paginateConnection with pageInfo, opt-in totalCount on the filtered query without the keyset WHERE, and a before+after range that ANDs two forward seeks with LIMIT n+1.
- Files: src/types.ts, src/cursor.ts, src/paginator.ts, src/dialect/base.ts, src/index.ts
- Risk: The count is wrong if GROUP BY or DISTINCT is not wrapped, and a two-sided seek changes CursorIncoming and hasNextPage.
- Rejected because: totalCount and before+after are extra query features. The smallest API is pageInfo only, and counting depends on stripping order, limit, and offset, a separate fix.


## Recommendation

Defer the Relay connection. The smallest later API is paginateConnection returning only edges and pageInfo, leaving paginate and paginateWithEdges unchanged.

## Why

The README call is idea: the connection shape is not implemented. paginateWithEdges only replaces items with edges; flags and tokens stay top-level, and CursorIncoming is nextPage, prevPage, or offset. pageInfo, totalCount, and before+after are absent. The note's AES equality is blocked on encoding each row once, a separate Later fix, and the flat paginate result must stay.

## Out of scope

Do not reshape paginate or paginateWithEdges into a Connection or change their empty-page flags. Do not treat before as prevPage or count through the keyset WHERE. Do not make the edges reproduction pass by nesting separately encoded tokens under pageInfo.
