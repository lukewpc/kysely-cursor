# Proof: union-all-prefix-seeks

Experiments ran in a scratch worktree or under /tmp. Nothing in this phase is applied to src/ or test/.

## Approach

Compile-only DummyDriver script: print applyCursor SQL for MSSQL, MySQL, and Postgres next to the note's hand-written UNION ALL. No sockets, no src edits.

## Commands

### Command 1

```
node /tmp/union-all-prefix-seeks-proof.mjs
```

- Exit code: 0

```
CURRENT pg portable: select * from "posts" where ("created_at" < $1 or ("created_at" = $2 and "id" < $3)) order by "created_at" desc, "id" desc limit $4
HAND UNION ALL (not emitted by applyCursor):
SELECT * FROM (
  SELECT ... FROM posts WHERE created_at < @t ORDER BY created_at DESC, id DESC LIMIT @n
  UNION ALL
  SELECT ... FROM posts WHERE created_at = @t AND id < @i ORDER BY created_at DESC, id DESC LIMIT @n
) page
ORDER BY created_at DESC, id DESC
LIMIT @n
META mssql rowCompare=false plainOr=true mysql rowCompare=false plainOr=false
TYPE type KeysetStrategy = 'auto' | 'portable';
BASELINE mssql cursor depth=0=2.07ms depth=100=2.50ms depth=500=5.86ms
PASS where-only seeks; no UNION ALL; strategies auto|portable
```


## Proved

Compiled keyset SQL is one WHERE, never UNION ALL. MSSQL auto is plain OR plus TOP: created_at < @1 or (created_at = @2 and id < @3); runtime strategy union matches it. MySQL auto is null-safe OR (is not null / is null). Postgres auto is (created_at, id) < ($1, $2); portable is plain OR. KeysetStrategy is only auto | portable. MySQL disables plain OR and row compare; MSSQL enables plain OR and disables row compare. Baseline MSSQL cursor: 2.07ms, 2.50ms, 5.86ms at depth 0/100/500.

## Disproved

Not recorded.

## Not tested

No UNION ALL emitter exists, so its depth-500 or depth-2000 plan was not timed. Did not re-bench and did not start a database.

## Prototype

/tmp/union-all-prefix-seeks-proof.mjs imports dist/index.js and compiles applySort, applyLimit, and applyCursor with Kysely DummyDriver. It prints those SQLs beside the note's UNION ALL sketch and checks bench/baseline/results.json.
