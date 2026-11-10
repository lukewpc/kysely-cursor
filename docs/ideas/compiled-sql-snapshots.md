# Compiled SQL snapshots

**Kind:** Idea
**Related:** [JavaScript sort oracle](../design/javascript-sort-test-oracle.md), [existing clauses](../bugs/preexisting-order-limit-offset.md)

## Proposal

Assert the SQL string for each dialect and each emit kind. The behavioral suite is strong and slow. A snapshot catches a clause change without Docker.

Cases:

| Case                                   | Expected shape                                          |
| -------------------------------------- | ------------------------------------------------------- |
| Postgres, `notNull`, uniform direction | `(created_at, id) < ($1, $2)` and no `IS NULL`          |
| Postgres, nullable leading key         | `IS NULL` / `IS NOT NULL` tree                          |
| Postgres, `keysetStrategy: 'portable'` | plain `OR`, no row constructor                          |
| SQLite, same three                     | same predicates, SQLite placeholders                    |
| MySQL, `notNull: true`                 | still the null-safe tree                                |
| SQL Server keyset                      | `TOP (n)` and no `LIMIT`                                |
| SQL Server offset cursor               | `OFFSET ... ROWS FETCH NEXT ... ROWS ONLY` and no `TOP` |
| Previous page                          | directions flipped in `ORDER BY` and in the comparison  |

Build the queries with Kysely's compilers and `compile()`, the way `test/reproductions/mssql-clauses.test.ts` already does for the leftover `LIMIT`. No connection.

Store snapshots as strings in the test file, not as external `.snap` files, so review diffs show the SQL.

## Constraints

- Parameter placeholders differ (`$1`, `?`, `@1`). Snapshot per dialect.
- Identifier quoting differs. Freeze the compiler version in the test name (`kysely` peer floor) and update snapshots on a compiler bump rather than loosening the match to a regex that hides regressions.
- Row compare uses `sql.raw` for `<` or `>`. The snapshot is what proves that stays an operator and not a bound value.

## Test

One `it` per row of the table. The SQL Server `LIMIT` reproduction becomes a snapshot that fails until `clearLimit` lands, then the snapshot is the fixed SQL.
