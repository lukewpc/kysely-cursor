# Discovery investigations

Produced by the investigate-discoveries workflow. Schema: [SCHEMA.md](./SCHEMA.md).

Each directory matches a note under docs/bugs, docs/design, or docs/ideas. A missing phase stays missing. It is not treated as confirmation.

- Notes: 29
- Investigations recorded: 29
- Proposals recorded: 29
- Proofs recorded: 29
- Reviews recorded: 28
- Directories written: 29

## Bugs

### submillisecond-timestamps

- Source: [docs/bugs/submillisecond-timestamps.md](../docs/bugs/submillisecond-timestamps.md)
- Call: fix
- Decision: accept
- Confidence: high
- Investigation: verified
- Review: confirmed
- Proof commands: 2
- Result: [bugs/submillisecond-timestamps/result.md](./bugs/submillisecond-timestamps/result.md)
- Recommendation: Document the microsecond trap and a caller full-precision string (or timestamp(3)) snippet next to the quick-start Date sort, and leave the Date seek unchanged.

### preexisting-order-limit-offset

- Source: [docs/bugs/preexisting-order-limit-offset.md](../docs/bugs/preexisting-order-limit-offset.md)
- Call: fix
- Decision: accept
- Confidence: high
- Investigation: verified
- Review: confirmed
- Proof commands: 2
- Result: [bugs/preexisting-order-limit-offset/result.md](./bugs/preexisting-order-limit-offset/result.md)
- Recommendation: Clear orderBy, limit, and offset in paginate before applySort, and clear limit and offset in base and SQL Server applyLimit so a direct applyLimit drops a previous LIMIT or OFFSET; document that replacement.

### duplicate-output-keys

- Source: [docs/bugs/duplicate-output-keys.md](../docs/bugs/duplicate-output-keys.md)
- Call: fix
- Decision: accept
- Confidence: medium
- Investigation: verified
- Review: partial
- Proof commands: 4
- Result: [bugs/duplicate-output-keys/result.md](./bugs/duplicate-output-keys/result.md)
- Recommendation: Throw INVALID_SORT from assertLimitSorts when two sorts share an output name, and include col in sortSignature when output is set, still sliced to eight hex digits.

### join-qualified-column-type-hole

- Source: [docs/bugs/join-qualified-column-type-hole.md](../docs/bugs/join-qualified-column-type-hole.md)
- Call: fix
- Decision: accept
- Confidence: high
- Investigation: verified
- Review: confirmed
- Proof commands: 2
- Result: [bugs/join-qualified-column-type-hole/result.md](./bugs/join-qualified-column-type-hole/result.md)
- Recommendation: In src/sorting.ts, stop OptionallyQualifiedKey from distributing over a joined table union so a qualified column is legal only with output, and leave single-table columns and the seek runtime unchanged.

### stash-codec-without-superjson

- Source: [docs/bugs/stash-codec-without-superjson.md](../docs/bugs/stash-codec-without-superjson.md)
- Call: later
- Decision: accept
- Confidence: high
- Investigation: verified
- Review: confirmed
- Proof commands: 1
- Result: [bugs/stash-codec-without-superjson/result.md](./bugs/stash-codec-without-superjson/result.md)
- Recommendation: Later, replace the commented README stash example with codecPipe(superJsonCodec, stashCodec(stash)); leave the codec, the error wrap, and the red reproduction unchanged.

### edges-reencoded

- Source: [docs/bugs/edges-reencoded.md](../docs/bugs/edges-reencoded.md)
- Call: later
- Decision: accept
- Confidence: high
- Investigation: verified
- Review: confirmed
- Proof commands: 2
- Result: [bugs/edges-reencoded/result.md](./bugs/edges-reencoded/result.md)
- Recommendation: Later, encode each distinct page row once in the paginator and reuse that string for startCursor, endCursor, nextPage, prevPage, and edges[i].cursor; add one README sentence for that equality and do not add a connection API.

### null-final-key-deferred-error

- Source: [docs/bugs/null-final-key-deferred-error.md](../docs/bugs/null-final-key-deferred-error.md)
- Call: later
- Decision: accept
- Confidence: medium
- Investigation: verified
- Review: partial
- Proof commands: 2
- Result: [bugs/null-final-key-deferred-error/result.md](./bugs/null-final-key-deferred-error/result.md)
- Recommendation: Defer an INVALID_TOKEN throw in resolveCursor for a null final key until the README error table lists it; do not add nullable tie-breaker seeks.

### empty-keyset-page-drops-directions

- Source: [docs/bugs/empty-keyset-page-drops-directions.md](../docs/bugs/empty-keyset-page-drops-directions.md)
- Call: leave
- Decision: accept
- Confidence: high
- Investigation: verified
- Review: confirmed
- Proof commands: 3
- Result: [bugs/empty-keyset-page-drops-directions/result.md](./bugs/empty-keyset-page-drops-directions/result.md)
- Recommendation: Leave empty next and prev keyset pages with both flags false and no tokens; do not change paginate to satisfy the reproduction.

### cursor-key-inherited-properties

- Source: [docs/bugs/cursor-key-inherited-properties.md](../docs/bugs/cursor-key-inherited-properties.md)
- Call: leave
- Decision: accept
- Confidence: high
- Investigation: verified
- Review: confirmed
- Proof commands: 1
- Result: [bugs/cursor-key-inherited-properties/result.md](./bugs/cursor-key-inherited-properties/result.md)
- Recommendation: Leave the four `in` checks unchanged so an omitted prototype name does not start throwing INVALID_TOKEN.

### pagination-error-name

- Source: [docs/bugs/pagination-error-name.md](../docs/bugs/pagination-error-name.md)
- Call: leave
- Decision: accept
- Confidence: high
- Investigation: verified
- Review: confirmed
- Proof commands: 1
- Result: [bugs/pagination-error-name/result.md](./bugs/pagination-error-name/result.md)
- Recommendation: Leave PaginationError unchanged: do not assign this.name, and keep identifying thrown errors with instanceof and code.

## Design

### not-null-is-unchecked

- Source: [docs/design/not-null-is-unchecked.md](../docs/design/not-null-is-unchecked.md)
- Call: design
- Decision: accept
- Confidence: medium
- Investigation: verified
- Review: partial
- Proof commands: 2
- Result: [design/not-null-is-unchecked/result.md](./design/not-null-is-unchecked/result.md)
- Recommendation: Leave the code: notNull: true remains an unchecked fast path, and null rows stay in the walk only when the flag is omitted.

### nullable-key-forces-null-safe-predicate

- Source: [docs/design/nullable-key-forces-null-safe-predicate.md](../docs/design/nullable-key-forces-null-safe-predicate.md)
- Call: design
- Decision: accept
- Confidence: high
- Investigation: verified
- Review: confirmed
- Proof commands: 2
- Result: [design/nullable-key-forces-null-safe-predicate/result.md](./design/nullable-key-forces-null-safe-predicate/result.md)
- Recommendation: Leave the all-or-nothing null-safe contract; do not patch emission, and keep hybrid prefix seek as its own idea.

### nulls-first-last-mysql-mssql

- Source: [docs/design/nulls-first-last-mysql-mssql.md](../docs/design/nulls-first-last-mysql-mssql.md)
- Call: design
- Decision: accept
- Confidence: high
- Investigation: verified
- Review: confirmed
- Proof commands: 1
- Result: [design/nulls-first-last-mysql-mssql/result.md](./design/nulls-first-last-mysql-mssql/result.md)
- Recommendation: Keep the documented contract: explicit nulls on MySQL and SQL Server continue to throw INVALID_SORT in applySort, and omitted nulls stay on each engine's default.

### seek-performance-by-dialect

- Source: [docs/design/seek-performance-by-dialect.md](../docs/design/seek-performance-by-dialect.md)
- Call: design
- Decision: accept
- Confidence: high
- Investigation: verified
- Review: confirmed
- Proof commands: 2
- Result: [design/seek-performance-by-dialect/result.md](./design/seek-performance-by-dialect/result.md)
- Recommendation: Leave the keyset contract: SQL Server stays on plain OR, MySQL stays on null-safe OR even with notNull, and UNION ALL stays the separate idea until a bench justifies keysetStrategy: 'union'.

### untrusted-cursor-values

- Source: [docs/design/untrusted-cursor-values.md](../docs/design/untrusted-cursor-values.md)
- Call: design
- Decision: accept
- Confidence: high
- Investigation: verified
- Review: confirmed
- Proof commands: 2
- Result: [design/untrusted-cursor-values/result.md](./design/untrusted-cursor-values/result.md)
- Recommendation: Leave cursor decoding and createPaginator unchanged so z.any() keys, optional unlimited maxLimit, and INVALID_LIMIT for a bad maxLimit stay the contract; keep both cursor-token reproductions red.

### aes-shared-salt

- Source: [docs/design/aes-shared-salt.md](../docs/design/aes-shared-salt.md)
- Call: design
- Decision: accept
- Confidence: high
- Investigation: verified
- Review: confirmed
- Proof commands: 1
- Result: [design/aes-shared-salt/result.md](./design/aes-shared-salt/result.md)
- Recommendation: Leave createAesCodec(secret) as specified: the shared salt, cached scrypt key, length-only check, and standard base64 stay; do not patch this design note.

### runtime-dependencies

- Source: [docs/design/runtime-dependencies.md](../docs/design/runtime-dependencies.md)
- Call: design
- Decision: accept
- Confidence: medium
- Investigation: verified
- Review: partial
- Proof commands: 3
- Result: [design/runtime-dependencies/result.md](./design/runtime-dependencies/result.md)
- Recommendation: Keep the published contract: the default codec stays SuperJSON then base64url, Zod stays the envelope check, and superjson and zod stay required dependencies.

### sort-key-updates

- Source: [docs/design/sort-key-updates.md](../docs/design/sort-key-updates.md)
- Call: design
- Decision: unreviewed
- Confidence: low
- Investigation: verified
- Review: missing
- Proof commands: 2
- Result: [design/sort-key-updates/result.md](./design/sort-key-updates/result.md)
- Recommendation: Keep the strict-after keyset seek and add one README FAQ sentence: a mutable sort column can skip or repeat a row, and the caller owns any snapshot transaction.

### javascript-sort-test-oracle

- Source: [docs/design/javascript-sort-test-oracle.md](../docs/design/javascript-sort-test-oracle.md)
- Call: design
- Decision: accept
- Confidence: high
- Investigation: verified
- Review: confirmed
- Proof commands: 2
- Result: [design/javascript-sort-test-oracle/result.md](./design/javascript-sort-test-oracle/result.md)
- Recommendation: Do not patch src/; keep engine ORDER BY as the contract, and in tests add compile() SQL snapshots plus one nullable expected id list from an ORDER BY the test writes itself.

## Ideas

### union-all-prefix-seeks

- Source: [docs/ideas/union-all-prefix-seeks.md](../docs/ideas/union-all-prefix-seeks.md)
- Call: idea
- Decision: accept
- Confidence: high
- Investigation: verified
- Review: confirmed
- Proof commands: 1
- Result: [ideas/union-all-prefix-seeks/result.md](./ideas/union-all-prefix-seeks/result.md)
- Recommendation: Defer UNION ALL prefix seeks and keep today's WHERE strategies; the smallest later API is opt-in keysetStrategy: 'union', not a SQL Server or MySQL default.

### hybrid-row-compare

- Source: [docs/ideas/hybrid-row-compare.md](../docs/ideas/hybrid-row-compare.md)
- Call: idea
- Decision: revise
- Confidence: high
- Investigation: verified
- Review: confirmed
- Proof commands: 1
- Result: [ideas/hybrid-row-compare/result.md](./ideas/hybrid-row-compare/result.md)
- Recommendation: Leave emitKeysetPredicate on the full null-safe tree. Keep hybrid-row-compare as an idea; a compile proof that the prefix is not split does not require an emission change.

### nulls-emulation

- Source: [docs/ideas/nulls-emulation.md](../docs/ideas/nulls-emulation.md)
- Call: idea
- Decision: accept
- Confidence: high
- Investigation: verified
- Review: confirmed
- Proof commands: 2
- Result: [ideas/nulls-emulation/result.md](./ideas/nulls-emulation/result.md)
- Recommendation: Build the emulation in applySort with no new option: when supportsNullSortDirective is false and nulls is set, emit a leading non-cursor IS NULL or IIF key, and enable the existing explicit-nulls tests on MySQL and SQL Server.

### full-precision-timestamps

- Source: [docs/ideas/full-precision-timestamps.md](../docs/ideas/full-precision-timestamps.md)
- Call: idea
- Decision: accept
- Confidence: high
- Investigation: verified
- Review: confirmed
- Proof commands: 1
- Result: [ideas/full-precision-timestamps/result.md](./ideas/full-precision-timestamps/result.md)
- Recommendation: Build only the quick-start snippet that uses the existing output field for a full-precision string, and defer precision: 'text'.

### sort-allowlist

- Source: [docs/ideas/sort-allowlist.md](../docs/ideas/sort-allowlist.md)
- Call: idea
- Decision: accept
- Confidence: medium
- Investigation: verified
- Review: partial
- Proof commands: 1
- Result: [ideas/sort-allowlist/result.md](./ideas/sort-allowlist/result.md)
- Recommendation: Defer defineSortAllowlist. Keep non-'desc' directions as asc on the SortSet path; when the helper is added, reject bad dirs only in resolve and append the tie as asc unless the caller set it.

### define-sorts-helper

- Source: [docs/ideas/define-sorts-helper.md](../docs/ideas/define-sorts-helper.md)
- Call: idea
- Decision: accept
- Confidence: high
- Investigation: verified
- Review: confirmed
- Proof commands: 2
- Result: [ideas/define-sorts-helper/result.md](./ideas/define-sorts-helper/result.md)
- Recommendation: Build defineSorts as <const S>(sorts: S) => sorts, make that the README's only sort-list spelling, and keep SortSet checks on paginate.

### relay-connection

- Source: [docs/ideas/relay-connection.md](../docs/ideas/relay-connection.md)
- Call: idea
- Decision: accept
- Confidence: high
- Investigation: verified
- Review: confirmed
- Proof commands: 2
- Result: [ideas/relay-connection/result.md](./ideas/relay-connection/result.md)
- Recommendation: Defer the Relay connection. The smallest later API is paginateConnection returning only edges and pageInfo, leaving paginate and paginateWithEdges unchanged.

### page-async-iterator

- Source: [docs/ideas/page-async-iterator.md](../docs/ideas/page-async-iterator.md)
- Call: idea
- Decision: accept
- Confidence: high
- Investigation: verified
- Review: confirmed
- Proof commands: 1
- Result: [ideas/page-async-iterator/result.md](./ideas/page-async-iterator/result.md)
- Recommendation: Defer pages(); if built later, add only an async generator that re-calls paginate with a required finite maxPages and an optional AbortSignal, and do not prefetch.

### stash-ttl

- Source: [docs/ideas/stash-ttl.md](../docs/ideas/stash-ttl.md)
- Call: idea
- Decision: accept
- Confidence: high
- Investigation: verified
- Review: confirmed
- Proof commands: 1
- Result: [ideas/stash-ttl/result.md](./ideas/stash-ttl/result.md)
- Recommendation: Defer stash expiry: keep two-arg set, and later add only optional stashCodec(stash, { ttlSec }) that forwards { ttlSec } with no sliding refresh and no default expiry.

### compiled-sql-snapshots

- Source: [docs/ideas/compiled-sql-snapshots.md](../docs/ideas/compiled-sql-snapshots.md)
- Call: idea
- Decision: accept
- Confidence: high
- Investigation: verified
- Review: confirmed
- Proof commands: 2
- Result: [ideas/compiled-sql-snapshots/result.md](./ideas/compiled-sql-snapshots/result.md)
- Recommendation: Add one compile-only test of inline SQL for today's emit shapes on clean builders, and leave the SQL Server leftover-clause reproductions and all runtime code unchanged.
