# A null final sort key fails on the next request

**Kind:** Bug
**Status:** Open
**Reproduction:** `test/reproductions/cursor-tokens.test.ts` (`rejects a page whose final sort key is null`)

## Summary

The last sort key must be non-null. `classifyKeyset` and the predicate builders throw `INVALID_TOKEN` when that cursor value is null. `resolveCursor` does not check. The page that contains the null row succeeds and returns `endCursor` / `nextPage`. The following request fails.

## What goes wrong

A page whose last row has `id: null` still encodes `{ id: null }` and returns it as `endCursor`. Calling `paginate` with that token throws:

```text
Pagination cursor has null value for final sort "id"
```

If null tie-breakers sort first (MySQL, SQL Server, SQLite ASC defaults) and there are more of them than `limit`, the first page ends inside the null block. The client cannot move forward. The failure shows up as a bad token the client was just given, which looks like corruption rather than a sort contract violation.

TypeScript blocks a nullable final column. The database can still contain nulls when the column type is wrong, or when the caller passes sorts with `as any`.

## Direction

When encoding, if the final key is null, throw `INVALID_SORT` or `INVALID_TOKEN` on the request that read the row. Do not return a token that is guaranteed to fail. The reproduction expects that first `paginate` call to reject.
