# Result: nullable-key-forces-null-safe-predicate

- Category: design
- Source: docs/design/nullable-key-forces-null-safe-predicate.md
- README call: design
- Decision: accept
- Confidence: high
- Investigation: verified
- Review: confirmed
- Proof commands: 2

This file is rendered from the phase outputs. A missing phase is not evidence for the claim.

## Recommendation

Leave the all-or-nothing null-safe contract; do not patch emission, and keep hybrid prefix seek as its own idea.

## Why this decision

The README call is design, so this is not a bug to patch and the contract stays. classifyKeyset returns null_safe when any sort sets nulls, a non-final sort omits notNull, or a non-final cursor value is null; selectKeysetStrategy then emits the full recursive OR with no prefix split. MySQL stays on that tree even when every key is notNull, matching the benches. Omitting notNull must remain correct for nulls. The hybrid seek belongs to docs/ideas/hybrid-row-compare.md.

## Proof summary

Middle status omitting notNull forces the full recursive OR, including the notNull prefix: "created_at" is not null and "created_at" < $1 OR "created_at" is not null and "created_at" = $2 AND the status/id null-safe OR. No row tuple. Explicit nulls and a null non-final cursor stay on that tree. Uniform all-notNull Postgres is ("created_at", "status", "id") < ($1, $2, $3). MySQL all-notNull still emits the IS NOT NULL OR. Five keyset tests passed.

Disproved: Not recorded.

Not tested: Not recorded.

## Review

src/keyset.ts:44-50 returns null_safe for any nulls, a non-final omitted notNull, or a null non-final cursor. Emission is the full recursive OR from index 0, including a notNull prefix. MySQL both flags false, so all-notNull stays null_safe_or. Postgres and SQLite set both true. Proof SQL and the five keyset tests match. Hybrid seek is only the idea doc.

Gaps: Not recorded.

## Follow-ups

Not recorded.

Not recorded.
