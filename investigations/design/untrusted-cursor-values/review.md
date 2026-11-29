# Review: untrusted-cursor-values

- Verdict: confirmed
- Recommendation stands: yes

## What holds

SuperJSON then base64url. k is z.record(z.string(), z.any()); no token or offset cap. decodeCursor prefers nextPage; bad offset is INVALID_TOKEN. createPaginator ignores maxLimit. assertLimitSorts uses INVALID_LIMIT for a bad limit or a set bad/exceeded maxLimit. Vitest: nested k accepted; maxLimit 0 does not throw. Script: Set/Map/NaN/Infinity, next over offset -1, offset 2e9, 26750-char token. README: design, tests stay red.

## What fails

Not recorded.

## Evidence gaps

The node tail starts at REVIVED and omits PAGINATE_MAXLIMIT_0, limit 0, and limit 1e6. Those follow from assertLimitSorts and are not in the printed output. Evidence says superJsonCodec.parse; the method is decode, which calls superjson.parse.

## Revised recommendation

Not recorded.
