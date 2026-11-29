# Tasks

## 1. Nullable engine id list

- [x] 1.1 In `test/dialect/shared.ts` only, change `respects ${dialectName} NULLS behavior and paginates with NULLs` so the full-page expected ids come from executing `baseBuilder().orderBy('rating', 'asc').orderBy('id', 'asc')`, or from a helper in that same file which that walk calls. Do not call `compareRows` or `applySort` for that list. Do not hardcode ids. Do not set `NULLS FIRST` or `NULLS LAST` on that query. Verify by reading the walk: expected ids are the executed rows' ids.

- [x] 1.2 Leave `compareRows` in `test/dialect/shared.ts` and comment that it records JavaScript `<` and dialect null rules, not the library order contract. Do not edit `src/`. Do not clear limit or offset. Do not add a snapshot file and do not create or edit `test/compiled-sql.test.ts`. Verify by confirming the diff is only `test/dialect/shared.ts`.

## 2. SQLite check

- [x] 2.1 Run `pnpm exec vitest run test/dialect/sqlite.test.ts`. That file is the shared-test entry that already uses in-memory `better-sqlite3` and does not start Docker. Do not run `pnpm test`. Do not require Docker for `test/dialect/postgres.test.ts`, `test/dialect/mysql.test.ts`, or `test/dialect/mssql.test.ts`. Pass means the nullable walk's paged ids equal that engine `ORDER BY`.
