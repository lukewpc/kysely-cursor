# Proof: hybrid-row-compare

Experiments ran in a scratch worktree or under /tmp. Nothing in this phase is applied to src/ or test/.

## Approach

Compiled the idea's notNull prefix plus a later nullable key through PostgresPaginationDialect.applyCursor using Kysely's DummyDriver and PostgresQueryCompiler, so the WHERE text is the proof and no database starts.

## Commands

### Command 1

```
cd /home/luke/projects/open_source/kysely-cursor && node /tmp/hybrid-row-compare-proof.mjs
```

- Exit code: 0

```
select "id" from "posts" where (("posts"."created_at" is not null and "posts"."created_at" < $1) or ("posts"."created_at" is not null and "posts"."created_at" = $2 and (("posts"."status" is not null and "posts"."status" > $3) or ("posts"."status" is not null and "posts"."status" = $4 and ("posts"."id" is not null and "posts"."id" < $5)) or "posts"."status" is null)))
PARAMS ["2024-01-15T00:00:00.000Z","2024-01-15T00:00:00.000Z","open","open",42]
PREFIX_IS_NOT_NULL true
STATUS_IS_NULL true
ROW_TUPLE false
HYBRID false
```


## Proved

With a non-null created_at prefix, a nullable status key, and id, Postgres emits one null-safe OR from index 0: created_at is compared only inside "is not null", status still has "is null", and there is no prefix row tuple. The idea's bare (created_at) < ($1) OR (created_at = $2 AND tail) is not produced.

## Disproved

Not recorded.

## Not tested

Not recorded.

## Prototype

/tmp/hybrid-row-compare-proof.mjs imports dist PostgresPaginationDialect and kysely's DummyDriver plus PostgresQueryCompiler. It compiles created_at DESC notNull, status ASC, id DESC with a non-null status cursor and prints the SQL plus PREFIX_IS_NOT_NULL and HYBRID. No socket.
