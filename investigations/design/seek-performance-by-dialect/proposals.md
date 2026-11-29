# Proposals: seek-performance-by-dialect

## Options

### Option 1: Keep the dialect predicates

- Change: No runtime change. SQL Server keeps plain OR (col < v OR (col = v AND next)); MySQL keeps supportsPlainOrKeyset false so notNull still emits null-safe OR. No UNION ALL kind. Depth growth stays a property of that SQL.
- Files: src/keyset.ts, src/dialect/mysql.ts, src/dialect/mssql.ts
- Risk: SQL Server cursor time can keep growing with depth. A 4.4× deep-page headline can hide that depth 0 and some short walks lose to OFFSET. No stored plan, so the non-seek cost stays inferred.
- Rejected because: Not recorded.

### Option 2: Default SQL Server UNION ALL

- Change: Wrap the user select as prefix range arms and make that the SQL Server auto path, leaving portable on plain OR. MySQL only after its own bench. Needs a new keysetStrategy and a subquery where() cannot emit.
- Files: src/keyset.ts, src/dialect/base.ts, src/types.ts, src/dialect/mssql.ts
- Risk: The wrap, per-arm LIMIT n+1, prev-page inversion, and preexisting ORDER BY can change pages. No depth-2000 bench or stored EXPLAIN justifies a new default.
- Rejected because: Design contract, not a bug. The idea already gates UNION ALL on keysetStrategy: 'union' until a bench wins; shipping it rewrites the documented SQL.

### Option 3: MySQL notNull leaves null-safe OR

- Change: Set supportsPlainOrKeyset or supportsRowValueCompare so notNull: true emits plain OR or row compare on MySQL, matching the other dialects' fast path.
- Files: src/dialect/mysql.ts, src/keyset.ts
- Risk: mysql.ts records that both shapes regressed at depth. The 108× deep-page number is the null-safe plan; flipping the flag makes that win the thing under test.
- Rejected because: The note, README, and dialect comment say plain OR and row compare planned worse, so notNull must not change MySQL SQL.


## Recommendation

Leave the keyset contract: SQL Server stays on plain OR, MySQL stays on null-safe OR even with notNull, and UNION ALL stays the separate idea until a bench justifies keysetStrategy: 'union'.

## Why

Design, not a wrong page. selectKeysetStrategy returns plain_or on SQL Server and null_safe_or on MySQL, and the keyset tests lock both. The baseline matches: mssql cursor 2.07ms, 2.50ms, 5.86ms, still 4.35× versus offset 25.5ms at depth 500. Depth-0 and short-walk losses are already published. There is no stored EXPLAIN, so the non-seek sentence is an inference. The predicate contract stays.

## Out of scope

Do not replace SQL Server plain OR with UNION ALL or row compare to flatten 2.07→5.86ms, and do not move MySQL off null-safe OR when notNull is true. Those MySQL shapes planned worse. Do not treat the inferred non-seek plan, or depth 0 losing to OFFSET, as a failing page.
