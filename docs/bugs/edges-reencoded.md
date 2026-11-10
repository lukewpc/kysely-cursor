# The same row is encoded once per token

**Kind:** Bug
**Status:** Open
**Reproduction:** `test/reproductions/cursor-tokens.test.ts`

- `edge cursors match startCursor and endCursor`
- `startCursor and endCursor match when the page has one row`

## Summary

`resolvePageTokens` encodes the first row and the last row separately. `resolveEdges` encodes every row again. SuperJSON plus base64 is deterministic, so the strings match. `createAesCodec` uses a random IV, and `stashCodec` uses a new UUID per `encode`. The same logical cursor becomes different strings, and the stash writes one row per call.

## What goes wrong

`resolvePageTokens` in `src/cursor.ts` encodes the two boundary rows separately, then aliases `nextPage` to the end string:

```ts
const startCursor = first ? await cursorCodec.encode(resolveCursor(first, sorts)) : undefined
const endCursor = last ? await cursorCodec.encode(resolveCursor(last, sorts)) : undefined

return {
  startCursor,
  endCursor,
  prevPage: (!inverted || overFetched) && !isFirst ? startCursor : undefined,
  nextPage: inverted || overFetched ? endCursor : undefined,
}
```

`nextPage` is the same string as `endCursor` because it reuses the variable. `startCursor` and `endCursor` are two encodes. On a one-row page they are the same payload and, with AES, different tokens.

`paginateWithEdges` calls `paginate` and then `resolveEdges`, which encodes each row again. With AES or stash:

- `edges[0].cursor` is a different string from `startCursor`.
- `edges[n - 1].cursor` is a different string from `endCursor`.
- Relay clients that treat `pageInfo.startCursor` as the first edge cursor break.
- Each edge writes another stash entry for a payload the page token already stored.

A two-row page with a random-IV codec fails both equalities. The default codec hides it.

## Direction

Encode each distinct row once per call. Build `startCursor`, `endCursor`, `nextPage`, `prevPage`, and `edges[i].cursor` from those strings. A one-row page then has one stash write and one ciphertext for the start and the end.
