# kysely-cursor notes

Findings from a pass over the pagination, dialect, and codec code. Each bug, design issue, and idea has its own file.

Reproduction tests live in `test/reproductions/`. They fail on the current implementation. The [verdict](#what-to-fix) says which failures are product bugs and which tests lock a different contract than the one to implement.

|                             |                                                          |
| --------------------------- | -------------------------------------------------------- |
| [What to fix](#what-to-fix) | Ranked verdict on the filed bugs                         |
| [Bugs](#bugs)               | Wrong pages, bad tokens, or a throw on the wrong request |
| [Design](#design)           | Contracts and structure that cause sharp edges           |
| [Ideas](#ideas)             | Capabilities that are not in the library yet             |

## What to fix

Eight of the ten filed bugs are real. Three of them skip or replay rows and come first. Two are accurate observations that stay notes.

### Fix these

1. **[Sub-millisecond timestamps](./bugs/submillisecond-timestamps.md).** The quick start sorts a `Date`. Postgres `timestamptz`, MySQL `DATETIME(fsp > 3)`, and SQL Server `datetime2` store finer values. `node-pg` returns a millisecond `Date`, the cursor stores that, and the next seek matches the boundary row again. A walk of two microsecond rows comes back `[1, 1, 1, 1]`. Millisecond values are fine. The library cannot recover digits the driver already dropped. Document this next to the `Date` example, and page those columns through a full-precision string. `test/reproductions/timestamp-precision.test.ts` requires the default `Date` path to return `[1, 2]`, which stays red until that string projection exists.

2. **[Existing `ORDER BY`, `OFFSET`, and SQL Server `LIMIT`](./bugs/preexisting-order-limit-offset.md).** `paginate` appends sorts and never calls `clearOrderBy`, `clearLimit`, or `clearOffset`. Kysely appends `orderBy` and replaces `limit` on Postgres, MySQL, and SQLite. A query that already has `.orderBy('pinned', 'desc')` is ordered by `pinned` and then the cursor keys, while the seek only mentions the cursor keys, so rows disappear (`[2, 1]` instead of `[4, 3, 2, 1]`). A leftover `.offset()` skips after the seek. On SQL Server, `applyLimit` uses `top()` / `fetch()` and the compiler still emits a previous `limit` or `offset`, which SQL Server rejects. Clear those three clauses in `paginate`, or throw `INVALID_SORT` when they are already set. The SQL Server tests call `applyLimit` directly, so a clear inside `paginate` leaves them red.

3. **[Duplicate output names](./bugs/duplicate-output-keys.md).** `resolveCursor` builds `k` with `Object.fromEntries`, so two sorts that both resolve to `id` store one value and the walk stops after the first row (`[10]` instead of `[10, 11, 1]`). Reject that sort list with `INVALID_SORT`. Making the colliding walk succeed is the wrong fix: both keys read `row.id`, so the cursor never sees `author_id`. The same function ignores `col` once `output` is set, so `{ col: 'posts.created_at', output: 'ts' }` and `{ col: 'posts.updated_at', output: 'ts' }` share a signature. The README says the signature includes column spelling. Put `col` in the hash. The digest `c463e5b1` in the note is the two-key hash (`ts:desc:-|id:desc:-`). The one-key examples there hash to `23a670db`.

4. **[Join column `authors.id` typechecks as result field `id`](./bugs/join-qualified-column-type-hole.md).** `OptionallyQualifiedKey` allows `` `${TB}.${K}` ``, and a joined `TB` is `'posts' | 'authors'`, so `col: 'authors.id'` is a valid sort for the selected field `id`. The cursor reads `row.id` and the `ORDER BY` uses `authors.id`. When those are different columns, pages follow the wrong key and TypeScript accepts it. Disallow a qualified column on a union of tables unless `output` names the selected field. Single-table queries are unaffected.

### Fix, lower impact

5. **[`stashCodec` alone cannot store a token](./bugs/stash-codec-without-superjson.md).** The README example passes the cursor object to `Stash.set`, which takes a string, and `paginate` wraps the throw as `UNEXPECTED_ERROR`. The working pipe is `codecPipe(superJsonCodec, stashCodec(stash))`. Change the example. The reproduction expects the bare codec to succeed, which is the opposite change.

6. **[The same row is encoded once per token](./bugs/edges-reencoded.md).** Real for AES and stash. `resolvePageTokens` and `resolveEdges` each call `encode`. A random IV or a new UUID makes `edges[0].cursor`, `startCursor`, and `endCursor` differ, and the stash writes one entry per call. Every one of those tokens still seeks the same row. The default SuperJSON codec hides it. Encode each distinct row once per call.

7. **[A null tie-breaker fails on the next request](./bugs/null-final-key-deferred-error.md).** `resolveCursor` will put `{ id: null }` in `endCursor`. The next `paginate` throws `INVALID_TOKEN`. TypeScript already forbids a nullable final sort, so this needs a column type that lies or `as any`. Throw on the request that read the row.

### Leave these

8. **[An empty keyset page sets neither flag](./bugs/empty-keyset-page-drops-directions.md).** This disagrees with offset-past-the-end, which sets `hasPrevPage` and leaves `prevPage` empty. A `next` or `prev` seek that returns no rows (rows deleted, or `endCursor` used when `nextPage` is absent) comes back with both flags false. The client still holds the cursor it sent. No rows are wrong. Set the flag only to make the two modes match.

9. **[Missing cursor keys use `in`](./bugs/cursor-key-inherited-properties.md).** `'toString' in payload.k` is true when the field is absent, so a sort output named `toString`, `constructor`, or `valueOf` skips `INVALID_TOKEN` and later binds the inherited function. Ordinary missing keys still throw. `Object.hasOwn` is the right check when that code is already open.

10. **[`PaginationError.name` is `"Error"`](./bugs/pagination-error-name.md).** `instanceof` works, and callers switch on `code`. Setting `this.name` is cosmetic.

### Stay design notes

`notNull: true` dropping real nulls is the documented fast path. The README calls it an opt-in promise, and omitting the flag keeps the null-safe predicate. The reproduction that expects `[3, 1, 2]` would force the flag to be ignored. See [notNull is unchecked](./design/not-null-is-unchecked.md).

Non-scalar cursor values and `maxLimit: 0` are the hardening and config notes in [untrusted cursor values](./design/untrusted-cursor-values.md). Their tests sit in the default suite, so `pnpm test` stays red for work outside the bug list above.

## Bugs

Ordered as in [What to fix](#what-to-fix).

| File                                                                                       | Call  | What breaks                                                                                                  |
| ------------------------------------------------------------------------------------------ | ----- | ------------------------------------------------------------------------------------------------------------ |
| [bugs/submillisecond-timestamps.md](./bugs/submillisecond-timestamps.md)                   | Fix   | `Date` cursors replay rows when the database stores microseconds                                             |
| [bugs/preexisting-order-limit-offset.md](./bugs/preexisting-order-limit-offset.md)         | Fix   | A query that already has `ORDER BY`, `OFFSET`, or (on SQL Server) `LIMIT` is not the page the sorts describe |
| [bugs/duplicate-output-keys.md](./bugs/duplicate-output-keys.md)                           | Fix   | Two sort keys that share an output name collapse to one cursor value                                         |
| [bugs/join-qualified-column-type-hole.md](./bugs/join-qualified-column-type-hole.md)       | Fix   | `authors.id` typechecks as the selected field `id`                                                           |
| [bugs/stash-codec-without-superjson.md](./bugs/stash-codec-without-superjson.md)           | Later | The README's `stashCodec` example cannot store a page token                                                  |
| [bugs/edges-reencoded.md](./bugs/edges-reencoded.md)                                       | Later | The same row is encoded once per token, so AES and stash cursors disagree                                    |
| [bugs/null-final-key-deferred-error.md](./bugs/null-final-key-deferred-error.md)           | Later | A null tie-breaker is minted into `endCursor` and fails on the next request                                  |
| [bugs/empty-keyset-page-drops-directions.md](./bugs/empty-keyset-page-drops-directions.md) | Leave | A keyset seek that returns no rows sets both page flags to false                                             |
| [bugs/cursor-key-inherited-properties.md](./bugs/cursor-key-inherited-properties.md)       | Leave | `'toString' in payload.k` treats a missing key as present                                                    |
| [bugs/pagination-error-name.md](./bugs/pagination-error-name.md)                           | Leave | `PaginationError.name` is `"Error"`                                                                          |

## Design

| File                                                                                                     | Topic                                                       |
| -------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| [design/not-null-is-unchecked.md](./design/not-null-is-unchecked.md)                                     | `notNull: true` drops real nulls                            |
| [design/nullable-key-forces-null-safe-predicate.md](./design/nullable-key-forces-null-safe-predicate.md) | One nullable key forces the slow predicate for every column |
| [design/nulls-first-last-mysql-mssql.md](./design/nulls-first-last-mysql-mssql.md)                       | MySQL and SQL Server place explicit nulls with a leading key |
| [design/seek-performance-by-dialect.md](./design/seek-performance-by-dialect.md)                         | Deep pages are flat on Postgres and grow on SQL Server      |
| [design/untrusted-cursor-values.md](./design/untrusted-cursor-values.md)                                 | Cursor values are `z.any()`, with no token or offset cap    |
| [design/aes-shared-salt.md](./design/aes-shared-salt.md)                                                 | Every app derives AES keys with the same public salt        |
| [design/runtime-dependencies.md](./design/runtime-dependencies.md)                                       | `zod` and `superjson` sit on the request path               |
| [design/sort-key-updates.md](./design/sort-key-updates.md)                                               | Updates to a sort column move a row across the cursor       |
| [design/javascript-sort-test-oracle.md](./design/javascript-sort-test-oracle.md)                         | Dialect tests compare against an in-memory sort             |

## Ideas

| File                                                                       | Proposal                                                    |
| -------------------------------------------------------------------------- | ----------------------------------------------------------- |
| [ideas/union-all-prefix-seeks.md](./ideas/union-all-prefix-seeks.md)       | `UNION ALL` range seeks for SQL Server and MySQL            |
| [ideas/hybrid-row-compare.md](./ideas/hybrid-row-compare.md)               | Row compare on a non-null prefix, null-safe only after that |
| [ideas/nulls-emulation.md](./ideas/nulls-emulation.md)                     | `CASE` / `IIF` null ordering on MySQL and SQL Server        |
| [ideas/full-precision-timestamps.md](./ideas/full-precision-timestamps.md) | Keep microseconds in the cursor                             |
| [ideas/sort-allowlist.md](./ideas/sort-allowlist.md)                       | Map public sort names to columns                            |
| [ideas/define-sorts-helper.md](./ideas/define-sorts-helper.md)             | Build a sort tuple without `as const`                       |
| [ideas/relay-connection.md](./ideas/relay-connection.md)                   | `pageInfo`, optional `totalCount`, `before` + `after`       |
| [ideas/page-async-iterator.md](./ideas/page-async-iterator.md)             | `for await` over pages                                      |
| [ideas/stash-ttl.md](./ideas/stash-ttl.md)                                 | Expiring stash entries                                      |
| [ideas/compiled-sql-snapshots.md](./ideas/compiled-sql-snapshots.md)       | Snapshot the SQL each dialect emits                         |
