# Proposals: nullable-key-forces-null-safe-predicate

## Options

### Option 1: Keep the null-safe contract

- Change: Leave classifyKeyset, selectKeysetStrategy, and MySQL's capability flags unchanged. Explicit nulls, a non-final sort that omits notNull, or a null non-final cursor value still classifies the whole keyset as null_safe and emits the full recursive OR.
- Files: src/keyset.ts, src/cursor.ts, src/dialect/mysql.ts
- Risk: Postgres deep pages with a middle nullable key stay an index scan plus filter, with rows removed tracking the skip, until every leading key sets notNull.
- Rejected because: Not recorded.

### Option 2: Add hybrid prefix seek

- Change: When a uniform notNull prefix precedes a nullable key, emit a prefix range and call buildCursorPredicateRecursive only from that key. Stay on the full null-safe tree if a prefix cursor value is null or a prefix sets nulls. MySQL uses plain comparisons, not tuples.
- Files: src/keyset.ts, src/cursor.ts, test/keyset.test.ts
- Risk: A new predicate can drop or repeat rows, and an outer OR on MySQL can regress the seek the null-safe tree was chosen to protect.
- Rejected because: This note records an intentional contract, not a bug. The hybrid changes emitted SQL and is the separate idea in docs/ideas/hybrid-row-compare.md, including a MySQL bench gate the current flags already honor.

### Option 3: Flip unmarked keys to row compare

- Change: Stop returning null_safe when a non-final sort omits notNull, so Postgres and SQLite use row compare for the whole list.
- Files: src/keyset.ts, test/keyset.test.ts
- Risk: Nulls in unmarked columns are ordered or filtered wrong. The null-safe tree exists because omitting notNull must stay correct.
- Rejected because: The note forbids flipping the default to row compare. The classifyKeyset tests lock that safe default.


## Recommendation

Leave the all-or-nothing null-safe contract; do not patch emission, and keep hybrid prefix seek as its own idea.

## Why

The README call is design, so this is not a bug to patch and the contract stays. classifyKeyset returns null_safe when any sort sets nulls, a non-final sort omits notNull, or a non-final cursor value is null; selectKeysetStrategy then emits the full recursive OR with no prefix split. MySQL stays on that tree even when every key is notNull, matching the benches. Omitting notNull must remain correct for nulls. The hybrid seek belongs to docs/ideas/hybrid-row-compare.md.

## Out of scope

Do not flip the default to row compare, reclassify omitted notNull, explicit nulls, or a null non-final cursor as simple_non_null, or move MySQL's all-notNull path onto plain OR or tuple compare. Do not implement the hybrid prefix seek as a patch to this note.
