# Tasks

## 1. Quick-start warning

- [x] 1.1 Under README heading `## Quick start`, after the dialect sentence and before the section `---`, add one paragraph: `pg`, `mysql2`, and `tedious` `Date` values drop sub-millisecond digits, so a Date sort can replay the boundary row, and the caller alternative is `timestamp(3)` / `datetime2(3)` / `DATETIME(3)`. Verify by reading `README.md`: that paragraph is present under `## Quick start`, the Date sort code block is unchanged, and the paragraph has no `output` string projection and no `precision: 'text'`. Not `pnpm test`.
- [x] 1.2 Leave the string-projection paragraph to change `full-precision-timestamps`. If that paragraph already sits beside this warning, do not edit or replace it. Verify by reading `README.md`: this warning and any string-projection paragraph are separate blocks, and this edit did not rewrite the other. Not `pnpm test`.

## 2. Date seek stays

- [x] 2.1 Do not edit `src/` or `test/reproductions/timestamp-precision.test.ts`. The implementation diff for this change is `README.md` only. Verify the diff has no `src/` paths. Do not run `pnpm test`. The Date-path reproduction stays red; it needs Docker Postgres and is not this change's check.
