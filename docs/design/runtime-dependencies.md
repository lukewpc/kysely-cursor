# zod and superjson sit on every page

**Kind:** Design issue
**Status:** Open

## Summary

The published package depends on `superjson` and `zod`. `tsup` leaves them external (`dist/index.js` imports both). Every app that paginates installs both, and the default cursor path runs SuperJSON parse plus a Zod object schema on every token.

## What goes wrong

Zod is used for one schema: `{ v: 1, sig: string, k: record<string, any> }`. That is a small amount of library for a check that also accepts non-scalars. See [untrusted cursor values](./untrusted-cursor-values.md).

SuperJSON is what makes `Date` and `bigint` round-trip, which the pagination tests rely on. It is also a general reviver. A page token is client input. A custom serializer for the allowlisted scalars is less code on the request path and closes the reviver. Dates need an explicit tag (`{"$date":"..."}` or SuperJSON's existing date form, parsed only for that shape). Bigints need the same treatment.

SuperJSON's `Date` support does not fix microsecond loss. The `Date` is already truncated when it is encoded. See [sub-millisecond timestamps](../bugs/submillisecond-timestamps.md).

Bundle weight matters for serverless cold starts and for apps that only needed `limit` / `where`. Both libraries are popular, so they are often already present. They should still be optional if the default codec can be a few dozen lines.

## Direction

Replace the default codec's internals with a tiny scalar codec, keep `superJsonCodec` as an export for callers who want it, and move `superjson` to an optional peer. Drop `zod` once the schema is a function. Export the scalar codec so tests can show that a `Map` does not survive a round-trip.
