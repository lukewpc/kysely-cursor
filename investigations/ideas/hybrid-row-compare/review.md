# Review: hybrid-row-compare

- Verdict: confirmed
- Recommendation stands: no

## What holds

A non-final key without notNull makes classifyKeyset return null_safe for the whole list (src/keyset.ts 46-47). emitKeysetPredicate then calls buildCursorPredicateRecursive at the default index 0 (src/keyset.ts 101-102; src/cursor.ts 172 and 203) with no prefix split. MySQL stays on null_safe_or (src/dialect/mysql.ts 12-13). README line 86 lists the hybrid as an idea. The proof WHERE is one null-safe OR from created_at, status still has IS NULL, and there is no row tuple.

## What fails

Not recorded.

## Evidence gaps

README lines 81-86 include the idea row; the words "capabilities that are not in the library yet" are on line 12. The node proof was not re-run; its SQL matches the Postgres nulls-last expansion of the current tree.

## Revised recommendation

Leave emitKeysetPredicate on the full null-safe tree. Keep hybrid-row-compare as an idea; a compile proof that the prefix is not split does not require an emission change.
