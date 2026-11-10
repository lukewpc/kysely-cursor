# Async iterator over pages

**Kind:** Idea

## Proposal

Every example and the benchmark walker rewrites the same loop. Ship it.

```ts
for await (const page of paginator.pages({ query, sorts, limit: 50 })) {
  for (const row of page.items) handle(row)
}
```

`pages` follows `nextPage` until it is absent. It yields the same `PaginatedResult` as `paginate`. An `AbortSignal` stops before the next query. A `maxPages` option is the guard against a cursor that never ends (the timestamp replay bug loops forever if the caller does not cap).

```ts
paginator.pages({ query, sorts, limit, signal, maxPages: 10_000 })
```

Default `maxPages` should be high and finite, or unbounded with the signal required. An infinite loop on a bad cursor is a support problem. See [sub-millisecond timestamps](../bugs/submillisecond-timestamps.md).

## Constraints

- The iterator uses the same `sorts` and `query` on every step. It does not close over a builder that the caller mutates later. Read the builder at the start of each step the same way `paginate` does today (immutable Kysely builders).
- Backward iteration is `direction: 'prev'` starting from a cursor, not the default.
- Do not prefetch the next page unless asked. A `prefetch: true` option doubles connections and surprises pool users.

## Test

A sqlite walk of 15 fixture rows with `limit: 4` yields four pages, the last with `hasNextPage: false`, and the concatenated ids match a single `ORDER BY`. `maxPages: 1` yields one page and stops even when `nextPage` is set.
