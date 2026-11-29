# Tasks

## 1. Export defineSorts

- [ ] 1.1 Add `defineSorts` in `src/sorting.ts` as `<const S>(sorts: S) => sorts` and export it from `src/index.ts`. Verify with `pnpm typecheck` (`tsc -p tsconfig.json --noEmit`). Do not use `pnpm test`. Success is no diagnostic in `src/sorting.ts` or `src/index.ts`.
- [ ] 1.2 In `test/pagination.test-d.ts`, assert a list from `defineSorts` keeps `dir` as `'desc'` and `notNull` as `true`, and that `paginate` still rejects a nullable final column. Verify with `pnpm typecheck`. Do not use `pnpm test`. Success is no diagnostic in `test/pagination.test-d.ts`.

## 2. README spelling

- [ ] 2.1 In README Quick start and Sorts, replace the `as const` sort lists with `defineSorts` and leave no second sort-list spelling. Verify by reading those two sections: both use `defineSorts`, and README has no `as const` sort list.
