# Result: join-qualified-column-type-hole

- Category: bugs
- Source: docs/bugs/join-qualified-column-type-hole.md
- README call: fix
- Decision: accept
- Confidence: high
- Investigation: verified
- Review: confirmed
- Proof commands: 2

This file is rendered from the phase outputs. A missing phase is not evidence for the claim.

## Recommendation

In src/sorting.ts, stop OptionallyQualifiedKey from distributing over a joined table union so a qualified column is legal only with output, and leave single-table columns and the seek runtime unchanged.

## Why this decision

OptionallyQualifiedKey distributes TB extends string, so field id allows authors.id. getSortOutput stores row.id while applySort and emitKeysetPredicate order and seek authors.id. The reproduction expects that assignability to be false. The README's smallest fix is to disallow a qualified column on a union unless output names the field; single-table table.column sorts stay.

## Proof summary

On TB 'posts' | 'authors', [{ col: 'authors.id', dir: 'asc' }] extends SortSet for result field id: Hole is true and the reproduction expects false. ORDER BY and the seek use authors.id, while the cursor stores row.id (posts id 100, not authors.id 1). The next page is empty even though author ids 3 and 50 remain.

Disproved: Not recorded.

Not tested: Not recorded.

## Review

Code and tails match. OptionallyQualifiedKey distributes, so id includes authors.id; AnyColumnWithTable keeps it on SortItemFromCol with no output. getSortOutput stores row.id; applySort and the seek use authors.id. plain_or does that compare; the SQLite proof uses one-column row_compare, same SQL. Typecheck: Hole true vs false. Seed post 100 is author 1 (authors 3 and 50 remain); tail is ORDER BY authors.id, cursor {id:100}, seek authors.id>100, PAGE2 [].

Gaps: Not recorded.

## Follow-ups

Not recorded.

Not recorded.
