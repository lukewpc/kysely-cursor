# An empty keyset page has no way back

**Kind:** Bug
**Status:** Open
**Reproduction:** `test/reproductions/cursor-tokens.test.ts`

- `an empty next seek reports hasPrevPage`
- `an empty prev seek reports hasNextPage`

## Summary

An offset past the end sets `hasPrevPage` and leaves `prevPage` empty, on purpose. A keyset seek that returns no rows returns neither flag nor token.

## What goes wrong

`resolvePageTokens` returns immediately when there are no rows:

```ts
if (rows.length === 0) return {}
```

`hasPrevPage` is `!!prevPage || emptyOffsetPastStart`. Both are false when the seek was `nextPage` or `prevPage` and the result is empty.

That page is reachable:

- Pass `endCursor` of the last row as `nextPage` (the edge cursor and the page token are the same shape).
- Pass `startCursor` of the first row as `prevPage`.
- Follow `nextPage`, and every remaining row is deleted before the query runs.

The response is `{ items: [], hasNextPage: false, hasPrevPage: false }`. A UI that enables Back from `hasPrevPage` shows a dead end. The client still holds the cursor it sent, so a careful caller can reuse it. The offset path already admits that an empty page is not the first page. The keyset path does not.

## Direction

When the incoming cursor is `next` or `prev` and the page is empty, set the flag for the direction the caller came from:

- `next` seek, no rows: `hasPrevPage = true`
- `prev` seek, no rows: `hasNextPage = true`

There is still no row to mint a token from. The flag matches the offset-past-end contract: the direction exists, the token does not. Document that Back uses the cursor the client already has, or a smaller offset.
