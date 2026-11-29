# Proposals: join-qualified-column-type-hole

## Options

### Option 1: Require output on joins

- Change: When TB is a union and not any, OptionallyQualifiedKey returns only the bare result key K. A qualified join column stays legal only on SortItemWithOutput. Single-table K | table.K is unchanged. No runtime or cursor change.
- Files: src/sorting.ts
- Risk: Join sorts written as { col: 'posts.id' } without output become type errors even when id came from posts; callers add output. Exempt any or SortSet<any, any, any> stops accepting users.id. Bare id on a join still typechecks.
- Rejected because: Not recorded.

### Option 2: Track selected table

- Change: Allow posts.id to fill result key id only when that field was selected from posts, and reject authors.id without forcing output on the matching table.
- Files: src/sorting.ts, src/types.ts, src/paginator.ts
- Risk: The row type has no source table, so this adds a selection map to SortSet and every paginate call. Larger than the type test.
- Rejected because: The note calls provenance stricter than requiring output, and the README's fix is that smaller rule.

### Option 3: Leave the hole

- Change: Do not change OptionallyQualifiedKey. Keep authors.id assignable to the result field id.
- Files: src/sorting.ts
- Risk: ORDER BY and the seek stay on authors.id while the cursor stores row.id, so TypeScript still accepts wrong pages.
- Rejected because: The README call is fix. The reproduction is the contract to make false, not a reason to keep the hole.


## Recommendation

In src/sorting.ts, stop OptionallyQualifiedKey from distributing over a joined table union so a qualified column is legal only with output, and leave single-table columns and the seek runtime unchanged.

## Why

OptionallyQualifiedKey distributes TB extends string, so field id allows authors.id. getSortOutput stores row.id while applySort and emitKeysetPredicate order and seek authors.id. The reproduction expects that assignability to be false. The README's smallest fix is to disallow a qualified column on a union unless output names the field; single-table table.column sorts stay.

## Out of scope

Do not change getSortOutput, applySort, or the keyset seek so a bare authors.id walk succeeds or reads a different row field. Do not add selection provenance that allows posts.id without output. Do not require output for single-table users.id, and do not reject { col: 'authors.id', output: 'id' }.
