# Proposal

## Why

The quick start sorts `created_at` as a JavaScript Date. Drivers `pg`, `mysql2`, and `tedious` drop sub-millisecond digits before the cursor stores that Date, so the next seek can replay the boundary row. The Date seek stays unchanged, so there is no behavior spec.

## What Changes

- Add one README paragraph under `## Quick start`: `pg`, `mysql2`, and `tedious` `Date` values drop sub-millisecond digits, so a Date sort can replay the boundary row.
- Name the caller column-type alternative in that same paragraph: `timestamp(3)`, `datetime2(3)`, and `DATETIME(3)`.
- Leave the Date seek unchanged. No `src/` edit, no `precision: 'text'`, and no `output` string-projection snippet. That snippet is a separate paragraph owned by change `full-precision-timestamps`.

## Capabilities

### New Capabilities

None. The Date seek is unchanged, so there is no behavior spec.

### Modified Capabilities

None. The Date seek is unchanged, so there is no behavior spec.

## Impact

- `README.md` only, under heading `## Quick start`.
- No API, codec, token, or SQL change.
- `test/reproductions/timestamp-precision.test.ts` stays red. It needs Docker Postgres and is not this change's check.
