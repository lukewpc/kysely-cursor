# Result: javascript-sort-test-oracle

- Category: design
- Source: docs/design/javascript-sort-test-oracle.md
- README call: design
- Decision: accept
- Confidence: high
- Investigation: verified
- Review: confirmed
- Proof commands: 2

This file is rendered from the phase outputs. A missing phase is not evidence for the claim.

## Recommendation

Do not patch src/; keep engine ORDER BY as the contract, and in tests add compile() SQL snapshots plus one nullable expected id list from an ORDER BY the test writes itself.

## Why this decision

The investigation matches the code and the README. fetchAllPlainSorted sorts an unlimited select with compareRows (JavaScript < and dialect null rules). paginate orders through applySort and applyLimit. The shared builder never sets LIMIT, so LIMIT beside SQL Server TOP is outside these walks. The design call is to keep that engine ORDER BY contract. Direction asks for a second test oracle; an expected list built by applySort would share the mistaken rule.

## Proof summary

Unlimited shared select has no ORDER BY or LIMIT. JS < plus nulls-first ids match SQLite applySort+applyLimit: 1,4,7,10,13,5,11,3,8,2,15,9,12,14,6. Fixture names agree under < and fr localeCompare; Chloe/Chlof/Chloé does not (JS puts Chlof before Chloé because f=102 < é=233). MSSQL shared shape is select top(6) ... order by; a prior .limit(10) compiles to select top(6) ... limit @1. No compile(), snapshot, or .limit( in test/dialect.

Disproved: Not recorded.

Not tested: Did not run the dialect vitest walks or a SQL Server container. MSSQL evidence is compile() only.

## Review

compareRows (shared.ts 67-94) uses dialect nulls then JS < and >. fetchAllPlainSorted sorts the unlimited select in memory. Cited walks assert ids against that array. paginate uses applySort then applyLimit. applySort appends orderBy and nullsFirst/nullsLast when allowed. Mssql applyLimit is top() or fetch(). test/dialect has no compile(), snapshot, or .limit(. README marks this Design, not a src fix.

Gaps: Node proof and dialect vitest were not re-run, and there was no SQL Server container. Printed nulls-first rating ids match a hand sort of createTestData; TOP plus LIMIT matches preexisting-order-limit-offset.md.

## Follow-ups

Not recorded.

Node proof and dialect vitest were not re-run, and there was no SQL Server container. Printed nulls-first rating ids match a hand sort of createTestData; TOP plus LIMIT matches preexisting-order-limit-offset.md.
