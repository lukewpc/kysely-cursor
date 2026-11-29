# Result: cursor-key-inherited-properties

- Category: bugs
- Source: docs/bugs/cursor-key-inherited-properties.md
- README call: leave
- Decision: accept
- Confidence: high
- Investigation: verified
- Review: confirmed
- Proof commands: 1

This file is rendered from the phase outputs. A missing phase is not evidence for the claim.

## Recommendation

Leave the four `in` checks unchanged so an omitted prototype name does not start throwing INVALID_TOKEN.

## Why this decision

The README call is leave. An omitted toString, constructor, or valueOf passes `key in payload.k` and `key in decoded.k`, so classifyKeyset and the three predicate builders skip INVALID_TOKEN and bind the inherited function; paginate wraps that as UNEXPECTED_ERROR. Ordinary missing keys already throw INVALID_TOKEN, and Object.fromEntries stores a present value as an own property. Object.hasOwn is correct only when those lines are already open. A red test does not promote this to a fix.

## Proof summary

Exit 1: classifyKeyset on sorts [{output:'toString'}, {col:'users.id'}] with payload.k {id:1} does not throw INVALID_TOKEN. The reproduction expects that code and the assertion is 'expected function to throw an error, but it didn't'. Omitted toString passes `key in payload.k`. Leave stands; the red test does not promote Object.hasOwn.

Disproved: Not recorded.

Not tested: Did not execute constructor or valueOf, buildCursorPredicateRecursive, buildPlainOrPredicate, buildRowComparePredicate, or paginate wrapping a driver error as UNEXPECTED_ERROR. Those paths use the same `in` check in source but this case only calls classifyKeyset. No database.

## Review

Four `in` checks (keyset.ts:30, :132, :168; cursor.ts:180) then read `[key]`. getSortOutput uses `output`, so the test key is toString; `k:{id:1}` makes `in` true and classifyKeyset does not throw. The vitest tail matches cursor-tokens.test.ts:99. resolveCursor's Object.fromEntries stores own properties. paginate:73-75 wraps other errors as UNEXPECTED_ERROR. README item 9 is Leave.

Gaps: The run only calls classifyKeyset for an omitted toString. constructor, valueOf, the three predicate builders, and a driver error wrapped as UNEXPECTED_ERROR were not executed; those builders use the same `in` test in source.

## Follow-ups

Not recorded.

The run only calls classifyKeyset for an omitted toString. constructor, valueOf, the three predicate builders, and a driver error wrapped as UNEXPECTED_ERROR were not executed; those builders use the same `in` test in source.
