# Duplicate output keys collapse the cursor

**Kind:** Bug
**Status:** Open
**Reproduction:**

- `test/reproductions/sql-clauses.test.ts` (`visits every row when two sort keys share an output name`)
- `test/reproductions/cursor-tokens.test.ts` (`sort signature changes when the column changes and the output name does not`)

## Summary

Cursor field names come from `output`, or from the last segment of `col`. Two keys that resolve to the same name overwrite each other in the payload. The sort signature hashes that output name and ignores `col` whenever `output` is set, so two different columns with the same alias share a signature.

## What goes wrong

`resolveCursor` builds `k` with `Object.fromEntries`. This sort list is legal at runtime:

```ts
{ col: 'links.author_id', output: 'id', dir: 'asc', notNull: true },
{ col: 'links.id', dir: 'asc' },
```

Both names are `id`. For the row `{ author_id: 1, id: 10 }` the payload is `{ id: 10 }`. The predicate compares `author_id` and `id` to `10`.

Rows `(author_id, id)` = `(1, 10)`, `(1, 11)`, `(2, 1)`, page size 1. The real order is `[10, 11, 1]`. The walk returns `[10]` and then an empty page.

The signature has the same hole:

`sortSignature` in `src/cursor.ts` hashes the output name and ignores `col` when `output` is set:

```ts
const sig = sorts
  .map((s) => `${'output' in s ? s.output : s.col}:${s.dir ?? 'asc'}:${s.nulls ?? NULLS_SIG_OMITTED}`)
  .join('|')
return createHash('sha256').update(sig).digest('hex').slice(0, 8)
```

These two sorts hash to the same 8 hex characters (`c463e5b1` at the time of writing):

```ts
{ col: 'posts.created_at', output: 'ts', dir: 'desc' }
{ col: 'posts.updated_at', output: 'ts', dir: 'desc' }
```

A token from a `created_at` feed is accepted by an `updated_at` feed. The hash is 32 bits. A collision fails open: the token is accepted and the page is wrong. Distinct output names that still hide different columns collide without any hash accident.

`notNull` is also omitted from the signature. That part is safe when the flag is accurate, because the cursor values do not change. See [notNull is unchecked](../design/not-null-is-unchecked.md).

## Direction

Reject a sort list whose output names are not unique (`INVALID_SORT`) before any query runs. Include the column expression and the output name in the signature, and store the full preimage or the full hash. Eight hex characters is shorter than the SuperJSON body and is the field that decides whether a token is for this screen.
