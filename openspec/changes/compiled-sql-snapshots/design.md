# Design

## Context

See proposal.md for why. `selectKeysetStrategy` in `src/keyset.ts` returns `row_compare`, `plain_or`, or `null_safe_or`. Multi-column row compare puts `<` or `>` through `sql.raw` (`src/keyset.ts` `buildRowComparePredicate`). MySQL sets `supportsRowValueCompare` and `supportsPlainOrKeyset` false (`src/dialect/mysql.ts`), so `notNull: true` still takes the null-safe tree. `MssqlPaginationDialect.applyLimit` uses `top` unless the cursor type is `offset`, then `fetch`, and does not call `clearLimit` or `clearOffset` (`src/dialect/mssql.ts`). `test/reproductions/mssql-clauses.test.ts` compiles with a throwing `connectionFactory` and only checks `top(` against a leftover `limit` or `offset`.

## Goals / Non-Goals

**Goals:**

- One compile-only test file, `test/compiled-sql.test.ts`, with inline full SQL strings for the five cases below.
- Builders that have no prior `limit` or `offset`, so a later `clearLimit` / `clearOffset` does not change these strings.

**Non-Goals:**

- No `.snap` files. No public compile helper. No regex match.
- Do not recast `test/reproductions/mssql-clauses.test.ts` as a snapshot.
- Do not clear limit or offset inside `applyLimit`.
- Do not move MySQL `notNull` off the null-safe tree. Do not bind the row-compare operator.
- Do not edit `src/`. `javascript-sort-test-oracle` must not add another snapshot file.

## Decisions

### File

`test/compiled-sql.test.ts` is the only snapshot file this change adds. One `it` per case. Expected SQL is a string in the test, compared to `compiled.sql`.

Compile the way `test/reproductions/mssql-clauses.test.ts` does: build a `Kysely` instance, call dialect `applySort` / `applyLimit` / `applyOffset` / `applyCursor`, then `compile()`. Never `execute()`. SQL Server uses a tedious `connectionFactory` that throws. Postgres and MySQL use a dummy driver object and must not open a socket. Do not add a shared helper on the public API.

Pin the suite name or a file comment to the peer floor `kysely >=0.28.6`, and record the test range `^0.29.4` (resolved `0.29.4`) in that same comment. On a compiler bump, update the inline strings. Do not loosen the assertion.

Call the dialect methods directly. Do not call `paginate` (it executes). For prev, pass already-inverted sorts, matching `invertSorts` in `src/paginator.ts` (`desc` becomes `asc`, and an explicit `nulls` flips).

### Why clean builders

`applyLimit` does not remove a limit or offset already on the query, and Kysely still emits that leftover clause (`top(n)` plus `limit`, or `top(n)` plus `offset`). These snapshots must start from `selectFrom(...).select(...)` with no `limit` and no `offset`. A later clear inside `applyLimit` is then a no-op against this file. The leftover-clause failures stay in `test/reproductions/mssql-clauses.test.ts`.

### SQL cases

All five use multi-column sorts where a tuple or a tree is the point. Single-column row compare skips the tuple (`src/keyset.ts`), so it does not count as the row-compare case.

1. **Row compare.** Postgres (`supportsRowValueCompare: true`), `notNull: true` on every leading key, uniform direction, `keysetStrategy` left at `auto`. Multi-column `buildRowComparePredicate` emits `("created_at", "id") < ($1, $2)` for `desc`, or `>` for `asc`. The operator is `sql.raw`, so the SQL must contain `<` or `>` and must not bind that operator as a parameter. No `is null`.

2. **Plain OR.** Same non-null uniform sorts on Postgres with `keysetStrategy: 'portable'`, which skips row compare (`selectKeysetStrategy`). `buildPlainOrPredicate` emits `or` of a comparison and an equality tie. The SQL has no row constructor and no `is null`.

3. **Null-safe tree.** Two builders, one case:
   - Postgres, leading key without `notNull: true`, so `classifyKeyset` returns `null_safe` and emission stays `null_safe_or`. `buildCursorPredicateRecursive` emits `is null` / `is not null`. No row constructor.
   - MySQL, `notNull: true`, still `null_safe_or` because both capability flags are false. The SQL still contains `is null`. Do not change `src/dialect/mysql.ts`. MySQL placeholders are `?`, not `$1`.

4. **Prev-page inversion.** Postgres row compare whose requested sorts are uniform `desc`. The test applies the inverted sorts (`asc`) to `applySort` and `applyCursor` with cursor type `prev`. Order by is `asc`. The comparison is `>` (the inverse of the forward `<`). `applyLimit` on the base dialect is `limit`, not `top`. A proof compile of this shape was `where ("created_at", "id") > ($1, $2) order by "created_at" asc, "id" asc` plus `limit`. Recompile and paste the full string; do not hand-edit it.

5. **SQL Server TOP versus OFFSET/FETCH.** Clean builders only. Two `it`s under this case:
   - Keyset (`applyLimit(..., 'next')` or `'prev'`): `top(n)` and the compiled SQL does not contain `limit`.
   - Offset cursor: `applyLimit(..., 'offset')` then `applyOffset`. That is `fetch`, so the SQL is `offset ... rows fetch next ... rows only` and does not contain `top`. A proof compile of a clean offset cursor was `offset @1 rows fetch next @2 rows only`. Recompile and paste the full string.
   - Do not start from `.limit()` or `.offset()` on the builder. Do not assert the leftover `limit @1` / `offset @1 rows` strings from the clause reproductions.

## Risks / Trade-offs

- [Kysely quoting and placeholders freeze at peer `>=0.28.6`, tests on `^0.29.4` / installed `0.29.4`] → Update the inline SQL when the compiler bump changes them. Do not switch the match to a regex.
- [Clean-builder TOP does not cover a leftover LIMIT] → Leave that to `test/reproductions/mssql-clauses.test.ts`.
- [A one-column sort hides the tuple] → Require two columns for row compare and plain OR.

## Migration Plan

None. Test-only. No runtime deploy. Rollback is deleting `test/compiled-sql.test.ts`.
