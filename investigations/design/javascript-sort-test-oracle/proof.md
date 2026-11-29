# Proof: javascript-sort-test-oracle

Experiments ran in a scratch worktree or under /tmp. Nothing in this phase is applied to src/ or test/.

## Approach

Replayed compareRows with JavaScript < on an in-memory SQLite fixture and compiled applySort/applyLimit for the unlimited shared select, plus a prior LIMIT on SQL Server. No Docker.

## Commands

### Command 1

```
node /tmp/javascript-sort-test-oracle-proof.mjs
```

- Exit code: 0

```
fixture names JS< vs fr-collation same: true
probe JS<: Chloe < Chlof < Chloé
probe fr: Chloe < Chloé < Chlof
shared input sql: select "id", "name", "created_at", "rating", "active" from "users"
shared input has limit: false
shared input has order by: false
paginate-shaped sql: select ... order by "users"."rating" asc, "users"."id" asc limit ?
js oracle ids: 1,4,7,10,13,5,11,3,8,2,15,9,12,14,6
engine order ids: 1,4,7,10,13,5,11,3,8,2,15,9,12,14,6
oracle matches engine on fixture: true
mssql shared-shape sql: select top(6) "id" from "users" order by "users"."id" asc
mssql prior-limit sql: select top(6) "id" from "users" order by "users"."id" asc limit @1
prior sql has top and limit: true
```

### Command 2

```
rg -n --glob '*.ts' 'compile\(|toMatchInlineSnapshot|\.limit\(' test/dialect; echo "rg_exit:$?"
```

- Exit code: 0

```
rg_exit:1
```


## Proved

Unlimited shared select has no ORDER BY or LIMIT. JS < plus nulls-first ids match SQLite applySort+applyLimit: 1,4,7,10,13,5,11,3,8,2,15,9,12,14,6. Fixture names agree under < and fr localeCompare; Chloe/Chlof/Chloé does not (JS puts Chlof before Chloé because f=102 < é=233). MSSQL shared shape is select top(6) ... order by; a prior .limit(10) compiles to select top(6) ... limit @1. No compile(), snapshot, or .limit( in test/dialect.

## Disproved

Not recorded.

## Not tested

Did not run the dialect vitest walks or a SQL Server container. MSSQL evidence is compile() only.

## Prototype

Script /tmp/javascript-sort-test-oracle-proof.mjs imports dist/index.js, loads the 15-name fixture in better-sqlite3, sorts with a compareRows clone, and compile()s Sqlite and Mssql applySort/applyLimit with and without a prior limit. No sockets.
