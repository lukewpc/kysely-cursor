# Proof: edges-reencoded

Experiments ran in a scratch worktree or under /tmp. Nothing in this phase is applied to src/ or test/.

## Approach

Ran the two named in-memory reproductions with vitest, then a dist script that counts AES, default, and stash encodes and compares decoded payloads.

## Commands

### Command 1

```
cd /home/luke/projects/open_source/kysely-cursor && pnpm exec vitest run test/reproductions/cursor-tokens.test.ts -t 'edge cursors match startCursor and endCursor|startCursor and endCursor match when the page has one row'
```

- Exit code: 1

```
FAIL  test/reproductions/cursor-tokens.test.ts > cursor token reproductions > edge cursors match startCursor and endCursor
AssertionError: expected 'QXZNdGw1cDVkdWtWRUVQc0Z1QWpadUo4K3V6Z…' to be 'QXEvUmxnZVlWaDRsUjI5a2h3bjBMdjhlZUd1U…'
 ❯ test/reproductions/cursor-tokens.test.ts:175:35
    expect(page.edges[0]?.cursor).toBe(page.startCursor)
FAIL  test/reproductions/cursor-tokens.test.ts > cursor token reproductions > startCursor and endCursor match when the page has one row
AssertionError: expected 'QWlDNE9YYjRNbVB4ZHBtUGVxWGFPMXNOMDlEc…' to be 'QXF0SHVzeitpS2NlWk9EcHZQRWxRNWlrazNvQ…'
 ❯ test/reproductions/cursor-tokens.test.ts:189:30
    expect(page.startCursor).toBe(page.endCursor)
Test Files  1 failed (1)
      Tests  2 failed | 9 skipped (11)
```

### Command 2

```
cd /home/luke/projects/open_source/kysely-cursor && node /tmp/edges-reencoded-proof.mjs
```

- Exit code: 0

```
{"aes_edge_encodes":4,"aes_edge0_eq_start":false,"aes_edgeLast_eq_end":false,"aes_decoded_edge0_eq_start":true,"aes_decoded_edgeLast_eq_end":true,"aes_one_encodes":2,"aes_one_start_eq_end":false,"aes_one_decoded_eq":true,"aes_nextPage_eq_endCursor":true,"aes_nextPage_eq_startCursor":false,"default_encodes":4,"default_edge0_eq_start":true,"default_edgeLast_eq_end":true,"stash_writes":3,"stash_keys":3,"stash_distinct_payloads":1,"stash_edge0_eq_start":false,"stash_start_eq_end":false}
```


## Proved

Both named tests fail (exit 1): AES edges[0].cursor is not startCursor, and a one-row page has startCursor !== endCursor. The script shows a 2-row paginateWithEdges encodes 4 times and a 1-row page twice. AES strings differ but decode to the same cursor. nextPage is the same string as endCursor, not startCursor. Default SuperJSON+base64url encodes 4 times but the strings match. A one-row stash page writes 3 keys for 1 payload and those tokens differ.

## Disproved

Not recorded.

## Not tested

Not recorded.

## Prototype

/tmp/edges-reencoded-proof.mjs imports dist/index.js and paginates a fake in-memory query with SqlitePaginationDialect. It prints AES encode counts, string inequality, decoded-payload equality, nextPage aliasing endCursor, default-codec string equality, and stash write counts. No sockets.
