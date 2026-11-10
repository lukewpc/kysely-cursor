# Hybrid row compare

**Kind:** Idea
**Related:** [nullable key forces the slow predicate](../design/nullable-key-forces-null-safe-predicate.md)

## Proposal

When a non-null uniform prefix is followed by a nullable key, seek with row compare on the prefix and use the null-safe predicate only for the tie.

Sorts: `created_at DESC` (`notNull: true`), `status ASC` (nullable), `id DESC`.

Cursor `(t, s, i)` with `s` non-null:

```sql
(created_at) < (@t)
OR (
  created_at = @t
  AND <null-safe predicate on (status, id) for cursor (s, i)>
)
```

Postgres can range-scan `(created_at)` for the first arm and only apply the status/`id` tree to the tie group. That is the common feed: time is non-null, a middle key is not, `id` breaks ties.

## Constraints

- If the cursor value for any prefix column is null, stay on the full null-safe tree. `classifyKeyset` already does this for the whole list.
- Explicit `nulls` on a prefix column stays null-safe. The hybrid starts at the first key that is not in the fast set.
- Row compare still requires a uniform direction on the prefix. A prefix whose directions mix uses plain `OR` for the prefix plus the null-safe tail.
- MySQL should not get row compare on the prefix until a bench says the outer `OR` still seeks. The hybrid can use plain comparisons (`created_at < @t`) without tuples.
- The tail predicate is `buildCursorPredicateRecursive` starting at the nullable index, not a second copy of the null rules.

## Test

Extend the dialect walk with `created_at` non-null, `rating` nullable, `id` non-null, and assert the same ids as the null-safe walk. Snapshot the SQL so the prefix is a comparison and the tail still has `IS NULL`.
