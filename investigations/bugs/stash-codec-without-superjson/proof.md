# Proof: stash-codec-without-superjson

Experiments ran in a scratch worktree or under /tmp. Nothing in this phase is applied to src/ or test/.

## Approach

Ran the sqlite-free vitest reproduction that passes bare stashCodec as cursorCodec and expects paginate to resolve. Recorded the rejection; did not edit the library or the test.

## Commands

### Command 1

```
cd /home/luke/projects/open_source/kysely-cursor && pnpm exec vitest run test/reproductions/cursor-tokens.test.ts -t "stashCodec used as cursorCodec round-trips a page"
```

- Exit code: 1

```
FAIL test/reproductions/cursor-tokens.test.ts > cursor token reproductions > stashCodec used as cursorCodec round-trips a page
AssertionError: promise rejected "Error: Failed to paginate { code: 'U…' }" instead of resolving
Caused by: Error: Failed to paginate
Serialized Error: { code: 'UNEXPECTED_ERROR' }
Caused by: TypeError: stash received object
 ❯ Object.set test/reproductions/cursor-tokens.test.ts:197:46
 ❯ Object.encode src/codec/stash.ts:27:17
 ❯ resolvePageTokens src/cursor.ts:105:49
 ❯ paginate src/paginator.ts:52:66
Tests  1 failed | 10 skipped (11)
```


## Proved

Bare stashCodec as cursorCodec does not store a page token. paginate rejects (exit 1) with PaginationError 'Failed to paginate' and code UNEXPECTED_ERROR, caused by TypeError 'stash received object' from Stash.set via stashCodec.encode (src/codec/stash.ts:27) and resolvePageTokens (src/cursor.ts:105). The reproduction that wants the bare codec to succeed stays red. README.md still shows the commented bare stashCodec example.

## Disproved

The reproduction's expectation that paginate with bare stashCodec resolves a page is false.

## Not tested

Not recorded.

## Prototype

Not recorded.
