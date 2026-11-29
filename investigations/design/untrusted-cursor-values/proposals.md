# Proposals: untrusted-cursor-values

## Options

### Option 1: Keep the published contract

- Change: No runtime change. k stays z.record(z.string(), z.any()); SuperJSON may revive Map, Set, NaN, and Infinity; there is no token-length or offset cap; maxLimit stays optional and is checked only in assertLimitSorts as INVALID_LIMIT; decodeCursor still prefers nextPage. Both reproductions stay red.
- Files: src/cursor.ts, src/paginator.ts, src/types.ts, src/error.ts
- Risk: A handler that forwards query-string limit and offset still has no library cap, and a nested or non-finite k can be bound as a parameter. That is the documented optional-maxLimit contract.
- Rejected because: Not recorded.

### Option 2: Ship the Direction as a new contract

- Change: Allowlist k to string, finite number, boolean, null, bigint, and Date (INVALID_TOKEN otherwise); cap the encoded token before decode; add maxOffset; validate maxLimit and maxOffset in createPaginator with TypeError or a new INVALID_CONFIG, and keep INVALID_LIMIT only for the caller's limit.
- Files: src/cursor.ts, src/paginator.ts, src/types.ts, src/error.ts, README.md
- Risk: Rejects values the default codec currently round-trips, adds maxOffset plus an error apps must not map to HTTP 400, and overlaps replacing Zod and SuperJSON.
- Rejected because: The README keeps this off the bug list. It is a new public contract, not a patch, and it expands into the separate runtime-dependencies codec swap.

### Option 3: Green the two tests only

- Change: Reject a non-scalar k as INVALID_TOKEN in CursorPayloadSchema, and throw from createPaginator when maxLimit is not a positive integer, still as INVALID_LIMIT.
- Files: src/cursor.ts, src/paginator.ts
- Risk: Turns the suite green while token length and offset stay uncapped, and teaches servers to return HTTP 400 for a programmer config mistake.
- Rejected because: The note refuses sharing the client INVALID_LIMIT path with maxLimit: 0. A schema tweak also skips the length cap and maxOffset the Direction asks for.


## Recommendation

Leave cursor decoding and createPaginator unchanged so z.any() keys, optional unlimited maxLimit, and INVALID_LIMIT for a bad maxLimit stay the contract; keep both cursor-token reproductions red.

## Why

The README call is design: non-scalar k and maxLimit: 0 stay off the bug list, so the red tests do not change runtime. k is z.any(); SuperJSON revives Set, Map, NaN, and Infinity; decodeCursor prefers nextPage; createPaginator never reads maxLimit. A bad maxLimit is INVALID_LIMIT, mapped to HTTP 400. The Direction is a new API, not a patch.

## Out of scope

Do not green the two reproductions. Do not throw INVALID_LIMIT for maxLimit: 0, do not treat an edited unsigned k as an authentication failure, and do not change decodeCursor so offset wins over nextPage.
