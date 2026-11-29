# Proposals: define-sorts-helper

## Options

### Option 1: Build the identity helper

- Change: Export defineSorts as <const S>(sorts: S) => sorts, switch the README quick start and Sorts examples to that one spelling, and type-test that dir stays 'desc' while a nullable final column still errors on paginate.
- Files: src/sorting.ts, src/index.ts, README.md, test/pagination.test-d.ts
- Risk: Public no-op. Callers may think it checked columns; a widened variable still fails only at paginate. Teaching both spellings would violate the note.
- Rejected because: Not recorded.

### Option 2: Leave as const

- Change: Do not add defineSorts. Keep the README as const examples and the SortSet annotations already used in the type tests.
- Files: README.md, src/index.ts, src/sorting.ts
- Risk: Stored lists still widen dir to string and notNull to boolean unless the caller writes as const or annotates SortSet<DB, TB, O>.
- Rejected because: The inference gap is real and the note's API is a one-line identity; leaving it keeps the assertion the helper is meant to replace.

### Option 3: Check SortSet in the helper

- Change: Parameterize defineSorts on DB, TB, and O so S extends SortSet and nullability errors fire at the helper instead of paginate.
- Files: src/sorting.ts, src/types.ts, README.md, test/pagination.test-d.ts
- Risk: Callers must supply the selected row type, and the diagnostic moves off the paginate call the note wants them to read.
- Rejected because: The note says defineSorts does not know the query and a SortSet mismatch stays on the paginate argument.


## Recommendation

Build defineSorts as <const S>(sorts: S) => sorts, make that the README's only sort-list spelling, and keep SortSet checks on paginate.

## Why

A stored sort list widens: SortSet is a readonly tuple, dir is 'asc'|'desc', notNull is a true/false literal, and the last key must be non-null (pagination.test-d.ts). Inline paginate arguments infer that, but a variable needs as const or a SortSet annotation (README quick start). index.ts exports no defineSorts. The smallest API is the note's identity, which freezes literals and leaves a mismatch on the paginate argument.

## Out of scope

Do not validate columns or SortSet inside defineSorts, and do not reject duplicate output names there. The helper does not know the query; the error stays on paginate. Do not widen SortSet so a stored list typechecks without a narrow tuple.
