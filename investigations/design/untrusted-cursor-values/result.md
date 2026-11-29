# Result: untrusted-cursor-values

- Category: design
- Source: docs/design/untrusted-cursor-values.md
- README call: design
- Decision: accept
- Confidence: high
- Investigation: verified
- Review: confirmed
- Proof commands: 2

This file is rendered from the phase outputs. A missing phase is not evidence for the claim.

## Recommendation

Leave cursor decoding and createPaginator unchanged so z.any() keys, optional unlimited maxLimit, and INVALID_LIMIT for a bad maxLimit stay the contract; keep both cursor-token reproductions red.

## Why this decision

The README call is design: non-scalar k and maxLimit: 0 stay off the bug list, so the red tests do not change runtime. k is z.any(); SuperJSON revives Set, Map, NaN, and Infinity; decodeCursor prefers nextPage; createPaginator never reads maxLimit. A bad maxLimit is INVALID_LIMIT, mapped to HTTP 400. The Direction is a new API, not a patch.

## Proof summary

Vitest exit 1: nested k.created_at is decoded, not INVALID_TOKEN; createPaginator({maxLimit:0}) does not throw. Script: first paginate throws INVALID_LIMIT 'Invalid maxLimit' (limit 0 shares that code); no maxLimit allows limit 1e6. SuperJSON+base64url revives Date, Map, Set, NaN, and Infinity in k. nextPage wins over offset -1. offset 2e9 is applied. A 26750-char token is accepted.

Disproved: Not recorded.

Not tested: Not recorded.

## Review

SuperJSON then base64url. k is z.record(z.string(), z.any()); no token or offset cap. decodeCursor prefers nextPage; bad offset is INVALID_TOKEN. createPaginator ignores maxLimit. assertLimitSorts uses INVALID_LIMIT for a bad limit or a set bad/exceeded maxLimit. Vitest: nested k accepted; maxLimit 0 does not throw. Script: Set/Map/NaN/Infinity, next over offset -1, offset 2e9, 26750-char token. README: design, tests stay red.

Gaps: The node tail starts at REVIVED and omits PAGINATE_MAXLIMIT_0, limit 0, and limit 1e6. Those follow from assertLimitSorts and are not in the printed output. Evidence says superJsonCodec.parse; the method is decode, which calls superjson.parse.

## Follow-ups

Not recorded.

The node tail starts at REVIVED and omits PAGINATE_MAXLIMIT_0, limit 0, and limit 1e6. Those follow from assertLimitSorts and are not in the printed output. Evidence says superJsonCodec.parse; the method is decode, which calls superjson.parse.
