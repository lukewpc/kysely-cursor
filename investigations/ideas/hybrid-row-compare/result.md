# Result: hybrid-row-compare

- Category: ideas
- Source: docs/ideas/hybrid-row-compare.md
- README call: idea
- Decision: revise
- Confidence: high
- Investigation: verified
- Review: confirmed
- Proof commands: 1

This file is rendered from the phase outputs. A missing phase is not evidence for the claim.

## Recommendation

Leave emitKeysetPredicate on the full null-safe tree. Keep hybrid-row-compare as an idea; a compile proof that the prefix is not split does not require an emission change.

## Why this decision

Not recorded.

Leave emitKeysetPredicate on the full null-safe tree. Keep hybrid-row-compare as an idea; a compile proof that the prefix is not split does not require an emission change.

## Proof summary

With a non-null created_at prefix, a nullable status key, and id, Postgres emits one null-safe OR from index 0: created_at is compared only inside "is not null", status still has "is null", and there is no prefix row tuple. The idea's bare (created_at) < ($1) OR (created_at = $2 AND tail) is not produced.

Disproved: Not recorded.

Not tested: Not recorded.

## Review

A non-final key without notNull makes classifyKeyset return null_safe for the whole list (src/keyset.ts 46-47). emitKeysetPredicate then calls buildCursorPredicateRecursive at the default index 0 (src/keyset.ts 101-102; src/cursor.ts 172 and 203) with no prefix split. MySQL stays on null_safe_or (src/dialect/mysql.ts 12-13). README line 86 lists the hybrid as an idea. The proof WHERE is one null-safe OR from created_at, status still has IS NULL, and there is no row tuple.

Gaps: README lines 81-86 include the idea row; the words "capabilities that are not in the library yet" are on line 12. The node proof was not re-run; its SQL matches the Postgres nulls-last expansion of the current tree.

## Follow-ups

Not recorded.

README lines 81-86 include the idea row; the words "capabilities that are not in the library yet" are on line 12. The node proof was not re-run; its SQL matches the Postgres nulls-last expansion of the current tree.
