# Result: define-sorts-helper

- Category: ideas
- Source: docs/ideas/define-sorts-helper.md
- README call: idea
- Decision: accept
- Confidence: high
- Investigation: verified
- Review: confirmed
- Proof commands: 2

This file is rendered from the phase outputs. A missing phase is not evidence for the claim.

## Recommendation

Build defineSorts as <const S>(sorts: S) => sorts, make that the README's only sort-list spelling, and keep SortSet checks on paginate.

## Why this decision

A stored sort list widens: SortSet is a readonly tuple, dir is 'asc'|'desc', notNull is a true/false literal, and the last key must be non-null (pagination.test-d.ts). Inline paginate arguments infer that, but a variable needs as const or a SortSet annotation (README quick start). index.ts exports no defineSorts. The smallest API is the note's identity, which freezes literals and leaves a mismatch on the paginate argument.

## Proof summary

A stored list widens to an array of {dir: string, notNull: boolean}, so paginate rejects it as SortSet (TS2322, no match for the required final element). as const and a SortSet annotation keep a tuple, dir "desc", and notNull true, and typecheck; an inline argument does too. A final users.name stays a type error against SortItem of non-null Sortable. defineSorts is not exported. pagination.test-d.ts passed its 11 SortSet type tests.

Disproved: Not recorded.

Not tested: No database was required. Vitest exit 1 is test/reproductions/join-qualified-key.test-d.ts, a different note; pagination.test-d.ts itself reported no type errors.

## Review

README 57-60 and 84-87 store sorts with as const. SortSet is a readonly tuple ending in non-null Sortable; NotNullProp is literal true/false (boolean only for any); dir is OrderByDirection 'asc'|'desc'. paginate constrains S extends SortSet (types.ts 91-93, paginator.ts 17). src/index.ts and dist/index.d.ts export no defineSorts. pagination.test-d.ts:133-137 expects an error for a final users.name; tests also use SortSet annotations and accept inline literals.

Gaps: Investigation tests list is empty. The proof TYPES line is a summary, not the script's JSON log, and omits RUNTIME_EXPORTS and CASE_HELPER_NULLABLE; this review did not re-run it. Vitest exit 1 is join-qualified-key.test-d.ts, not the 11 pagination type tests.

## Follow-ups

Not recorded.

Investigation tests list is empty. The proof TYPES line is a summary, not the script's JSON log, and omits RUNTIME_EXPORTS and CASE_HELPER_NULLABLE; this review did not re-run it. Vitest exit 1 is join-qualified-key.test-d.ts, not the 11 pagination type tests.
