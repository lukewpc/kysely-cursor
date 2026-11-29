# Design

## Context

See proposal.md for why. `paginate` in `src/paginator.ts` calls `resolvePageTokens` in `src/cursor.ts`, which encodes the first row and the last row as two calls even when both are the same index. `nextPage` already aliases the end string, and `prevPage` already aliases the start string. `paginateWithEdges` then calls `resolveEdges`, which encodes every row again. Inside one encode, `createAesCodec` still draws a fresh 12-byte IV and `stashCodec` still draws a fresh UUID and calls `stash.set`. SuperJSON plus base64url is deterministic, so those strings already match. An empty page returns no tokens.

## Goals / Non-Goals

**Goals:**

- One encode per page-row index the response exposes.
- The same string for the start cursor, end cursor, next page token, previous page token, and matching edge cursor.
- One README sentence for that boundary equality.

**Non-Goals:**

- A deterministic AES IV or a content-addressed stash key.
- Hash-deduping different rows that share a sort payload.
- A connection API (`paginateConnection`, `pageInfo`, `totalCount`, `before` / `after`).

## Decisions

### Single encode lives in the paginator

The one encode pass lives in `src/paginator.ts`, after the page slice and before tokens or edges are returned. Do not add a module. `src/cursor.ts` may still apply the existing token-presence rules, but it must not encode a row the paginator already encoded.

- `paginate`: encode index 0 once. Encode the last index only when it differs. When they are the same index, assign that one string to both `startCursor` and `endCursor`. `prevPage` and `nextPage` keep today's presence rules and point at those strings.
- `paginateWithEdges`: encode each row index once. `startCursor` is index 0, `endCursor` is the last index, `edges[i].cursor` is that list entry, and next/prev use those entries. Do not run `resolvePageTokens`'s encode and then `resolveEdges`'s encode.

Rejected: stabilize `createAesCodec` or `stashCodec` so two encodes of one payload match. A fixed AES IV breaks GCM nonce uniqueness. A content-addressed stash key changes every stored key and still writes on each encode unless the codec caches.

Rejected: encode only inside `resolvePageTokens` and leave `resolveEdges` unchanged. A one-row `paginate` would share start and end, but each edge cursor would still be a second encode.

### Randomness stays inside the one encode

Reuse the string `encode` returns. Do not change what one encode does. AES still uses `crypto.randomBytes` for the IV. Stash still uses `randomUUID` and one `stash.set`. A later page encodes again, so its string may differ. Equality holds only within one page's shared string.

### No connection API

`docs/ideas/relay-connection.md` is a separate deferred change. This change does not add `paginateConnection`, `pageInfo`, or `before` / `after`. README gains one sentence under `paginateWithEdges`: the first and last edge cursors are the shared start and end strings.

### Row identity is the page index

Do not hash-dedupe rows that share a payload. Two indexes are two encodes even when the sort values match. The same index is one encode.

## Risks / Trade-offs

- [Encoding middle rows on a plain `paginate` page would add stash writes for tokens the client never receives] → Encode only indexes the response exposes. Plain `paginate` encodes the boundary indexes, once each.
- [Changing when `nextPage` or `prevPage` is omitted would change paging] → Keep the current `inverted`, `overFetched`, and `isFirst` conditions. This change is string identity only.
- [Callers that branched on AES string inequality start seeing equality] → That is the contract. Decoded payloads stay the same, so a reused token still seeks the same row. No `CURSOR_VERSION` bump.

## Migration Plan

No payload change. Tokens already issued still decode. Rollback is reverting the paginator and cursor assembly. No data migration.
