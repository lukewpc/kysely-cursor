# Review: join-qualified-column-type-hole

- Verdict: confirmed
- Recommendation stands: yes

## What holds

Code and tails match. OptionallyQualifiedKey distributes, so id includes authors.id; AnyColumnWithTable keeps it on SortItemFromCol with no output. getSortOutput stores row.id; applySort and the seek use authors.id. plain_or does that compare; the SQLite proof uses one-column row_compare, same SQL. Typecheck: Hole true vs false. Seed post 100 is author 1 (authors 3 and 50 remain); tail is ORDER BY authors.id, cursor {id:100}, seek authors.id>100, PAGE2 [].

## What fails

Not recorded.

## Evidence gaps

Not recorded.

## Revised recommendation

Not recorded.
