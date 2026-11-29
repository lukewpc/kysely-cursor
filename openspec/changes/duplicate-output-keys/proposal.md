# Proposal

## Why

Two sorts that resolve to the same output name collapse to one cursor field, so the next page compares every column to that single value and then stops. The sort signature hashes the alias and ignores the source column, so a token from one column is accepted for another column that shares the alias.

## What Changes

- Reject a sort list whose resolved output names are not unique, with `INVALID_SORT`, before any query runs.
- **BREAKING** for existing cursors that used an output alias: the source column enters the sort signature, so those tokens no longer match and fail as a sort mismatch (`INVALID_TOKEN`). Cursors for sorts that set no alias keep the same signature. The digest stays eight hexadecimal digits.
- Do not treat a full walk of the colliding rows as success. That walk is the wrong fix: both sorts read one field, so the cursor never sees the hidden column.
- Do not store the full digest or the raw preimage. Do not add nullability to the signature.

## Capabilities

### New Capabilities

- `sort-output-identity`: Unique resolved output names on a sort list, and a sort signature that includes the source column whenever an output alias is set.

### Modified Capabilities

None. `openspec/specs/` has no capabilities, so nothing existing changes.

## Impact

- Sort-list guard and signature preimage (`src/paginator.ts`, `src/cursor.ts`).
- Shared-output reproduction in `test/reproductions/sql-clauses.test.ts` (must expect `INVALID_SORT`, not a full row walk).
- Alias inequality reproduction in `test/reproductions/cursor-tokens.test.ts`.
- README `INVALID_SORT` cause text.
- No cursor version bump. No new dependency.
