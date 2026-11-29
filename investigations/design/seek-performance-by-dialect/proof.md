# Proof: seek-performance-by-dialect

Experiments ran in a scratch worktree or under /tmp. Nothing in this phase is applied to src/ or test/.

## Approach

Compiled auto keyset SQL for the MSSQL and MySQL pagination dialects with Kysely DummyDriver (no sockets) and cross-checked bench/baseline/results.json against summary.md. Also ran the three locking keyset unit tests.

## Commands

### Command 1

```
cd /home/luke/projects/open_source/kysely-cursor && node /tmp/seek-performance-by-dialect-proof.mjs
```

- Exit code: 0

```
MSSQL select "created_at", "id" from "users" where ("users"."created_at" < @1 or ("users"."created_at" = @2 and "users"."id" < @3))
MYSQL select `created_at`, `id` from `users` where ((`users`.`created_at` is not null and `users`.`created_at` < ?) or (`users`.`created_at` is not null and `users`.`created_at` = ? and ((`users`.`id` is not null and `users`.`id` < ?) or `users`.`id` is null)) or `users`.`created_at` is null)
OK mssql cursor rounds to 2.07, 2.50, 5.86
OK depth 500 offset 25.5ms speedup 4.35
OK depth 0 cursor slower than offset: mssql 0.88, mysql 0.79, postgres 0.80, sqlite 0.69
WALK postgres cursorMean=13.58 offsetMean=12.14 speedup=0.89
WALK sqlite cursorMean=4.85 offsetMean=3.53 speedup=0.73
OK 25-page walk loses to offset on postgres and sqlite
```

### Command 2

```
cd /home/luke/projects/open_source/kysely-cursor && pnpm exec vitest run test/keyset.test.ts -t "mssql never row_compare|mysql stays on null_safe_or even for simple_non_null|emits classic multi-column OR without null guards \(DESC\)" --reporter=verbose
```

- Exit code: 0

```
✓ test/keyset.test.ts > selectKeysetStrategy > mssql never row_compare 1ms
✓ test/keyset.test.ts > selectKeysetStrategy > mysql stays on null_safe_or even for simple_non_null 0ms
✓ test/keyset.test.ts > buildPlainOrPredicate > emits classic multi-column OR without null guards (DESC) 1ms
Test Files  1 passed (1)
Tests  3 passed | 20 skipped (23)
```


## Proved

notNull:true SQL Server auto SQL is plain OR (created_at < @1 or (created_at = @2 and id < @3)), with no row compare and no UNION ALL. MySQL supportsPlainOrKeyset=false, so the same sorts stay null-safe OR (is not null/is null). Stored mssql cursor means are 2.0659, 2.5008, 5.8611 ms (2.07, 2.50, 5.86); depth 500 offset 25.50 ms, speedup 4.35. Depth 0 is slower than offset on every dialect. Walk=25 loses on postgres (0.89×) and sqlite (0.73×). The three keyset unit tests passed.

## Disproved

Not recorded.

## Not tested

No SQL Server EXPLAIN was run or stored, so the claim that plain OR is not a pure (created_at, id) range seek stays an inference from the SQL and the 2.07→5.86ms growth. Timings were read from the committed baseline, not re-benched. No database container was started.

## Prototype

/tmp/seek-performance-by-dialect-proof.mjs imports dist/index.js and compiles auto keyset SQL for MssqlPaginationDialect and MysqlPaginationDialect via DummyDriver plus the mssql/mysql compilers. It also checks results.json against summary.md. Exit 0.
