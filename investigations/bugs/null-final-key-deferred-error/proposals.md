# Proposals: null-final-key-deferred-error

## Options

### Option 1: Defer the encode-time throw

- Change: When picked up, throw INVALID_TOKEN from resolveCursor if the final sort value is null, before {v,sig,k} is encoded, so the paginate that read the row fails. In the same change, add that case to the README INVALID_TOKEN row. Leave the final SortItem typed non-null.
- Files: src/cursor.ts, README.md
- Risk: Pages that today return items and a doomed endCursor start throwing, even when nextPage is absent. resolveCursor becomes a validator, so a null fixture passed to it throws.
- Rejected because: Not recorded.

### Option 2: Leave the next-request failure

- Change: Do not change resolveCursor. A null final value is still stored in endCursor and nextPage, and classifyKeyset throws INVALID_TOKEN only when a later paginate applies the token.
- Files: src/cursor.ts, src/keyset.ts
- Risk: A client that follows the token just issued cannot move forward. Inside a null block larger than limit, the first page looks successful and the next request looks corrupt.
- Rejected because: The bug is real: the library mints a token the next paginate always rejects. Later defers the throw; it does not drop it.

### Option 3: Seek past a null tie-breaker

- Change: Stop rejecting a null final cursor value in classifyKeyset and the predicate builders, and paginate through that token so the next request succeeds.
- Files: src/keyset.ts, src/cursor.ts, src/sorting.ts
- Risk: Nulls are not unique, so a null last key cannot order a page. SortSet types that key as Sortable, and null-safe SQL for it is a new keyset mode.
- Rejected because: That is a second feature. The note says throw on the read and not return a token that is guaranteed to fail.


## Recommendation

Defer an INVALID_TOKEN throw in resolveCursor for a null final key until the README error table lists it; do not add nullable tie-breaker seeks.

## Why

resolveCursor copies a null final sort into k. The page returns it as endCursor and, when reversed or over-fetched, as nextPage. classifyKeyset throws INVALID_TOKEN only on a later paginate. The final key is already typed non-null, so this needs as any or a lying type. Later, not now: the throw turns a successful page into PaginationError, and README limits INVALID_TOKEN to a bad client token, so the error table must gain that case.

## Out of scope

Does not make a null final key seekable, widen SortSet so a nullable tie-breaker typechecks, or only omit nextPage while still returning endCursor. The note's fix is a throw on the request that read the row, not a token that can page through nulls.
