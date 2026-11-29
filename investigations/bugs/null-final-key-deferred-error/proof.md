# Proof: null-final-key-deferred-error

Experiments ran in a scratch worktree or under /tmp. Nothing in this phase is applied to src/ or test/.

## Approach

Ran the named in-memory vitest case from the main repo. It expects the first paginate to reject and instead resolves with a cursor. A /tmp script importing dist then decoded that cursor, applied it, and checked over-fetch and prev.

## Commands

### Command 1

```
cd /home/luke/projects/open_source/kysely-cursor && pnpm exec vitest run test/reproductions/cursor-tokens.test.ts -t "rejects a page whose final sort key is null"
```

- Exit code: 1

```
FAIL test/reproductions/cursor-tokens.test.ts > cursor token reproductions > rejects a page whose final sort key is null
AssertionError: promise resolved "{ …(7) }" instead of rejecting
+ "endCursor": "eyJqc29uIjp7InYiOjEsInNpZyI6IjdlZmIwNWZhIiwiayI6eyJuYW1lIjoiYSIsImlkIjpudWxsfX19"
+ "hasNextPage": false
+ "items": [{"id": null, "name": "a"}]
+ "nextPage": undefined
+ "startCursor": "eyJqc29uIjp7InYiOjEsInNpZyI6IjdlZmIwNWZhIiwiayI6eyJuYW1lIjoiYSIsImlkIjpudWxsfX19"
```

### Command 2

```
node /tmp/null-final-key-deferred-error-proof.mjs
```

- Exit code: 0

```
{"firstOk":true,"endK":{"name":"a","id":null},"nextPageWhenNotOverFetched":null,"second":{"threw":true,"isPaginationError":true,"code":"INVALID_TOKEN","message":"Pagination cursor has null value for final sort \"id\""},"overFetchedNextEqualsEnd":true,"overK":{"name":"a","id":null},"overHasNextPage":true,"reversedNextEqualsEnd":true,"reversedK":{"name":"z","id":null},"reversedHasNextPage":true}
```


## Proved

The paginate that reads a null final sort does not throw. endCursor payload k is {name:a, id:null}. With one row and limit 10, nextPage is omitted. Over-fetch and a prev seek both set nextPage to that token. The next paginate throws PaginationError INVALID_TOKEN: Pagination cursor has null value for final sort "id". Vitest exit 1 is the reproduction disagreeing with current code.

## Disproved

Not recorded.

## Not tested

Did not typecheck SortSet's non-null final key. No test-d case exists, and project-wide tsc was not run. Runtime proof uses as any, matching the reproduction. No database.

## Prototype

/tmp/null-final-key-deferred-error-proof.mjs imports dist/index.js. Fake query builder, no sockets. Prints decoded k, the second-request INVALID_TOKEN, and nextPage for over-fetch and prev.
