# Sort allowlist for query strings

**Kind:** Idea

## Proposal

HTTP handlers will pass `?sort=created_at&dir=desc`. A helper that maps a public name to a `SortItem`, rejects anything else, and appends the primary key removes the incentive to drop `req.query.sort` into `orderBy`.

```ts
const feedSorts = defineSortAllowlist({
  created_at: { col: 'posts.created_at', notNull: true },
  score: { col: 'posts.score', notNull: true },
  tie: { col: 'posts.id' },
})

const sorts = feedSorts.resolve({
  keys: [{ name: 'created_at', dir: 'desc' }],
})
// [{ col: 'posts.created_at', dir: 'desc', notNull: true }, { col: 'posts.id', dir: 'desc' }]
```

`resolve` always appends `tie` if the caller did not ask for it. Unknown names throw `INVALID_SORT`. `dir` other than `asc` or `desc` throws. Today an unknown direction is treated as `asc` in both `applySort` and the predicate, so a typo is a stable wrong order rather than an error.

## Constraints

- The allowlist is data, not a SQL fragment. `col` values are the same references the paginator already quotes.
- Direction on the tie-breaker should follow the primary key's natural order unless the caller set it. Default `asc` matches "last key unique."
- Output names come from the allowlist entries so two public names cannot collapse to one cursor field. See [duplicate output keys](../bugs/duplicate-output-keys.md).
- This does not replace `SortSet` inference. `resolve` should return a value the paginator accepts for the query the allowlist was built against.

## Test

Unit tests: unknown name, missing tie-breaker gets appended once, `dir: 'DESC'` throws, two entries with the same `output` throw at definition time.
