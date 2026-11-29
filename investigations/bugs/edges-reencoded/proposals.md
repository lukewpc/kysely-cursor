# Proposals: edges-reencoded

## Options

### Option 1: Share one encode per row

- Change: Encode each page row once in resolvePageTokens and paginateWithEdges, and build startCursor, endCursor, prevPage, nextPage, and edges[i].cursor from those strings. Add one README sentence that the first and last edge cursors are startCursor and endCursor.
- Files: src/cursor.ts, src/paginator.ts, README.md
- Risk: AES and stash pages return identical boundary strings and fewer stash writes. Seek payloads stay the same. Default SuperJSON tokens are already equal.
- Rejected because: Not recorded.

### Option 2: Leave separate encodes

- Change: Keep resolvePageTokens and resolveEdges as separate encode calls. Default SuperJSON tokens still match; AES and stash keep distinct strings and duplicate stash writes.
- Files: src/cursor.ts, src/paginator.ts
- Risk: Clients that treat startCursor as edges[0].cursor keep failing under AES, and each boundary row is stored again.
- Rejected because: The README says the mismatch is real and to encode each distinct row once. The default codec hiding it only makes the work later.

### Option 3: Stabilize the codecs

- Change: Change createAesCodec or stashCodec so two encodes of one payload return the same token, leaving the paginator's double encode in place.
- Files: src/codec/encrypt.ts, src/codec/stash.ts
- Risk: Reusing an AES IV breaks GCM nonce uniqueness. A content-addressed stash changes every stored key and still writes on each encode unless the codec caches.
- Rejected because: Direction is one encode per row in the paginator. Codec determinism is a different feature, and a fixed IV is unsafe.


## Recommendation

Later, encode each distinct page row once in the paginator and reuse that string for startCursor, endCursor, nextPage, prevPage, and edges[i].cursor; add one README sentence for that equality and do not add a connection API.

## Why

resolvePageTokens encodes first and last separately, then paginateWithEdges encodes every row again. nextPage already aliases endCursor. AES uses a new IV and stashCodec a new UUID plus stash.set, so the same row is a different token and an extra write. SuperJSON plus base64url hides it, and each token still seeks the same row, so this is later. The doc cost is one README sentence that boundary edge cursors are those shared strings.

## Out of scope

Do not make createAesCodec or stashCodec deterministic, do not hash-dedupe different rows that share a payload, and do not add a Relay connection (pageInfo, totalCount, before/after). Equality is one shared paginator encode per row.
