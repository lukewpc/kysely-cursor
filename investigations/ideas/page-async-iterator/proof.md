# Proof: page-async-iterator

Experiments ran in a scratch worktree or under /tmp. Nothing in this phase is applied to src/ or test/.

## Approach

Read the idea note, Paginator, paginate, demoWalkAll, and walkCursor, then ran a /tmp sqlite script on dist that re-calls paginate until nextPage is absent and tries for-await on pages().

## Commands

### Command 1

```
node /tmp/page-async-iterator-proof.mjs
```

- Exit code: 0

```
  "walkSqls": [
    "select \"id\" from \"items\" order by \"items\".\"id\" asc limit ?",
    "select \"id\" from \"items\" where \"items\".\"id\" > ? order by \"items\".\"id\" asc limit ?",
    "select \"id\" from \"items\" where \"items\".\"id\" > ? order by \"items\".\"id\" asc limit ?",
    "select \"id\" from \"items\" where \"items\".\"id\" > ? order by \"items\".\"id\" asc limit ?"
  ],
  "rereadIds": [
    11,
    12,
    13,
    14
  ],
  "rereadSql": "select \"id\" from \"items\" where \"id\" > ? and \"items\".\"id\" > ? order by \"items\".\"id\" asc limit ?",
  "forAwait": "TypeError: paginator.pages(...) is not a function or its return value is not async iterable"
}
```


## Proved

dist createPaginator keys are only paginate and paginateWithEdges; pages is undefined. for-await of paginator.pages(...) throws TypeError. A limit-4 nextPage loop over sqlite ids 1-15 returns four pages, ids 1..15, and stops with hasNextPage false and nextPage null. applySort got the same query each page. A later paginate with where id > 10 compiled that predicate into the seek and returned 11-14, so each call re-reads the query. No AbortSignal or maxPages API.

## Disproved

Not recorded.

## Not tested

Did not run examples/postgres demoWalkAll or bench walkCursor (no Docker, no bench). Those sources were read: both re-call paginate and break when nextPage is absent.

## Prototype

/tmp/page-async-iterator-proof.mjs imports dist/index.js via the repo package, uses better-sqlite3 :memory:, walks nextPage by re-calling paginate, and prints SQL plus the pages() TypeError. It does not add pages().
