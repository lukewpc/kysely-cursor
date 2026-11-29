# Investigation: cursor-key-inherited-properties

- Category: bugs
- Source: docs/bugs/cursor-key-inherited-properties.md
- README call: leave

- Verified: yes
- Agrees with README: yes

## Claim

Missing cursor-key checks use `key in payload.k` or `key in decoded.k`. A sort output named toString, constructor, or valueOf is treated as present when omitted, so classifyKeyset and the predicate builders skip INVALID_TOKEN and read the inherited function. paginate wraps the resulting non-PaginationError as UNEXPECTED_ERROR. Object.fromEntries still stores a real own property on encode.

## Code path

src/keyset.ts

## Evidence

- `src/keyset.ts:30-36` — classifyKeyset throws INVALID_TOKEN only when `key in payload.k` is false, then reads payload.k[key]. An omitted toString is found on Object.prototype and is not rejected.
- `src/keyset.ts:132-172` — buildPlainOrPredicate (132) and buildRowComparePredicate (168) use the same `key in payload.k` test, so an inherited name is treated as present and later read from payload.k.
- `src/cursor.ts:180-191` — buildCursorPredicateRecursive uses `key in decoded.k`, then binds decoded.k[key] in the comparison. A missing prototype name supplies the inherited function.
- `src/cursor.ts:153-158` — resolveCursor builds k with Object.fromEntries, so a present toString value is an own property. The bug is the missing-key path, not encode of a real value.
- `src/paginator.ts:73-75` — paginate rethrows PaginationError and wraps any other error, including a failure while binding the inherited function, as UNEXPECTED_ERROR.

## Tests named

- `test/reproductions/cursor-tokens.test.ts` — rejects a cursor that omits an inherited property name

## Disagreement

Not recorded.

## Unknowns

Not recorded.
