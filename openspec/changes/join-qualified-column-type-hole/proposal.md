# Proposal

## Why

On a join, TypeScript accepts a qualified column from another table as the selected result field. The cursor then stores that result field while ordering and the seek use the other table's column, so the next page can be empty. The existing type test already expects this assignment to be rejected.

## What Changes

- On a joined table union, a qualified sort column is legal only when the sort item names the result field with output.
- A single-table qualified column stays legal, including `table.column` with no output.
- An unqualified result-field name stays legal on a join.
- A qualified column that names the result field with output stays legal.
- Keyset ordering, cursor field storage, and the seek comparison stay unchanged.
- No selection provenance is added.

**BREAKING:** A join sort that uses a qualified column without output becomes a type error, even when that column is the one that was selected. Callers name the result field with output.

## Capabilities

### New Capabilities

- `sort-column-types`: Which sort columns may stand for a result field, including a qualified column on a join versus a single table.

### Modified Capabilities

None. `openspec/specs/` has no existing capabilities.

## Impact

- Type-only change in `src/sorting.ts`. No runtime, cursor, or dependency change.
- Call sites that sort a join with a qualified column and no output must add output.
- Verification is the existing type test `test/reproductions/join-qualified-key.test-d.ts`, not the full test script.
