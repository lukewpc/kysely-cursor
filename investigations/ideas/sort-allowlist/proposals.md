# Proposals: sort-allowlist

## Options

### Option 1: Leave sorts; defer the helper

- Change: Do not change applySort or the predicates. Add defineSortAllowlist later: resolve maps a public name to col, notNull, and output, throws INVALID_SORT for an unknown name or a dir other than 'asc' or 'desc', and appends the tie entry once with dir asc unless the caller named it.
- Files: src/sorting.ts src/index.ts
- Risk: A query-string dir such as DESC keeps ordering and seeking ascending until the helper exists, so the typo stays a stable wrong page rather than INVALID_SORT.
- Rejected because: Not recorded.

### Option 2: Build the helper now

- Change: Export defineSortAllowlist and resolve as sketched, with tests for an unknown name, one appended tie, dir 'DESC', and a duplicate output rejected at definition time.
- Files: src/sorting.ts src/index.ts
- Risk: The sample sets the appended tie to desc while the constraint requires default asc, and column checks still happen only when the result is passed to paginate.
- Rejected because: The sample output and the default-asc tie constraint disagree, so shipping resolve now freezes one of those rules.

### Option 3: Reject bad dirs in applySort

- Change: Throw INVALID_SORT from applyDefaultDirection unless dir is omitted, 'asc', or 'desc', and use that check in applySort and both keyset predicates.
- Files: src/sorting.ts src/dialect/base.ts src/cursor.ts src/keyset.ts
- Risk: Every SortSet path, including prev-page inversion, would reject strings the typed API already limits to 'asc' or 'desc', and still would not map a query-string column name.
- Rejected because: The idea is a query-string boundary in front of SortSet, not a change to how the paginator treats directions.


## Recommendation

Defer defineSortAllowlist. Keep non-'desc' directions as asc on the SortSet path; when the helper is added, reject bad dirs only in resolve and append the tie as asc unless the caller set it.

## Why

README lists this under Ideas, not bugs. applySort (base.ts 31-35), both seek predicates, and applyDefaultDirection treat any dir other than exact 'desc' as asc and do not throw. index.ts has no name map. resolve must not replace SortSet. The sample sets the appended tie to desc, but the constraint says default asc unless the caller set it, so do not ship the helper until that rule is the constraint.

## Out of scope

Do not throw INVALID_SORT from applySort, the seek predicates, or applyDefaultDirection when dir is not exactly 'desc'. Do not copy a requested key's direction onto an omitted tie-breaker, and do not accept two allowlist entries that share an output.
