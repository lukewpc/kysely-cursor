# Proof: nullable-key-forces-null-safe-predicate

Experiments ran in a scratch worktree or under /tmp. Nothing in this phase is applied to src/ or test/.

## Approach

Compiled a middle-nullable seek and the all-notNull Postgres and MySQL contrasts with node against dist/index.js (DummyDriver, no sockets), and ran the existing keyset classify/strategy tests.

## Commands

### Command 1

```
node /tmp/nullable-key-forces-null-safe-predicate-proof.mjs
```

- Exit code: 0

```
CASE pg_middle_omits_notNull
select "created_at", "status", "id" from "feed" where (("created_at" is not null and "created_at" < $1) or ("created_at" is not null and "created_at" = $2 and (("status" is not null and "status" > $3) or ("status" is not null and "status" = $4 and ("id" is not null and "id" < $5)) or "status" is null)))
PARAMS ["2024-01-01T00:00:00.000Z","2024-01-01T00:00:00.000Z","open","open",10]
PROOF middle_prefix_is_not_null=yes middle_row_tuple=no pg_all_notNull_row_tuple=yes mysql_all_notNull_is_not_null=yes mysql_row_tuple=no
```

### Command 2

```
cd /home/luke/projects/open_source/kysely-cursor && pnpm exec vitest run test/keyset.test.ts -t "defaults leading sorts to null_safe|forces null_safe when any sort|forces null_safe when a non-final|mysql stays on null_safe_or|uses null_safe path by default"
```

- Exit code: 0

```
 ✓ test/keyset.test.ts (23 tests | 18 skipped) 4ms

 Test Files  1 passed (1)
      Tests  5 passed | 18 skipped (23)
   Start at  10:34:29
   Duration  206ms (transform 40ms, setup 14ms, import 119ms, tests 4ms, environment 0ms)
```


## Proved

Middle status omitting notNull forces the full recursive OR, including the notNull prefix: "created_at" is not null and "created_at" < $1 OR "created_at" is not null and "created_at" = $2 AND the status/id null-safe OR. No row tuple. Explicit nulls and a null non-final cursor stay on that tree. Uniform all-notNull Postgres is ("created_at", "status", "id") < ($1, $2, $3). MySQL all-notNull still emits the IS NOT NULL OR. Five keyset tests passed.

## Disproved

Not recorded.

## Not tested

Not recorded.

## Prototype

/tmp/nullable-key-forces-null-safe-predicate-proof.mjs imports dist/index.js and compiles applyCursor SQL with Kysely DummyDriver plus Postgres and MySQL query compilers. No sockets.
