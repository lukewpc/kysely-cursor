# Design

## Context

See proposal.md Why. `compareRows` in `test/dialect/shared.ts` (lines 67-94) places nulls with `effectiveNulls`, then compares with JavaScript `<` and `>`. `fetchAllPlainSorted` (lines 99-102) runs the unlimited `baseBuilder()` select, which has no `ORDER BY` and no `LIMIT`, and sorts that array in memory. `runSharedTests` is not its own vitest file. `test/dialect/sqlite.test.ts`, `postgres.test.ts`, `mysql.test.ts`, and `mssql.test.ts` each call it. `test/dialect` has no `compile()`, inline snapshot, or `.limit(`.

`applySort` in `src/dialect/base.ts` appends `orderBy` and adds `nullsFirst` or `nullsLast` only when the sort sets `nulls`. The nullable walk under test does not set `nulls`, so the engine default is what `paginate` runs. SQLite, MySQL, and SQL Server default nulls first on ascending. Postgres defaults nulls last.

## Goals / Non-Goals

**Goals:**

- One nullable expected-id list comes from an `ORDER BY` the test writes and the live engine executes.
- `compareRows` stops being the only oracle for that walk. It may remain as a comment on the JavaScript rules.
- SQL shape checks stay in the other change.

**Non-Goals:**

- No `src/` edit. No JavaScript collation contract. No `localeCompare` in `compareRows`. No `clearLimit` or `clearOffset`.
- No second snapshot file. No edit to `test/compiled-sql.test.ts`.
- Do not replace `fetchAllPlainSorted` on the other walks in this change.
- Do not hardcode the proof ids `1,4,7,10,13,5,11,3,8,2,15,9,12,14,6`. That list is SQLite nulls-first on this fixture. Postgres nulls-last would differ.

## Decisions

- The list belongs to the shared test `respects ${dialectName} NULLS behavior and paginates with NULLs` inside `runSharedTests` (`test/dialect/shared.ts`, the walk that starts at the rating-ascending sorts). Sorts are `users.rating` asc then `users.id` asc, with no explicit `nulls`. Today that walk sets `expected` from `fetchAllPlainSorted` and asserts the full paged id list against it. That is the one nullable expected-id list. The first-page null spot-check in the same test can stay. Other walks keep `fetchAllPlainSorted`.
- `compareRows` is the wrong oracle. It is a second implementation of null placement and direction. A predicate, `applySort`, and `compareRows` that share one mistaken rule agree, and the test passes. JavaScript `<` is also the wrong collation: on `Chloe` / `Chlof` / `Chloé`, code points put `Chlof` before `Chloé` because `f` (102) is less than `é` (233), while a French collation does the reverse. The rating fixture is mostly numbers, so the current ids match SQLite and hide that split. Building the expected list with `applySort` would test the code under test against itself.
- The test writes the order. From `baseBuilder()`, chain `orderBy('rating', 'asc')` then `orderBy('id', 'asc')` and `execute()`. A function in `test/dialect/shared.ts` that this walk calls is fine. No new file. Do not call `applySort`. Do not call `compareRows` for this list. Do not add a `NULLS FIRST` or `NULLS LAST` clause: this walk leaves `nulls` unset, and `applySort` then emits no nulls directive, so the engine default is the contract. `test/dialect/sqlite.test.ts` wraps `fetchAllPlainSorted` and `page` to coerce `active`. The new query uses `baseBuilder()`, which that wrapper does not replace, and the assertion compares ids only.
- SQL snapshots live in change `compiled-sql-snapshots`. That change owns the only `compile()` snapshot file, `test/compiled-sql.test.ts`, for row compare, plain OR, null-safe, previous-page inversion, and SQL Server TOP versus OFFSET/FETCH. This change does not add a snapshot file and does not edit `test/compiled-sql.test.ts`.
- The expected-id list needs a live engine. The suite already runs SQLite without Docker: `test/dialect/sqlite.test.ts` uses `better-sqlite3` `:memory:`. Postgres, MySQL, and SQL Server start Testcontainers. This change does not require those containers.

## Risks / Trade-offs

- [Engine default differs by dialect] → Query the connected database. Do not paste one id array. SQLite verification does not prove Postgres nulls-last. That is accepted: the same helper runs if those suites are started later, and this change does not require Docker.
- [Explicit `NULLS` on the test query] → Would disagree with `applySort` when `nulls` is omitted. Omit the clause.
- [Leaving `compareRows` on the other walks] → Those walks can still share a mistaken rule. Accepted. This change adds one engine list. Clause shape is the other change's snapshots.
- [`orderBy('rating')` is not `applySort`'s `users.rating`] → Same single-table column. The test owns the text. Do not route it through `applySort` to reuse the qualified name.
