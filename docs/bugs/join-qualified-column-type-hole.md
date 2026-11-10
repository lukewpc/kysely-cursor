# A joined table's column typechecks as another table's field

**Kind:** Bug
**Status:** Open
**Reproduction:** `test/reproductions/join-qualified-key.test-d.ts` (`does not treat authors.id as the result field id`)

## Summary

On a join, `col: 'authors.id'` is a valid sort item for the result field `id`. The cursor reads `row.id`. The `ORDER BY` and the seek use `authors.id`. When those are different columns, pages follow the wrong key and TypeScript accepts it.

## What goes wrong

`SortItemFromCol` ties a result key `K` to this column type:

```ts
type OptionallyQualifiedKey<TB, K extends string> = TB extends string ? K | `${TB}.${K}` : K
```

`TB` for an inner join is a union such as `'posts' | 'authors'`. The conditional distributes, so the allowed columns for result field `id` are `'id' | 'posts.id' | 'authors.id'`.

```ts
type DB = {
  posts: { id: number; created_at: Date }
  authors: { id: number; name: string }
}
type Row = { id: number; created_at: Date }

const sorts = [{ col: 'authors.id', dir: 'asc' }]
// Assignable to SortSet<DB, 'posts' | 'authors', Row> today.
```

If the selected `id` is `posts.id`, the runtime key is still `id` (`getSortOutput` takes the last segment). The predicate compares `authors.id` to `posts.id`. This is the same collapsed-value failure as [duplicate output keys](./duplicate-output-keys.md), reached through the type checker instead of a bad `output`.

The safe form is an explicit `output` that names the selected field, with `col` pointing at the SQL expression. The unqualified form should not treat another table's column as that field.

## Direction

When `TB` is a union, a qualified column should match only the result field that came from that table. Requiring `output` for any qualified column on a join is the small rule. A stricter rule is that `posts.id` may fill result key `id` only when `id` was selected from `posts`.

The reproduction is a type test: the assignability of `[{ col: 'authors.id', dir: 'asc' }]` to that `SortSet` is `false`.
