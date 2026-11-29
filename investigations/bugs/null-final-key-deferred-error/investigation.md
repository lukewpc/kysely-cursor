# Investigation: null-final-key-deferred-error

- Category: bugs
- Source: docs/bugs/null-final-key-deferred-error.md
- README call: later

- Verified: yes
- Agrees with README: yes

## Claim

resolveCursor copies a null final sort into the cursor. The page that read the row returns it as endCursor, and as nextPage when the result is over-fetched or reversed. classifyKeyset throws INVALID_TOKEN only when a later paginate applies that token. SortSet already types the final key as non-null, so this needs as any or a column type that lies.

## Code path

src/cursor.ts

## Evidence

- `src/cursor.ts:150-161` — resolveCursor builds k via Object.fromEntries of each sort output to item[key] and returns {v, sig, k}. It never checks whether the final value is null.
- `src/cursor.ts:102-112` — resolvePageTokens encodes resolveCursor of the first and last rows into startCursor and endCursor. nextPage is that endCursor only when the seek is inverted or the query over-fetched; otherwise nextPage is omitted while endCursor is still set.
- `src/paginator.ts:29-58` — With no incoming cursor, paginate skips decode and applyCursor, executes the query, and then calls resolvePageTokens. Nothing on that path rejects a null final key in the rows just read.
- `src/keyset.ts:38-42` — classifyKeyset throws PaginationError code INVALID_TOKEN, message Pagination cursor has null value for final sort, only when an existing payload's last sort value is null. emitKeysetPredicate runs this while applying a cursor.
- `src/sorting.ts:61-64` — SortSet allows Sortable | null only on leading keys. The final SortItem is constrained to Sortable, so a typed nullable tie-breaker is rejected unless the caller uses as any or a column type that lies.

## Tests named

- `test/reproductions/cursor-tokens.test.ts` — rejects a page whose final sort key is null

## Disagreement

Not recorded.

## Unknowns

Not recorded.
