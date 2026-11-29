# Review: cursor-key-inherited-properties

- Verdict: confirmed
- Recommendation stands: yes

## What holds

Four `in` checks (keyset.ts:30, :132, :168; cursor.ts:180) then read `[key]`. getSortOutput uses `output`, so the test key is toString; `k:{id:1}` makes `in` true and classifyKeyset does not throw. The vitest tail matches cursor-tokens.test.ts:99. resolveCursor's Object.fromEntries stores own properties. paginate:73-75 wraps other errors as UNEXPECTED_ERROR. README item 9 is Leave.

## What fails

Not recorded.

## Evidence gaps

The run only calls classifyKeyset for an omitted toString. constructor, valueOf, the three predicate builders, and a driver error wrapped as UNEXPECTED_ERROR were not executed; those builders use the same `in` test in source.

## Revised recommendation

Not recorded.
