# Tasks

## 1. Inline compile snapshot

- [ ] 1.1 Add `test/compiled-sql.test.ts` only. Inline full SQL for row compare, plain OR, the null-safe tree (Postgres nullable leading key, and MySQL `notNull: true` still on that tree), prev-page inversion, and SQL Server TOP versus OFFSET/FETCH. Clean builders with no prior limit or offset. Throwing `connectionFactory` for SQL Server, then `compile()`, never `execute()`. No `.snap` file, no public compile helper, no edit to `src/` or `test/reproductions/mssql-clauses.test.ts`. Pin a test name or comment to kysely peer floor `>=0.28.6` and record test range `^0.29.4` (resolved `0.29.4`). Verify by reading the file: five cases, inline strings, peer pin, and no second snapshot file.

- [ ] 1.2 Run `pnpm exec vitest run test/compiled-sql.test.ts` and verify it passes. Do not run `pnpm test`.
