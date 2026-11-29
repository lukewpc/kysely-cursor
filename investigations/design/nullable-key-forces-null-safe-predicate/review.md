# Review: nullable-key-forces-null-safe-predicate

- Verdict: confirmed
- Recommendation stands: yes

## What holds

src/keyset.ts:44-50 returns null_safe for any nulls, a non-final omitted notNull, or a null non-final cursor. Emission is the full recursive OR from index 0, including a notNull prefix. MySQL both flags false, so all-notNull stays null_safe_or. Postgres and SQLite set both true. Proof SQL and the five keyset tests match. Hybrid seek is only the idea doc.

## What fails

Not recorded.

## Evidence gaps

Not recorded.

## Revised recommendation

Not recorded.
