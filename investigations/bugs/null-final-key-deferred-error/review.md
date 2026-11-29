# Review: null-final-key-deferred-error

- Verdict: partial
- Recommendation stands: yes

## What holds

resolveCursor copies item[key] into k unchecked (cursor.ts:150-161). endCursor is always set; nextPage only if prev or over-fetched (cursor.ts:105-112). No-cursor paginate does not reject (paginator.ts:29-58). Vitest exit 1: one row, limit 10, resolves, nextPage absent, endCursor JSON {name:"a",id:null}. Script: next apply throws INVALID_TOKEN for final sort "id"; over-fetch and prev set nextPage. Final SortItem is Sortable (sorting.ts:61-64).

## What fails

Claim says classifyKeyset throws INVALID_TOKEN when a later paginate applies the token. These sorts omit notNull on the leading key, so classifyKeyset returns {kind:'null_safe'} at keyset.ts:46-47 and never inspects id. emitKeysetPredicate then throws the same message from buildCursorPredicateRecursive (cursor.ts:196-199). Lines 38-42 run only if every leading key is notNull with no explicit nulls.

## Evidence gaps

Untested note is wrong that no test-d exists: pagination.test-d.ts:293-297 already @ts-expect-errors a nullable final column. tsc was not run and there is no database. The vitest diff does not decode k; the script and the token base64 do. Over-fetch and prev use a builder that returns fixed rows.

## Revised recommendation

Not recorded.
