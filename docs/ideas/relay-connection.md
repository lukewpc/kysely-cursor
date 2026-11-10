# Relay connection shape

**Kind:** Idea
**Related:** [edges re-encoded](../bugs/edges-reencoded.md), [empty keyset page](../bugs/empty-keyset-page-drops-directions.md)

## Proposal

`paginateWithEdges` is close to a Relay connection and is not one. Group the flags the connection spec puts on `pageInfo`, and add the two fields callers end up writing themselves.

```ts
type Connection<T> = {
  edges: { node: T; cursor: string }[]
  pageInfo: {
    hasNextPage: boolean
    hasPrevPage: boolean
    startCursor?: string
    endCursor?: string
  }
  totalCount?: number
}
```

`startCursor` must be `edges[0].cursor` and `endCursor` must be `edges.at(-1).cursor` whenever the page is non-empty. That is blocked on encoding each row once.

`totalCount` is opt-in. It is a second query, `SELECT count(*) FROM (<user query without order/limit>)`, and it is allowed to be approximate later. Default off. The count must use the same filters and must not use the keyset `WHERE`, or the total shrinks on page 2.

Accept `before` and `after` together as a range: `after` is `nextPage`, `before` is an exclusive end. Today a request has one of `nextPage`, `prevPage`, or `offset`. A range is `WHERE seekAfter AND seekBefore` plus `ORDER BY` in the forward direction and `LIMIT n + 1`. `prevPage` stays as "flip the sort and seek," which is a different operation from `before`.

## Constraints

- Do not remove `paginate`'s flat result. Add `paginateConnection` or a `connection: true` result so existing callers keep `items` and top-level flags.
- `totalCount` on a query that already has `GROUP BY` or `DISTINCT` needs the count to wrap the filtered select. Document that the helper strips order, limit, and offset before counting. See [existing clauses](../bugs/preexisting-order-limit-offset.md).
- Empty connections use `hasNextPage` / `hasPrevPage` from the cursor direction, with both cursors omitted. See [empty keyset page](../bugs/empty-keyset-page-drops-directions.md).

## Test

A type test for the connection result, plus a runtime test that `pageInfo.startCursor === edges[0].cursor` under `createAesCodec`. The edges reproduction already asserts that equality and fails today.
