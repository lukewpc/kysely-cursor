# Investigation: edges-reencoded

- Category: bugs
- Source: docs/bugs/edges-reencoded.md
- README call: later

- Verified: yes
- Agrees with README: yes

## Claim

resolvePageTokens encodes the first and last rows separately, and nextPage only aliases endCursor. paginateWithEdges then calls resolveEdges, which encodes every row again. AES uses a fresh IV and stashCodec a new UUID plus stash.set, so the same row yields different tokens and extra stash writes. SuperJSON plus base64url is deterministic, so the default codec hides it. Each token still decodes to the same cursor.

## Code path

src/cursor.ts

## Evidence

- `src/cursor.ts:105-113` — startCursor and endCursor are separate encode calls. prevPage reuses startCursor and nextPage reuses endCursor, so a one-row page still encrypts or stashes that row twice.
- `src/cursor.ts:129-134` — resolveEdges maps every row through cursorCodec.encode(resolveCursor(row, sorts)) again, including the boundary rows already encoded for page tokens.
- `src/paginator.ts:79-86` — paginateWithEdges awaits paginate, which already calls resolvePageTokens, then calls resolveEdges on the same items with the same codec. Default codec is superJsonCodec piped into base64UrlCodec.
- `src/codec/encrypt.ts:46-57` — createAesCodec.encode draws crypto.randomBytes(IV_LEN) and prepends that IV, so two encodes of the same plaintext are different ciphertexts.
- `src/codec/stash.ts:25-28` — stashCodec.encode calls randomUUID and stash.set on every encode, so each token is a new key and another stored copy of the same payload.

## Tests named

- `test/reproductions/cursor-tokens.test.ts` — edge cursors match startCursor and endCursor
- `test/reproductions/cursor-tokens.test.ts` — startCursor and endCursor match when the page has one row

## Disagreement

Not recorded.

## Unknowns

Not recorded.
