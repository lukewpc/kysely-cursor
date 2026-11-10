# Cursor values are unchecked and uncapped

**Kind:** Design issue
**Status:** Open
**Reproduction:**

- `test/reproductions/cursor-tokens.test.ts` (`rejects a cursor value that is not a scalar`)
- `test/reproductions/cursor-tokens.test.ts` (`createPaginator rejects a non-positive maxLimit`)

## Summary

The default codec is SuperJSON then base64url. After decode, Zod checks `v`, `sig`, and that `k` is a `z.record(z.string(), z.any())`. Values are whatever SuperJSON revived. There is no maximum token length and no maximum offset. `maxLimit` exists, defaults to unlimited, and a bad `maxLimit` is reported as a client `INVALID_LIMIT`.

## What goes wrong

A client can base64-decode the token, edit `k`, and re-encode. That is normal for an unsigned cursor: the values are seek positions, not credentials. The problem is the width of the values and the cost of the request.

`k.created_at = { nested: true }` passes `CursorPayloadSchema`. The object is later bound as a parameter. SuperJSON can also revive `Map`, `Set`, `NaN`, and `Infinity` when the payload says so. Those are not column values.

`cursor: { offset: 2_000_000_000 }` is a legal integer. The database scans it. `limit` has the same shape unless the caller set `maxLimit`. The README shows `maxLimit` as optional, so a public API that forwards `limit` and `offset` from the query string has no cap unless the app adds one.

`maxLimit: 0` is a programmer mistake. `assertLimitSorts` throws `INVALID_LIMIT` on the first request, which the README tells servers to map to HTTP 400. `createPaginator` does not look at the option. The same code path is used for `limit: 0` from a client and `maxLimit: 0` from the server.

`decodeCursor` also prefers `nextPage` when several fields are present. `{ nextPage, offset }` silently ignores `offset`. The TypeScript union makes that hard to write as a fresh object literal and easy to pass from a loosely typed body.

## Direction

Allowlist cursor values: `string`, `number` (finite), `boolean`, `null`, `bigint`, `Date`. Reject anything else as `INVALID_TOKEN`. Cap the encoded token length before decode (for example 8 KiB) so SuperJSON parse is not a memory dial.

Add `maxOffset` next to `maxLimit`. Validate both in `createPaginator` and throw a distinct programmer error (`INVALID_CONFIG`, or a plain `TypeError`) so it is not an HTTP 400. Keep `INVALID_LIMIT` for the caller's `limit`.

See [runtime dependencies](./runtime-dependencies.md) for replacing Zod and SuperJSON with that allowlist.
