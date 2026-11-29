# Proof: compiled-sql-snapshots

Experiments ran in a scratch worktree or under /tmp. Nothing in this phase is applied to src/ or test/.

## Approach

Read keyset.ts, mysql.ts, mssql.ts, and mssql-clauses.test.ts, then compiled the same way that test does: Kysely compile() with no connection. Printed row-compare, portable OR, null-safe, and SQL Server TOP/FETCH SQL. Ran the existing two substring tests, which fail.

## Commands

### Command 1

```
node /tmp/compiled-sql-snapshots-proof.mjs
```

- Exit code: 0

```
--- prev
select "created_at", "id" from "posts" where ("created_at", "id") > ($1, $2) order by "created_at" asc, "id" asc limit $3
params ["2020-01-01",10,3]
--- mssql leftover limit
select top(6) "id" from "users" order by "users"."id" asc limit @1
--- mssql leftover offset
select top(6) "id" from "users" order by "users"."id" asc offset @1 rows
--- mssql offset cursor
select "id" from "users" order by "users"."id" asc offset @1 rows fetch next @2 rows only
```

### Command 2

```
cd /home/luke/projects/open_source/kysely-cursor && pnpm exec vitest run test/reproductions/mssql-clauses.test.ts
```

- Exit code: 1

```
FAIL  test/reproductions/mssql-clauses.test.ts > SQL Server clause reproductions > keyset SQL Server queries do not keep a previous LIMIT
AssertionError: expected 'select top(6) "id" from "users" order…' not to contain 'limit'
Received: "select top(6) \"id\" from \"users\" order by \"users\".\"id\" asc limit @1"
FAIL  test/reproductions/mssql-clauses.test.ts > SQL Server clause reproductions > keyset SQL Server queries do not keep a previous OFFSET
AssertionError: expected 'select top(6) "id" from "users" order…' not to contain 'offset'
Received: "select top(6) \"id\" from \"users\" order by \"users\".\"id\" asc offset @1 rows"
Test Files  1 failed (1)
     Tests  2 failed (2)
```


## Proved

Snapshots are absent (no test/compiled-sql.test.ts, no test .snap). Postgres notNull desc: ("created_at", "id") < ($1, $2), operator not a parameter. portable: plain OR, no row constructor. Nullable key: is not null tree. MySQL notNull:true still has is null. Prev flips to > and asc. MSSQL applyLimit keeps a prior limit: top(6) plus limit @1, or offset @1 rows; offset cursor is fetch next and no top. The two named tests only check top( vs leftover limit/offset and fail with no connection.

## Disproved

Not recorded.

## Not tested

Not recorded.

## Prototype

Prototype /tmp/compiled-sql-snapshots-proof.mjs imports /home/luke/projects/open_source/kysely-cursor/dist/index.js. It builds Postgres, MySQL, SQLite, and SQL Server compilers with dummy or throwing drivers, calls applySort/applyLimit/applyCursor/compile, and prints SQL. No sockets, no .snap file, no repo edit.
