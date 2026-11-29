# Proposal

## Why

Compiled SQL for the keyset emit shapes is not asserted. The behavioral suite needs a database and does not fail when row compare, plain OR, or the null-safe tree changes, or when the comparison operator becomes a bound parameter. A compile-only inline snapshot locks today's SQL on clean builders.

## What Changes

- Add `test/compiled-sql.test.ts` only: inline expected SQL for today's emit shapes, compiled with Kysely `compile()` and no connection.
- Cover row compare, plain OR, the null-safe tree, prev-page inversion, and SQL Server TOP versus OFFSET/FETCH. Clean builders only.
- Pin a test name or comment to the kysely peer floor. Peer range from `package.json` is `>=0.28.6`. Dev dependency (the installed test range) is `^0.29.4`. Resolved install is `0.29.4` (`node_modules/kysely/package.json`, lockfile `kysely@0.29.4`).
- No runtime change. No public compile helper. No `.snap` files. No regex loosening of the SQL match.
- Leave `test/reproductions/mssql-clauses.test.ts` and every SQL Server leftover-clause reproduction unchanged. Do not clear limit or offset inside `applyLimit`.
- This change owns `test/compiled-sql.test.ts`. The separate change `javascript-sort-test-oracle` must not add a second snapshot file.

## Capabilities

### New Capabilities

None. No spec-level behavior change. `.openspec.yaml` keeps `skip_specs: true`.

### Modified Capabilities

None.

## Impact

- New file: `test/compiled-sql.test.ts`.
- No edits to `src/`, `test/reproductions/mssql-clauses.test.ts`, README, docs, or `package.json`.
- Kysely versions read, not invented: peer `>=0.28.6`; test range `^0.29.4`; installed `0.29.4`.
- Verify with `pnpm exec vitest run test/compiled-sql.test.ts`. Do not use `pnpm test`.
