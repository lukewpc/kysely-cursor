# Review: javascript-sort-test-oracle

- Verdict: confirmed
- Recommendation stands: yes

## What holds

compareRows (shared.ts 67-94) uses dialect nulls then JS < and >. fetchAllPlainSorted sorts the unlimited select in memory. Cited walks assert ids against that array. paginate uses applySort then applyLimit. applySort appends orderBy and nullsFirst/nullsLast when allowed. Mssql applyLimit is top() or fetch(). test/dialect has no compile(), snapshot, or .limit(. README marks this Design, not a src fix.

## What fails

Not recorded.

## Evidence gaps

Node proof and dialect vitest were not re-run, and there was no SQL Server container. Printed nulls-first rating ids match a hand sort of createTestData; TOP plus LIMIT matches preexisting-order-limit-offset.md.

## Revised recommendation

Not recorded.
