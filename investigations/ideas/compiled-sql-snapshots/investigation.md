# Investigation: compiled-sql-snapshots

- Category: ideas
- Source: docs/ideas/compiled-sql-snapshots.md
- README call: idea

- Verified: yes
- Agrees with README: yes

## Claim

Compiled SQL snapshots are still absent. Keyset SQL is row compare (operator via sql.raw), plain OR, or a null-safe IS NULL tree; portable skips row compare, and MySQL stays null-safe even with notNull. SQL Server applyLimit emits top or fetch and does not clear a prior limit. The named mssql tests only check top( against leftover limit or offset, without a connection.

## Code path

src/keyset.ts

## Evidence

- `src/keyset.ts:70-84` — Non-null uniform sorts use row_compare unless keysetStrategy is portable or the dialect lacks row compare. If supportsPlainOrKeyset is false, emission stays null_safe_or instead of plain OR.
- `src/keyset.ts:189-199` — Multi-column row compare is a sql template of column refs, sql.raw of < or >, and bound values. The operator is not a parameter. Single-column sorts skip the tuple.
- `src/dialect/mysql.ts:7-14` — MySQL sets supportsRowValueCompare and supportsPlainOrKeyset to false so notNull: true still uses the null-safe tree.
- `src/dialect/mssql.ts:17-23` — Offset cursors use fetch(limit); other cursor types use top(limit). applyLimit does not call clearLimit or clearOffset.
- `test/reproductions/mssql-clauses.test.ts:28-42` — Both tests compile applyLimit(applySort(...)) with a connection factory that throws. They expect top( and no limit or offset. They do not snapshot the SQL string.

## Tests named

- `test/reproductions/mssql-clauses.test.ts` — keyset SQL Server queries do not keep a previous LIMIT
- `test/reproductions/mssql-clauses.test.ts` — keyset SQL Server queries do not keep a previous OFFSET

## Disagreement

Not recorded.

## Unknowns

Not recorded.
