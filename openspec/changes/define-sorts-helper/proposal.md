# Proposal

## Why

Stored sort lists widen: direction becomes string and notNull becomes boolean, so paginate rejects them as a sort set unless the caller writes as const. Callers need one spelling that keeps those literals and still reports a nullable final column on paginate.

## What Changes

- Export `defineSorts` so a stored sort list keeps the written direction and `notNull` literals.
- Make that helper the only sort-list spelling in the README Quick start and Sorts sections. Remove the `as const` spelling from those examples.
- Leave sort-set checks on `paginate`. A nullable final column still errors there. The helper does not check columns.
- Cover the literal-preserving behavior and the nullable-final rejection in `test/pagination.test-d.ts`.

## Capabilities

### New Capabilities

- `sort-list-helper`: storing a sort list so direction and `notNull` stay literals, while `paginate` still rejects a nullable final column, and the README shows only that spelling.

### Modified Capabilities

None. `openspec/specs/` has no existing capabilities.

## Impact

- `src/sorting.ts` and `src/index.ts`: new public `defineSorts` export. No change to `SortSet` or to `paginate`.
- `README.md`: Quick start and Sorts examples.
- `test/pagination.test-d.ts`: type tests for the helper.
- No new dependency. Existing `as const` callers outside the README keep compiling.
