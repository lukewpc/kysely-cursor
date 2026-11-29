# Proposals: javascript-sort-test-oracle

## Options

### Option 1: Second oracle in tests

- Change: Keep the walk tests and leave src/ unchanged. Add inline compile() snapshots per dialect for the null-safe tree, plain OR, row compare, prev-page inversion, and SQL Server TOP vs OFFSET/FETCH. For one nullable sort, expected ids come from an engine ORDER BY the test writes, not compareRows or applySort. compareRows stays a comment on the rules.
- Files: test/dialect/shared.ts, test/dialect/sql-snapshots.test.ts
- Risk: Inline SQL pins Kysely quoting and placeholders and must change on a compiler bump. The live ORDER BY check is wrong if it calls applySort. It also needs a running dialect, unlike compile() snapshots.
- Rejected because: Not recorded.

### Option 2: Leave the JS oracle

- Change: Change nothing in src/ or the dialect walks. Page order remains the engine result of applySort. compareRows stays the only expected-id list.
- Files: none
- Risk: A null, direction, or collation rule shared with compareRows still passes. A dropped NULLS LAST or LIMIT beside SQL Server TOP stays invisible because these queries never snapshot SQL or start with a limit.
- Rejected because: The product contract can stay and the hole should not. Direction already says compareRows must not be the only oracle.

### Option 3: Make the two sorts agree

- Change: Rewrite applySort or compareRows until the current id assertions agree, or clearLimit and clearOffset inside paginate so a prior LIMIT cannot sit beside SQL Server TOP.
- Files: src/paginator.ts, src/dialect/base.ts, src/dialect/mssql.ts, test/dialect/shared.ts
- Risk: JavaScript collation, including Chloé, becomes the library contract. A clear only in paginate leaves test/reproductions/mssql-clauses.test.ts red because those tests call applyLimit directly.
- Rejected because: This is a design note, not a product bug. Making the two sorts agree is the shared mistaken rule. Clearing clauses in paginate is the other bug.


## Recommendation

Do not patch src/; keep engine ORDER BY as the contract, and in tests add compile() SQL snapshots plus one nullable expected id list from an ORDER BY the test writes itself.

## Why

The investigation matches the code and the README. fetchAllPlainSorted sorts an unlimited select with compareRows (JavaScript < and dialect null rules). paginate orders through applySort and applyLimit. The shared builder never sets LIMIT, so LIMIT beside SQL Server TOP is outside these walks. The design call is to keep that engine ORDER BY contract. Direction asks for a second test oracle; an expected list built by applySort would share the mistaken rule.

## Out of scope

Do not teach compareRows a smarter collation or rewrite applySort so the two agree, and do not clear preexisting LIMIT or OFFSET in paginate to expose TOP beside LIMIT. Do not drop the walk tests or add an index check. The order contract stays the engine ORDER BY.
