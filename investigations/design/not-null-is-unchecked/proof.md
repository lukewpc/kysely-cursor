# Proof: not-null-is-unchecked

Experiments ran in a scratch worktree or under /tmp. Nothing in this phase is applied to src/ or test/.

## Approach

Ran the SQLite notNull case in test/reproductions/sql-clauses.test.ts, then a /tmp script that compiles seek SQL with no sockets and walks in-memory SQLite. Did not edit the library.

## Commands

### Command 1

```
cd /home/luke/projects/open_source/kysely-cursor && pnpm exec vitest run test/reproductions/sql-clauses.test.ts -t "keeps null rows when notNull is set on a column that contains null"
```

- Exit code: 1

```
FAIL test/reproductions/sql-clauses.test.ts > SQL clause reproductions > keeps null rows when notNull is set on a column that contains null
AssertionError: expected [ 3, 1 ] to deeply equal [ 3, 1, 2 ]
- Expected
+ Received
  [
    3,
    1,
-   2,
  ]
```

### Command 2

```
cd /home/luke/projects/open_source/kysely-cursor && node /tmp/not-null-is-unchecked-proof.mjs
```

- Exit code: 0

```
walk [3,1]; page2 hasNextPage false; sql: select "id", "name" from "people" where ("people"."name", "people"."id") < (?, ?) order by "people"."name" desc, "people"."id" desc limit ?
sqlite_notNull: where ("people"."name", "people"."id") < (?, ?)
sqlite_omit, sqlite_null_cursor, sqlite_nulls_last, mysql_notNull: all include is null
reused_without_notNull: [1, 2]
dir_change: INVALID_TOKEN: Page token does not match sort order
```


## Proved

SQLite notNull walk is [3, 1], not [3, 1, 2]. Page 2 SQL is ("people"."name", "people"."id") < (?, ?) with hasNextPage false and no throw. Omitting notNull accepts the same token and returns [1, 2] via IS NULL SQL. A null cursor value and nulls:'last' also emit IS NULL. MySQL notNull: true still compiles the null-safe OR. A direction change is INVALID_TOKEN, so the signature omits notNull. Vitest exit 1 received [3, 1].

## Disproved

The reproduction expects [3, 1, 2] with the null row kept. The walk is [3, 1]. Keeping id 2 while notNull is set would ignore the flag. Omitting notNull already returns that row.

## Not tested

Did not run pagination.test-d.ts, so the TypeScript notNull: true restriction was not executed. No MySQL, Postgres, or SQL Server container; MySQL evidence is compiled SQL only.

## Prototype

/tmp/not-null-is-unchecked-proof.mjs imports dist/index.js, compiles seeks with Kysely DummyDriver (no sockets), and walks in-memory SQLite. Exit 0. Row compare drops the null; omitting notNull keeps it.
