# Tasks

## 1. Qualified column type

- [x] 1.1 In `src/sorting.ts` only, stop `OptionallyQualifiedKey` from distributing over a joined table union so a qualified column is legal only with output. Keep single-table `K | table.K`. Exempt `any` via the existing `IsAny` check so `SortSet<any, …>` still accepts a qualified column. Do not change seek, cursor storage, `getSortOutput`, or add selection provenance. Verify by inspection: union `TB` yields only the bare key, and a single string `TB` still yields the bare key and `` `table.key` ``.
- [x] 1.2 Verify `test/reproductions/join-qualified-key.test-d.ts` (`does not treat authors.id as the result field id`) with `pnpm exec vitest run --typecheck.only --typecheck.enabled test/reproductions/join-qualified-key.test-d.ts`. Do not run `pnpm test`. Do not use `pnpm typecheck` (`tsc -p tsconfig.json --noEmit`): `vitest.config.ts` sets `test.include` to `./test/**/*.test.ts`, so this `.test-d.ts` file is typecheck-only, and Vitest typecheck include is `**/*.{test,spec}-d.?(c|m)[jt]s?(x)`. `tsconfig.build.json` sets `skipLibCheck`, so `tsc` does not check this declaration file.
