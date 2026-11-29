# Investigation: javascript-sort-test-oracle

- Category: design
- Source: docs/design/javascript-sort-test-oracle.md
- README call: design

- Verified: yes
- Agrees with README: yes

## Claim

Dialect page tests still take expected ids from fetchAllPlainSorted, which loads every fixture row and sorts with compareRows (JavaScript < plus dialect null rules). paginate orders via applySort instead. There is no SQL snapshot, and the shared input query never sets LIMIT, so LIMIT beside SQL Server TOP and a shared mistaken rule stay uncaught.

## Code path

test/dialect/shared.ts

## Evidence

- `test/dialect/shared.ts:67-101` — compareRows places nulls from dialect meta, then orders non-null values with JavaScript < and >. fetchAllPlainSorted executes the unlimited select and sorts that full array in memory.
- `test/dialect/shared.ts:171-193` — The shared walk sets expected from fetchAllPlainSorted and asserts each page's ids, then the concatenated walk, equal that array rather than an engine ORDER BY result.
- `src/paginator.ts:31-48` — paginate calls dialect.applySort and applyLimit, then executes that query. Returned order is the database ORDER BY, separate from compareRows.
- `src/dialect/base.ts:27-49` — applySort appends orderBy and, when nulls is set and the dialect allows it, nullsFirst or nullsLast. The dialect suite does not snapshot that SQL.
- `src/dialect/mssql.ts:17-22` — SQL Server applyLimit uses top() or fetch(). Shared helpers never put a prior limit on the input query, so LIMIT beside TOP is outside those walks.

## Tests named

- `test/dialect/shared.ts` — paginates deterministically by created_at ASC, id ASC (with continuity across pages)
- `test/dialect/shared.ts` — handles explicit NULLS directive according to dialect support
- `test/dialect/shared.ts` — paginates DESC when a nullable key is not first without gaps
- `test/dialect/shared.ts` — honors keysetStrategy portable for non-null marked sorts

## Disagreement

Not recorded.

## Unknowns

Not recorded.
