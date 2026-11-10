# defineSorts helper

**Kind:** Idea

## Proposal

Callers write `as const` on every sort list so the tuple stays narrow enough for `SortSet`. A helper that returns the tuple keeps the literals without the assertion:

```ts
const sorts = defineSorts([
  { col: 'posts.created_at', dir: 'desc', notNull: true },
  { col: 'posts.id', dir: 'desc' },
])
```

`defineSorts` is an identity function with a const type parameter:

```ts
export const defineSorts = <const S>(sorts: S) => sorts
```

Inference against the query still happens at the `paginate` call. The helper only freezes the literals. If `S` does not match `SortSet<DB, TB, O>`, the error stays on the `paginate` argument, which is the line the caller is looking at.

## Constraints

- Do not validate columns inside `defineSorts`. It does not know the query.
- Duplicate output names can be rejected here at runtime, which is earlier than `paginate`. That check belongs with [duplicate output keys](../bugs/duplicate-output-keys.md) either way.
- Document the helper next to the `as const` example so the README has one recommended spelling.

## Test

A type test that `defineSorts([{ col: 'users.id', dir: 'desc' }])` keeps `dir` as `'desc'` and still fails when passed to `paginate` with a nullable final column.
