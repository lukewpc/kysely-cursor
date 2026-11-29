# Tasks

## 1. Quick-start snippet

- [x] 1.1 Add `### Full-precision string cursors` in `README.md` under `#quick-start`, in the gap after the Date example fence and before `Use the same pattern with`. Use the design.md snippet: `sql<string>` cast `created_at::text` aliased `created_at_key`, with `col: 'posts.created_at'` and `output: 'created_at_key'`. If a `submillisecond-timestamps` paragraph is already in that gap, leave it unchanged and place this section beside it. Verify by reading the README: anchor text is present, the Date `sorts` block is unchanged, and this section does not contain `precision`, `timestamp(3)`, `datetime2(3)`, or `DATETIME(3)`.
- [x] 1.2 Confirm `test/reproductions/timestamp-precision.test.ts` still selects `created_at` as Date, expects ids `[1, 2]`, and has no `::text`. Do not edit that file, `src/`, or `docs/`. Do not run `pnpm test`. The check is the README snippet, not a green Date reproduction.
