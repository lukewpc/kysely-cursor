# Proof: nulls-emulation

Experiments ran in a scratch worktree or under /tmp. Nothing in this phase is applied to src/ or test/.

## Approach

Compiled applySort and keyset WHERE with DummyDriver (no sockets) and walked one in-memory SQLite page backward. Sketched CASE/IIF order keys in /tmp/nulls-emulation-proof.mjs without editing src. Ran the existing SQLite explicit-nulls tests.

## Commands

### Command 1

```
node /tmp/nulls-emulation-proof.mjs
```

- Exit code: 0

```
PASS prev applySort flipped asc/last to desc/first — select "id", "rating" from "users" order by "users"."rating" desc nulls first, "users"."id" desc
sketch mysql nulls last select `id` from `users` order by (name is null) asc, `name` asc, `id` asc
sketch mssql IIF nulls last select "id" from "users" order by iif(name is null, 1, 0) asc, "name" asc, "id" asc
sketch mssql CASE inverted nulls first select "id" from "users" order by case when "name" is null then 1 else 0 end desc, "name" desc, "id" desc
ALL CHECKS PASSED
```

### Command 2

```
cd /home/luke/projects/open_source/kysely-cursor && pnpm exec vitest run test/dialect/sqlite.test.ts -t "explicit"
```

- Exit code: 0

```
✓ test/dialect/sqlite.test.ts (29 tests | 27 skipped) 12ms

 Test Files  1 passed (1)
      Tests  2 passed | 27 skipped (29)
   Duration  269ms
```


## Proved

MySQL and SQL Server set supportsNullSortDirective false (ASC default first). applySort with nulls throws INVALID_SORT "This dialect does not support nulls first/last" and emits no IS NULL or IIF. Postgres compiles nulls last; SQLite compiles nulls first. The predicate adds rating is null for nulls last and omits it for nulls first. A prev page flipped asc/last to desc/first and replayed ids 2,3. SQLite explicit-nulls tests passed (2) when the flag is true.

## Disproved

Not recorded.

## Not tested

MySQL and SQL Server shared tests were not run; those files start database containers. The it.skip of the explicit-nulls backward walk when the flag is false was not executed under vitest. The throw that test expects was reproduced by applySort. No index plan or bench.

## Prototype

/tmp/nulls-emulation-proof.mjs imports dist/index.js and does not change applySort. Sketch SQL only: MySQL order by (name is null) asc, name asc, id asc for nulls last; SQL Server order by iif(name is null, 1, 0) asc; inverted nulls first uses case when name is null then 1 else 0 end desc.
