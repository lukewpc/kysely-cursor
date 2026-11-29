# Result: null-final-key-deferred-error

- Category: bugs
- Source: docs/bugs/null-final-key-deferred-error.md
- README call: later
- Decision: accept
- Confidence: medium
- Investigation: verified
- Review: partial
- Proof commands: 2

This file is rendered from the phase outputs. A missing phase is not evidence for the claim.

## Recommendation

Defer an INVALID_TOKEN throw in resolveCursor for a null final key until the README error table lists it; do not add nullable tie-breaker seeks.

## Why this decision

resolveCursor copies a null final sort into k. The page returns it as endCursor and, when reversed or over-fetched, as nextPage. classifyKeyset throws INVALID_TOKEN only on a later paginate. The final key is already typed non-null, so this needs as any or a lying type. Later, not now: the throw turns a successful page into PaginationError, and README limits INVALID_TOKEN to a bad client token, so the error table must gain that case.

## Proof summary

The paginate that reads a null final sort does not throw. endCursor payload k is {name:a, id:null}. With one row and limit 10, nextPage is omitted. Over-fetch and a prev seek both set nextPage to that token. The next paginate throws PaginationError INVALID_TOKEN: Pagination cursor has null value for final sort "id". Vitest exit 1 is the reproduction disagreeing with current code.

Disproved: Not recorded.

Not tested: Did not typecheck SortSet's non-null final key. No test-d case exists, and project-wide tsc was not run. Runtime proof uses as any, matching the reproduction. No database.

## Review

resolveCursor copies item[key] into k unchecked (cursor.ts:150-161). endCursor is always set; nextPage only if prev or over-fetched (cursor.ts:105-112). No-cursor paginate does not reject (paginator.ts:29-58). Vitest exit 1: one row, limit 10, resolves, nextPage absent, endCursor JSON {name:"a",id:null}. Script: next apply throws INVALID_TOKEN for final sort "id"; over-fetch and prev set nextPage. Final SortItem is Sortable (sorting.ts:61-64).

Gaps: Untested note is wrong that no test-d exists: pagination.test-d.ts:293-297 already @ts-expect-errors a nullable final column. tsc was not run and there is no database. The vitest diff does not decode k; the script and the token base64 do. Over-fetch and prev use a builder that returns fixed rows.

## Follow-ups

Not recorded.

Untested note is wrong that no test-d exists: pagination.test-d.ts:293-297 already @ts-expect-errors a nullable final column. tsc was not run and there is no database. The vitest diff does not decode k; the script and the token base64 do. Over-fetch and prev use a builder that returns fixed rows.
