# Proof: relay-connection

Experiments ran in a scratch worktree or under /tmp. Nothing in this phase is applied to src/ or test/.

## Approach

Imported dist paginateWithEdges with an in-memory query and createAesCodec, printed result keys and the published CursorIncoming type, and ran the existing edge-cursor equality test. No database.

## Commands

### Command 1

```
node /tmp/relay-connection-proof.mjs
```

- Exit code: 0

```
{"resultKeys":["edges","endCursor","hasNextPage","hasPrevPage","nextPage","prevPage","startCursor"],"relayFieldsAbsentOnResult":["pageInfo","totalCount","before","after"],"paginatorMethods":["paginate","paginateWithEdges"],"edge0EqualsStart":false,"edgeLastEqualsEnd":false,"beforeAfter":"Error:INVALID_TOKEN:Invalid cursor","typeDeclarationsAbsent":["pageInfo","totalCount","paginateConnection","before","after"],"cursorSlice":"type CursorIncoming = { nextPage: string; } | { prevPage: string; } | { offset: number; };"}
```

### Command 2

```
cd /home/luke/projects/open_source/kysely-cursor && pnpm exec vitest run test/reproductions/cursor-tokens.test.ts -t "edge cursors match startCursor and endCursor"
```

- Exit code: 1

```
× edge cursors match startCursor and endCursor 72ms
AssertionError: expected 'QXJQdE5xSTVVQkIyVjczeFJKdHRLVE45OXlEU…' to be 'QXVFR01yU1BYdVl6bE9ZL0llYk5ST3RqQWVrc…' // Object.is equality
expect(page.edges[0]?.cursor).toBe(page.startCursor)
Tests  1 failed | 10 skipped (11)
```


## Proved

paginateWithEdges returns keys edges, hasNextPage, hasPrevPage, startCursor, endCursor, nextPage, prevPage. pageInfo, totalCount, and paginateConnection are absent from that object, from createPaginator, and from dist/index.d.ts. CursorIncoming is only nextPage, prevPage, or offset; {before, after} throws INVALID_TOKEN Invalid cursor. createAesCodec encodes boundary tokens separately: edges[0].cursor !== startCursor (vitest exit 1).

## Disproved

Not recorded.

## Not tested

Not recorded.

## Prototype

Script /tmp/relay-connection-proof.mjs calls paginateWithEdges and paginate from dist/index.js with a fake query builder. It prints result keys, paginator methods, AES cursor inequality, the before+after INVALID_TOKEN, and the PaginatedResultWithEdges and CursorIncoming declarations from dist/index.d.ts.
