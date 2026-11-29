# Investigation: union-all-prefix-seeks

- Category: ideas
- Source: docs/ideas/union-all-prefix-seeks.md
- README call: idea

- Verified: yes
- Agrees with README: yes

## Claim

Seek SQL is still one WHERE predicate (null-safe OR, plain OR, or row compare), not a UNION ALL of prefix ranges. keysetStrategy is only auto or portable. SQL Server uses plain OR and its baseline cursor time grows from 2.07ms at depth 0 to 5.86ms at depth 500. MySQL still disables plain OR and row compare.

## Code path

src/keyset.ts

## Evidence

- `src/keyset.ts:70-113` — selectKeysetStrategy returns only null_safe_or, row_compare, or plain_or. emitKeysetPredicate switches on those three WHERE shapes. Nothing emits a UNION ALL of prefix seeks.
- `src/types.ts:19-26` — KeysetStrategy is only 'auto' | 'portable'. auto may use row compare; portable never does. There is no 'union' member.
- `src/dialect/mysql.ts:6-14` — MySQL sets supportsRowValueCompare and supportsPlainOrKeyset to false so non-null sorts stay on null_safe_or. The comment says plain OR and row compare regress at depth.
- `src/dialect/mssql.ts:8-23` — SQL Server enables plain OR and disables row-value compare. The only override is applyLimit (TOP/FETCH); there is no UNION ALL wrapper.
- `bench/baseline/summary.md:49-56` — SQL Server deep-page cursor means are 2.07ms at depth 0, 2.50ms at depth 100, and 5.86ms at depth 500, matching the note.

## Tests named

Not recorded.

## Disagreement

Not recorded.

## Unknowns

Not recorded.
