# Proof: nulls-first-last-mysql-mssql

Experiments ran in a scratch worktree or under /tmp. Nothing in this phase is applied to src/ or test/.

## Approach

Compiled MySQL, SQL Server, and SQLite with Kysely DummyDriver and no sockets. applySort was called for explicit and omitted nulls, then paginate with next and prev tokens recorded whether applyCursor ran.

## Commands

### Command 1

```
cd /home/luke/projects/open_source/kysely-cursor && node /tmp/nulls-first-last-mysql-mssql-proof.mjs
```

- Exit code: 0

```
THROW mysql first {"ok":false,"name":"PaginationError","code":"INVALID_SORT","message":"This dialect does not support nulls first/last","isPaginationError":true}
THROW mssql last {"ok":false,"name":"PaginationError","code":"INVALID_SORT","message":"This dialect does not support nulls first/last","isPaginationError":true}
OMIT mysql select `rating`, `id` from `users` order by `users`.`rating` asc, `users`.`id` asc
PAGINATE prev explicit {"cursorCalled":false,"seen":[{"dir":"desc","nulls":"first"},{"dir":"desc","nulls":null}],"error":{"code":"INVALID_SORT","message":"This dialect does not support nulls first/last","isPaginationError":true}}
PROVED explicit nulls throw INVALID_SORT before applyCursor; predicate handles first and last; no CASE/IIF
```


## Proved

MySQL and SQL Server set supportsNullSortDirective false and defaultNullsSortAsc first. Explicit nulls both throw INVALID_SORT ('This dialect does not support nulls first/last') in applySort. paginate does not call applyCursor: next keeps asc/last; prev invertSorts to desc/first, then the same throw. Omitted nulls are plain ORDER BY with no NULLS, CASE, or IIF, and prev reaches applyCursor with nulls unset. The predicate matches omitted ASC to explicit first and omitted DESC to explicit last.

## Disproved

Not recorded.

## Not tested

Shared MySQL and SQL Server dialect tests were not run; they open database containers. Rejection and SQL were compiled with DummyDriver.

## Prototype

/tmp/nulls-first-last-mysql-mssql-proof.mjs imports dist/index.js plus Kysely DummyDriver compilers. It compiles applySort, subclasses MysqlPaginationDialect to record inverted sorts and applyCursor, and compiles emitKeysetPredicate for first, last, and omitted nulls.
