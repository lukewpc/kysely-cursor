# kysely-cursor notes

Findings from a pass over the pagination, dialect, and codec code. Each bug, design issue, and idea has its own file.

Reproduction tests live in `test/reproductions/`. They assert the behavior described in the bug notes, and they fail on the current implementation. `pnpm test` stays red until those bugs are fixed or the assertions are updated to match a chosen fix.

|                   |                                                          |
| ----------------- | -------------------------------------------------------- |
| [Bugs](#bugs)     | Wrong pages, bad tokens, or a throw on the wrong request |
| [Design](#design) | Contracts and structure that cause sharp edges           |
| [Ideas](#ideas)   | Capabilities that are not in the library yet             |

## Bugs

| File                                                                                       | What breaks                                                                                                  |
| ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------ |
| [bugs/submillisecond-timestamps.md](./bugs/submillisecond-timestamps.md)                   | `Date` cursors replay rows when the database stores microseconds                                             |
| [bugs/preexisting-order-limit-offset.md](./bugs/preexisting-order-limit-offset.md)         | A query that already has `ORDER BY`, `OFFSET`, or (on SQL Server) `LIMIT` is not the page the sorts describe |
| [bugs/duplicate-output-keys.md](./bugs/duplicate-output-keys.md)                           | Two sort keys that share an output name collapse to one cursor value                                         |
| [bugs/join-qualified-column-type-hole.md](./bugs/join-qualified-column-type-hole.md)       | `authors.id` typechecks as the selected field `id`                                                           |
| [bugs/edges-reencoded.md](./bugs/edges-reencoded.md)                                       | The same row is encoded once per token, so AES and stash cursors disagree                                    |
| [bugs/stash-codec-without-superjson.md](./bugs/stash-codec-without-superjson.md)           | The README's `stashCodec` example cannot store a page token                                                  |
| [bugs/null-final-key-deferred-error.md](./bugs/null-final-key-deferred-error.md)           | A null tie-breaker is minted into `endCursor` and fails on the next request                                  |
| [bugs/cursor-key-inherited-properties.md](./bugs/cursor-key-inherited-properties.md)       | `'toString' in payload.k` treats a missing key as present                                                    |
| [bugs/pagination-error-name.md](./bugs/pagination-error-name.md)                           | `PaginationError.name` is `"Error"`                                                                          |
| [bugs/empty-keyset-page-drops-directions.md](./bugs/empty-keyset-page-drops-directions.md) | A keyset seek that returns no rows sets both page flags to false                                             |

## Design

| File                                                                                                     | Topic                                                       |
| -------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| [design/not-null-is-unchecked.md](./design/not-null-is-unchecked.md)                                     | `notNull: true` drops real nulls                            |
| [design/nullable-key-forces-null-safe-predicate.md](./design/nullable-key-forces-null-safe-predicate.md) | One nullable key forces the slow predicate for every column |
| [design/nulls-first-last-mysql-mssql.md](./design/nulls-first-last-mysql-mssql.md)                       | MySQL and SQL Server reject `nulls`                         |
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
