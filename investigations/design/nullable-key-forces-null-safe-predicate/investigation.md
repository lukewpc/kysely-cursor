# Investigation: nullable-key-forces-null-safe-predicate

- Category: design
- Source: docs/design/nullable-key-forces-null-safe-predicate.md
- README call: design

- Verified: yes
- Agrees with README: yes

## Claim

One non-final sort that omits notNull, any sort that sets nulls, or a null non-final cursor value makes classifyKeyset return null_safe. Emission is then the full recursive OR for every column, including a non-null uniform prefix. MySQL stays on that tree even when every key is notNull. The hybrid prefix seek is not implemented.

## Code path

src/keyset.ts

## Evidence

- `src/keyset.ts:44-50` — nulls first/last on any sort returns null_safe. A non-final sort that omits notNull, or whose cursor value is null, also returns null_safe, so one middle nullable key classifies the whole keyset.
- `src/keyset.ts:70-102` — selectKeysetStrategy returns null_safe_or for kind null_safe with no per-column split. emitKeysetPredicate then calls buildCursorPredicateRecursive on the full sort list. Row compare is only reached for simple_non_null.
- `src/cursor.ts:202-224` — The null-safe builder recurses from the current sort through every later key and emits IS NULL / IS NOT NULL guards. There is no prefix row-compare branch.
- `src/dialect/mysql.ts:10-14` — supportsRowValueCompare and supportsPlainOrKeyset are both false, so notNull on every key still stays on null_safe_or. Postgres and SQLite set both flags true.
- `bench/README.md:105-139` — Default null-safe OR on Postgres is described as an index scan plus filter, with rows removed tracking OFFSET. notNull on leading keys is what switches Postgres and SQLite to row compare and an index condition.

## Tests named

- `test/keyset.test.ts` — defaults leading sorts to null_safe when notNull is omitted
- `test/keyset.test.ts` — forces null_safe when any sort has explicit nulls, even with notNull: true
- `test/keyset.test.ts` — forces null_safe when a non-final cursor value is null
- `test/keyset.test.ts` — mysql stays on null_safe_or even for simple_non_null

## Disagreement

Not recorded.

## Unknowns

Not recorded.
