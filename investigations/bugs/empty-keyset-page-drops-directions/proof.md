# Proof: empty-keyset-page-drops-directions

Experiments ran in a scratch worktree or under /tmp. Nothing in this phase is applied to src/ or test/.

## Approach

Ran the two empty-keyset reproductions and the offset-past-end test with vitest (in-memory builders, no database), then printed the full page objects from dist via a /tmp script.

## Commands

### Command 1

```
cd /home/luke/projects/open_source/kysely-cursor && pnpm exec vitest run test/reproductions/cursor-tokens.test.ts -t "an empty next seek reports hasPrevPage|an empty prev seek reports hasNextPage"
```

- Exit code: 1

```
FAIL an empty next seek reports hasPrevPage
AssertionError: expected false to be true
- true
+ false
 ❯ test/reproductions/cursor-tokens.test.ts:146:30
    145|     expect(next.items).toEqual([])
    146|     expect(next.hasPrevPage).toBe(true)
FAIL an empty prev seek reports hasNextPage
AssertionError: expected false to be true
 ❯ test/reproductions/cursor-tokens.test.ts:162:30
    161|     expect(prev.items).toEqual([])
    162|     expect(prev.hasNextPage).toBe(true)
Test Files  1 failed (1)
Tests  2 failed | 9 skipped (11)
```

### Command 2

```
cd /home/luke/projects/open_source/kysely-cursor && pnpm exec vitest run test/pagination.test.ts -t "marks hasPrevPage when offset is past the end with no rows"
```

- Exit code: 0

```
✓ test/pagination.test.ts (26 tests | 25 skipped) 3ms
 Test Files  1 passed (1)
      Tests  1 passed | 25 skipped (26)
```

### Command 3

```
node /tmp/empty-keyset-page-drops-directions-proof.mjs
```

- Exit code: 0

```
{"next":{"items":[],"startCursor":null,"endCursor":null,"prevPage":null,"nextPage":null,"hasPrevPage":false,"hasNextPage":false},"prev":{"items":[],"startCursor":null,"endCursor":null,"prevPage":null,"nextPage":null,"hasPrevPage":false,"hasNextPage":false},"offset":{"items":[],"startCursor":null,"endCursor":null,"prevPage":null,"nextPage":null,"hasPrevPage":true,"hasNextPage":false}}
```


## Proved

Empty next seek: items [] and hasPrevPage false (reproduction expected true at cursor-tokens.test.ts:146). Empty prev seek: items [] and hasNextPage false (line 162). Script print: both pages have startCursor, endCursor, prevPage, and nextPage null and both flags false. Offset 100 with no rows passes: hasPrevPage true, hasNextPage false, prevPage and nextPage undefined. Keyset flags stay false; only empty offset > 0 forces hasPrevPage and still mints no token.

## Disproved

Not recorded.

## Not tested

Not recorded.

## Prototype

/tmp/empty-keyset-page-drops-directions-proof.mjs imports dist paginate and SqlitePaginationDialect, replays the reproduction sequence (one row, then empty) for next and prev, plus offset 100, and prints the page shapes. No sockets.
