# Proof: preexisting-order-limit-offset

Experiments ran in a scratch worktree or under /tmp. Nothing in this phase is applied to src/ or test/.

## Approach

Preferred existing tests, no database server. Corepack rejected pnpm exec (signature key mismatch), so vitest was run from node_modules/.bin in /home/luke/projects/open_source/kysely-cursor. Filtered sql-clauses to the orderBy and offset cases; ran all of mssql-clauses (compile-only applyLimit).

## Commands

### Command 1

```
cd /home/luke/projects/open_source/kysely-cursor && ./node_modules/.bin/vitest run test/reproductions/sql-clauses.test.ts -t "already has orderBy|already has offset"
```

- Exit code: 1

```
× walks rows in sort order when the query already has orderBy
AssertionError: expected [ 2, 1 ] to deeply equal [ 4, 3, 2, 1 ]
× starts at the first row when the query already has offset
AssertionError: expected [ 2, 3 ] to deeply equal [ 1, 2 ]
Tests  2 failed | 2 skipped (4)
```

### Command 2

```
cd /home/luke/projects/open_source/kysely-cursor && ./node_modules/.bin/vitest run test/reproductions/mssql-clauses.test.ts
```

- Exit code: 1

```
× keyset SQL Server queries do not keep a previous LIMIT
Expected: "limit"
Received: "select top(6) \"id\" from \"users\" order by \"users\".\"id\" asc limit @1"
× keyset SQL Server queries do not keep a previous OFFSET
Received: "select top(6) \"id\" from \"users\" order by \"users\".\"id\" asc offset @1 rows"
Tests  2 failed (2)
```


## Proved

SQLite orderBy walk is [2, 1], not sorts order [4, 3, 2, 1]; offset(1) starts at [2, 3], not [1, 2] (exit 1). SQL Server keyset applyLimit keeps prior clauses: `select top(6) "id" from "users" order by "users"."id" asc limit @1` and `... asc offset @1 rows` (exit 1). mssql-clauses calls applyLimit directly, so clearing only inside paginate would not turn those green.

## Disproved

Not recorded.

## Not tested

Not recorded.

## Prototype

Not recorded.
