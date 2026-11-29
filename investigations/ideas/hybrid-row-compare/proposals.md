# Proposals: hybrid-row-compare

## Options

### Option 1: Build the prefix split

- Change: Range-compare a notNull, non-null prefix with no explicit nulls, OR equality AND buildCursorPredicateRecursive from the next key. Tuple only if row compare is supported, direction is uniform, and strategy is not portable; else scalar compares, including MySQL. No new KeysetStrategy. Walk created_at notNull, rating, id: same ids, prefix comparison, IS NULL in the tail.
- Files: src/keyset.ts, test/keyset.test.ts, test/dialect/shared.ts
- Risk: An off-by-one tie drops or repeats rows, and MySQL's outer OR can lose the seek the null-safe tree still has.
- Rejected because: Not recorded.

### Option 2: Defer until benched

- Change: Leave the all-or-nothing null-safe tree. Revisit after a Postgres plan and a MySQL bench show a scalar prefix OR still seeks.
- Files: docs/ideas/hybrid-row-compare.md, docs/design/nullable-key-forces-null-safe-predicate.md
- Risk: Feeds with a non-null time key and a nullable middle key stay on the index-filter plan.
- Rejected because: The tail helper already accepts a start index, and the idea's same-id walk is the correctness check, so a bench is a risk rather than a blocker.

### Option 3: Keep the full tree

- Change: Do not change emission. A nullable later key still forces null-safe SQL for every column; a range seek still requires notNull on every leading key.
- Files: src/keyset.ts
- Risk: Postgres keeps filtering the non-null prefix whenever one later key is nullable.
- Rejected because: The design note treats that full-tree cost as the reason to add the hybrid, not as the behavior to keep.


## Recommendation

Build the hybrid inside emitKeysetPredicate with no new KeysetStrategy: a range on the notNull prefix, then buildCursorPredicateRecursive at the first key outside that prefix.

## Why

Hybrid row compare is unimplemented. A notNull prefix followed by a nullable key still makes classifyKeyset return null_safe for the whole list, and emitKeysetPredicate starts the OR tree at index 0. The design note keeps that default when notNull is omitted and only wants a prefix range after a real fast prefix. buildCursorPredicateRecursive already takes a start index, so the smallest API is that internal split.

## Out of scope

Do not flip omitted-notNull sorts onto row compare, do not emit MySQL row-value tuples, and do not copy the null rules. A null cursor value on a would-be prefix stays the full null-safe tree from index 0.
