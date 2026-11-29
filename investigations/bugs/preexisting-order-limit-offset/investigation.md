# Investigation: preexisting-order-limit-offset

- Category: bugs
- Source: docs/bugs/preexisting-order-limit-offset.md
- README call: fix

- Verified: yes
- Agrees with README: yes

## Claim

paginate appends sorts and a page limit and never calls clearOrderBy, clearLimit, or clearOffset. An existing orderBy is outside the seek, and an existing offset still skips rows. SQL Server applyLimit uses top or fetch, so a previous limit or offset is still compiled.

## Code path

src/paginator.ts

## Evidence

- `src/paginator.ts:33-45` — paginate calls applySort then applyLimit and only applyOffset for an offset cursor. It never calls clearOrderBy, clearLimit, or clearOffset.
- `src/dialect/base.ts:13-34` — applyLimit is builder.limit(limit). applySort loops builder.orderBy for each sort and does not clear an existing ORDER BY.
- `src/dialect/mssql.ts:17-22` — applyLimit returns builder.fetch(limit) for offset cursors and builder.top(limit) otherwise. It does not clear a previous limit or offset.
- `node_modules/kysely/dist/operation-node/select-query-node.js:55-80` — cloneWithLimit and cloneWithOffset replace those nodes. cloneWithFetch only sets fetch. Order-by items are appended by QueryNode.cloneWithOrderByItems (query-node.js 86-92); cloneWithTop (72-76) leaves limit and offset in place.
- `node_modules/kysely/dist/query-compiler/default-query-compiler.js:62-108` — visitSelectQuery emits top, then order by, limit, offset, and fetch independently. A literal top(6) still keeps a prior limit as limit @1. MSSQL visitOffset (mssql-query-compiler.js 8-10) adds rows and does not add FETCH.

## Tests named

- `test/reproductions/sql-clauses.test.ts` — walks rows in sort order when the query already has orderBy
- `test/reproductions/sql-clauses.test.ts` — starts at the first row when the query already has offset
- `test/reproductions/mssql-clauses.test.ts` — keyset SQL Server queries do not keep a previous LIMIT
- `test/reproductions/mssql-clauses.test.ts` — keyset SQL Server queries do not keep a previous OFFSET

## Disagreement

Not recorded.

## Unknowns

Not recorded.
