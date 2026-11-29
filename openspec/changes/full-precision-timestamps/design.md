# Design

## Context

See proposal.md for why. Quick start (`README.md` `#quick-start`) sorts a Date:

```ts
const sorts = [
  { col: 'posts.created_at', dir: 'desc', notNull: true },
  { col: 'posts.id', dir: 'desc' },
] as const
```

`SortItem` in `src/sorting.ts` has `dir`, `nulls`, `col`, `output`, and `notNull`. There is no `precision` field. `#sorts` documents `output` as the result-row field, defaulting to the last segment of `col` (`posts.created_at` → `created_at`). FAQ `#when-do-i-need-output` says to set `output` when that name differs. `applySort` in `src/dialect/base.ts` orders by `s.col`. `getSortOutput` / `resolveCursor` in `src/cursor.ts` store `item[output]` (or that default).

## Goals / Non-Goals

**Goals:**

- Show one caller snippet under `#quick-start` that selects a full-precision string and points the existing `output` field at it.
- Keep `col` as the timestamp column so `ORDER BY` stays on the timestamp.

**Non-Goals:**

- No `precision: 'text'`. No select rewrite. No codec or runtime change.
- Do not make `test/reproductions/timestamp-precision.test.ts` green. That Date walk stays red.
- Do not write the driver-drop warning or the `timestamp(3)` / `datetime2(3)` / `DATETIME(3)` alternative. Those paragraphs belong to `openspec/changes/submillisecond-timestamps`.

## Decisions

- Insert `### Full-precision string cursors` (anchor `#full-precision-string-cursors`) in the gap after the `#quick-start` fence and before the sentence `Use the same pattern with`. Do not edit the Date `sorts` block, the `#sorts` table, or the FAQ.
- Sibling contract: `submillisecond-timestamps` owns a different paragraph in that same gap (driver truncation, and `timestamp(3)` / `datetime2(3)` / `DATETIME(3)`). Apply order must not overwrite either paragraph. If this heading is missing, insert it in the gap after any sibling paragraph already there. If this heading exists, edit only its body. Never replace the sibling paragraph, and never replace the whole Quick start section.
- Snippet fields, matching `SortItemWithOutput` (`col` is the SQL expression, `output` is a key of the selected row):

```ts
import { sql } from 'kysely'

const query = db
  .selectFrom('posts')
  .select(['id', 'title'])
  .select(sql<string>`created_at::text`.as('created_at_key'))

const sorts = [
  { col: 'posts.created_at', dir: 'desc', notNull: true, output: 'created_at_key' },
  { col: 'posts.id', dir: 'desc' },
] as const
```

- `col: 'posts.created_at'` is what `applySort` orders by and what the seek compares. `output: 'created_at_key'` is what `getSortOutput` reads off the row. Do not put the cast in `col`, and do not set `output` to the Date field.
- Quick start uses `PostgresPaginationDialect`, so the cast is `created_at::text`. One sentence may say other dialects need their own text cast. Do not document those casts here, and do not mention fractional-second column types.
- One sentence may say not to parse the cursor string back into `Date`. SuperJSON already leaves strings alone.

## Risks / Trade-offs

- [Postgres `timestamptz::text` follows DateStyle, so the text is not one canonical format] → Say so next to the snippet. Do not add a library formatter.
- [A missing alias stores `undefined`] → The snippet must `.as('created_at_key')` and set `output` to that same name.
- [Ordering by the text alias can diverge from timestamp order] → `col` stays `posts.created_at`.
- [Apply of this change and `submillisecond-timestamps` both edit the quick-start gap] → Separate headings. Each apply edits only its own body.

## Migration Plan

Docs only. Existing Date tokens and the Date reproduction stay as they are. No rollback beyond reverting the README section.
