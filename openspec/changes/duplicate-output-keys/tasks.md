# Tasks

## 1. Reject repeated output names

- [x] 1.1 Throw `INVALID_SORT` from `assertLimitSorts` when two sorts share a resolved output name, before a query. Retarget `test/reproductions/sql-clauses.test.ts` (`visits every row when two sort keys share an output name`) to expect that error and not ids `[10, 11, 1]`. Verify with vitest on `test/reproductions/sql-clauses.test.ts` filtered to that test, not `pnpm test`.
- [x] 1.2 Note duplicate output names on the README `INVALID_SORT` row. Verify the row text names duplicate output names and does not cite a digest.

## 2. Hash the source column when an alias is set

- [x] 2.1 In `sortSignature`, when an output alias is set, include the source column and the alias in the preimage and still slice to eight hex digits. Leave no-alias preimages unchanged. In `test/reproductions/sql-clauses.test.ts`, assert that two sorts with the same output alias but different source columns do not share a signature. Do not hardcode a digest. Verify with vitest on `test/reproductions/sql-clauses.test.ts`, not `pnpm test`.
- [x] 2.2 Confirm `test/reproductions/cursor-tokens.test.ts` (`sort signature changes when the column changes and the output name does not`) passes for the same inequality. Verify with vitest on that file filtered to that test, not `pnpm test`.
