# Action items

Follow-ups from the review of the implementation commits. Each item names the commit it comes from.

## Stash example

Commit `25d5752`.

- [ ] In the README codecs example, keep the Redis `get` / `set` inside `stashCodec`, and put that codec inside the pipe:

  ```ts
  cursorCodec: codecPipe(superJsonCodec, stashCodec({
    get: (k) => redis.get(k),
    set: (k, v) => redis.set(k, v),
  }))
  ```

- [ ] Leave the example commented, next to the encrypt example. `set` receives a string because `superJsonCodec` has already run.
- [ ] Leave `stashCodec` itself unchanged. A bare `stashCodec` stays a broken cursor codec. `test/reproductions/cursor-tokens.test.ts` (`stashCodec used as cursorCodec round-trips a page`) stays red.

## Sort-key FAQ

Commit `512e2f6`.

- [ ] Rewrite the FAQ item so it states two rules:
  - The sort list is fixed for the walk. Columns, directions, `output`, and `nulls` are part of the token. A different list fails decode on purpose.
  - A change to the values in those columns between pages can skip or repeat a row. A key that moves forward can show the row again. A key that moves backward can miss it.
- [ ] Say that this library opens no transaction.
- [ ] Say that a transaction the caller holds around the walk can hide other sessions' commits, using whatever isolation that engine has.
- [ ] Say that an update issued inside that same transaction still moves the row relative to the cursor.
- [ ] Drop the unexplained phrase "snapshot transaction". Do not present `REPEATABLE READ` or `SNAPSHOT` as available on every dialect. Do not say `paginate` opens a transaction.
- [ ] Leave the Why keyset sentence unchanged. It names inserts and deletes only.

## Qualified-column type tests

Commit `9851e8f`.

The change is: on a join the table parameter is a union, so the old conditional made `authors.id` legal for the result field `id` while the cursor read `row.id`. `any` still allows a qualified column. A union allows only the bare key. One concrete table still allows `table.column`. A qualified column on a join stays legal when `output` is set.

- [ ] Add a type test that a single-table qualified column (`users.created_at` with no `output`) is legal.
- [ ] Add a type test that a join qualified column with `output` (`col: 'authors.id', output: 'id'`) is legal.
- [ ] Add a type test that `SortSet<any, …>` still accepts a qualified column.
- [ ] Keep the existing negative test: `authors.id` without `output` is an error (`test/reproductions/join-qualified-key.test-d.ts`).

## SQL snapshot comment

Commit `bdb1427`.

- [ ] Remove the file comment and any test title that pin kysely peer `>=0.28.6` or resolved `0.29.4`. Those lines go stale on the next bump. The version stays in `package.json`.
- [ ] Keep the six inline SQL cases on clean builders: row compare, plain OR, the null-safe tree, previous-page inversion, SQL Server `TOP`, and `OFFSET/FETCH`.

## Outer clause clears

Commit `05a52d0`.

The clears hit only the builder passed to `paginate`. A `LIMIT` or `ORDER BY` inside a derived table or CTE stays. `clearLimit` does not remove a preexisting `.top()`.

- [ ] Add a test that an inner subquery `LIMIT` and `ORDER BY` survive `paginate`, while an outer `orderBy` and `offset` are replaced.
- [ ] Add a compile test for a builder that already has `.top()` before SQL Server `applyLimit`, and record whether a second `top` or `fetch` is emitted.
- [ ] State that contract in the README next to the sentence that sorts replace `ORDER BY` and the paginator replaces limit and offset.

## `defineSorts` errors at the definition

Commit `7864a09`.

`<const S>(sorts: S) => sorts` only freezes `dir` and `notNull`. It cannot know whether the final column is nullable, because that depends on the selected row type, which `paginate` has and the helper does not.

- [ ] Change `defineSorts` so it takes the row type (database, table, selected row) and returns a `SortSet`. An invalid list, including a nullable final column, fails at the call to `defineSorts`.
- [ ] Point the README Quick start and Sorts examples at that signature.
- [ ] Move the type test that a nullable final column is rejected from the `paginate` argument to the `defineSorts` argument. Keep the check that `dir` stays `'desc'` and `notNull` stays `true`.

## Timestamp advice

Commit `e24d415`, read with the string-projection section from `ad46f25`.

- [ ] Lead the Quick start warning with the query projection: select the timestamp as text (`created_at::text` on Postgres), leave `col` on the timestamp column, and set `output` to that string.
- [ ] Mention `timestamp(3)`, `datetime2(3)`, and `DATETIME(3)` only as the option for when millisecond precision is enough.
- [ ] Leave the Date seek unchanged. Leave `test/reproductions/timestamp-precision.test.ts` red on the Date path.

## Deferred reviews

Do these as review passes before changing the code further.

### Encode-once cursors

Commit `446ba6f`.

- [ ] Review one encoded string per exposed page index, including the shared string when the first and last index are the same row.
- [ ] Review `paginateWithEdges` no longer calling `paginate`, and which error message wraps an encode failure (`Failed to paginate` versus `Failed to generate edges`).
- [ ] Review that `assertLimitSorts` still runs on both entry points, and that a one-row edges page writes one stash key.

### Nulls emulation

Commit `0a15166`.

- [ ] Review the leading `(col IS NULL)` key on MySQL and the `IIF(col IS NULL, 1, 0)` key on SQL Server against the seek predicate.
- [ ] Review a previous page after `invertSorts`: the leading key must use the already-flipped `nulls` value (`last` sorts ASC, `first` sorts DESC).
- [ ] Review that omitted `nulls` add no leading key, and that Postgres and SQLite stay on `NULLS FIRST` / `NULLS LAST`.
- [ ] This change is breaking: MySQL and SQL Server no longer throw `INVALID_SORT` when `nulls` is set.
