# Proposal

## Why

The quick start sorts `posts.created_at` as a JavaScript Date. Drivers drop sub-millisecond digits before the cursor is stored, and the README never shows that the existing `output` field can hold a caller-selected full-precision string while `col` stays the timestamp column.

## What Changes

- Add one README quick-start section, `### Full-precision string cursors`, that selects a Postgres text cast as `created_at_key`, keeps `col` on `posts.created_at`, and sets `output` to that string.
- Leave the existing Date sort example in place. Do not add `precision: 'text'` and do not change runtime or `test/reproductions/timestamp-precision.test.ts`.
- Keep that section a separate paragraph from the driver-drop warning and the `timestamp(3)` / `datetime2(3)` / `DATETIME(3)` note, which belong to change `submillisecond-timestamps`.

## Capabilities

### New Capabilities

None. Library behavior does not change. `skip_specs: true` stays set. The `output` field already exists; this change only shows it in the README.

### Modified Capabilities

None.

## Impact

- `README.md` only, under the `#quick-start` anchor, beside the Date sort.
- No changes to `src/`, `test/`, `docs/`, or `package.json`.
- `test/reproductions/timestamp-precision.test.ts` stays red on the Date path.
