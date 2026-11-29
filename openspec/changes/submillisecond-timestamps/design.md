# Design

## Context

See proposal.md — Why. `resolveCursor` copies `item[getSortOutput]` with no cast (`src/cursor.ts:150-160`). The seek binds that value with `eb(col, cmp, value)` or `eb(col, '=', value)` (`src/keyset.ts:148-151`) or `sql.val` (`src/keyset.ts:193`). The only `sql.raw` on that path is the `<` / `>` operator (`src/keyset.ts:199`), not a cast. `src/` has no `::text` on the seek. README heading `## Quick start` (the fenced example at lines 43-75, dialect sentence at line 77) types `created_at` as `Date` and sorts `posts.created_at` with no precision warning. The doc can match the code: the Date seek is unchanged.

## Goals / Non-Goals

**Goals:**

- One README paragraph under `## Quick start` warning that `pg`, `mysql2`, and `tedious` `Date` values drop sub-millisecond digits, so a Date sort can replay the boundary row.
- In that same paragraph, the column-type alternative: `timestamp(3)` / `datetime2(3)` / `DATETIME(3)`.

**Non-Goals:**

- Do not change the Date seek, `resolveCursor`, SuperJSON, or any file under `src/`.
- Do not add `precision: 'text'`.
- Do not write the `output` string-projection snippet. That paragraph belongs to change `full-precision-timestamps`.
- Do not turn `test/reproductions/timestamp-precision.test.ts` green. It stays red. Do not run `pnpm test`.
- Do not remove `skip_specs: true` from `.openspec.yaml`. Do not add `specs/`.

## Decisions

**Anchor.** Heading `## Quick start` in `README.md`. Insert the paragraph after the sentence `Use the same pattern with MysqlPaginationDialect, MssqlPaginationDialect, or SqlitePaginationDialect.` (line 77) and before the `---` that closes the section (line 79). Not inside the code fence (lines 43-75). Not under `## Sorts`. That fence is the Date sort the quick start tells people to copy.

**Claims in this paragraph only.**

- `pg`, `mysql2`, and `tedious` return `Date` values that drop sub-millisecond digits.
- A sort on that `Date` can replay the boundary row, because the next seek compares the original column to the truncated instant.
- Store the sort column as `timestamp(3)` (Postgres), `datetime2(3)` (SQL Server), or `DATETIME(3)` (MySQL) when every value should fit in a `Date`.
- Do not say the library casts the seek to text. It does not.

Suggested wording, so the sibling edit can find this paragraph without matching the other one:

> **Sub-millisecond timestamps.** `pg`, `mysql2`, and `tedious` turn timestamp columns into JavaScript `Date` values and drop digits past milliseconds. A sort on that `Date` can replay the boundary row, because the next seek compares the original column to the truncated instant. Store the column as `timestamp(3)` (Postgres), `datetime2(3)` (SQL Server), or `DATETIME(3)` (MySQL) when every value should fit in a `Date`.

**Split with `full-precision-timestamps`.** Two different paragraphs. This change writes only paragraph A (the warning and the three column types above). Change `full-precision-timestamps` writes paragraph B (the `output` string-projection snippet) as its own paragraph beside A. Neither edit replaces the other.

- Order: dialect sentence, then A, then B, then `---`.
- Locate A by `pg`, `mysql2`, `tedious` plus `timestamp(3)`, `datetime2(3)`, and `DATETIME(3)`.
- Locate B by the string projection / `output` key. This change does not write B, does not contain `precision: 'text'`, and does not contain a `::text` or `output:` snippet.
- If B is already present, leave it and insert A after the dialect sentence and before B.
- If A is already present, do not rewrite B.

**No behavior spec.** The Date seek is unchanged, so `.openspec.yaml` keeps `skip_specs: true`. Capabilities stay none.

## Risks / Trade-offs

- [Callers who keep sorting driver `Date`s still replay the boundary row] → The paragraph says so. This change does not pretend to fix the Date path.
- [`test/reproductions/timestamp-precision.test.ts` stays red] → Accepted. It needs Docker Postgres. Verification is a README read, plus no `src/` diff. Not `pnpm test`.
- [Sibling README edit in `full-precision-timestamps`] → Distinct paragraphs and a fixed order so neither change overwrites the other.

## Migration Plan

Docs only. Add paragraph A under `## Quick start`. Rollback is deleting that paragraph. No codec, schema, or token migration. Existing Date tokens keep the behavior they have today.
