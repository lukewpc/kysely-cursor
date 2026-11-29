# Proof: untrusted-cursor-values

Experiments ran in a scratch worktree or under /tmp. Nothing in this phase is applied to src/ or test/.

## Approach

Ran the two named reproductions with vitest (sqlite, no server) and a dist script that mints a SuperJSON/base64url token, then feeds nested, revived, offset, and long tokens through paginate.

## Commands

### Command 1

```
cd /home/luke/projects/open_source/kysely-cursor && pnpm exec vitest run test/reproductions/cursor-tokens.test.ts -t 'rejects a cursor value that is not a scalar|createPaginator rejects a non-positive maxLimit'
```

- Exit code: 1

```
FAIL  test/reproductions/cursor-tokens.test.ts > cursor token reproductions > rejects a cursor value that is not a scalar
AssertionError: promise resolved "{ type: 'next', …(1) }" instead of rejecting
+       "created_at": {
+         "nested": true,
+       },
+       "id": 1,
+   "type": "next",
FAIL  test/reproductions/cursor-tokens.test.ts > cursor token reproductions > createPaginator rejects a non-positive maxLimit
AssertionError: expected [Function] to throw an error
```

### Command 2

```
cd /home/luke/projects/open_source/kysely-cursor && node /tmp/untrusted-cursor-values-proof.mjs
```

- Exit code: 0

```
REVIVED {"ok":true,"ops":[{"op":"limit","limit":2},{"op":"cursor","type":"next","k":{"created_at":"Map(nested:true)","id":"Set(1)","nan":"NaN","pos":"Infinity","neg":"-Infinity"}}]}
NEXT_OVER_OFFSET {"ok":true,"ops":[{"op":"limit","limit":2},{"op":"cursor","type":"next","k":{"created_at":"Date(2023-01-01T00:00:00.000Z)","id":"number:1"}}]}
OFFSET_2E9 {"ok":true,"ops":[{"op":"limit","limit":2},{"op":"offset","offset":2000000000}]}
OFFSET_NEG {"ok":false,"code":"INVALID_TOKEN","message":"Invalid pagination offset"}
LONG_TOKEN {"ok":true,"ops":[{"op":"limit","limit":2},{"op":"cursor","type":"next","k":{"created_at":"string(len=20000)","id":"number:1"}}]}
LONG_TOKEN_LEN {"tokenLen":26750,"valueLen":20000}
```


## Proved

Vitest exit 1: nested k.created_at is decoded, not INVALID_TOKEN; createPaginator({maxLimit:0}) does not throw. Script: first paginate throws INVALID_LIMIT 'Invalid maxLimit' (limit 0 shares that code); no maxLimit allows limit 1e6. SuperJSON+base64url revives Date, Map, Set, NaN, and Infinity in k. nextPage wins over offset -1. offset 2e9 is applied. A 26750-char token is accepted.

## Disproved

Not recorded.

## Not tested

Not recorded.

## Prototype

/tmp/untrusted-cursor-values-proof.mjs imports dist/index.js and records applyCursor/applyOffset after Zod parse. No sockets.
