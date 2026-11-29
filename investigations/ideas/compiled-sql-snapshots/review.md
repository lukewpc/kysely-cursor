# Review: compiled-sql-snapshots

- Verdict: confirmed
- Recommendation stands: yes

## What holds

No compiled-sql test or .snap file. selectKeysetStrategy picks row_compare, plain_or, or null_safe_or; portable skips row compare; multi-column < or > is sql.raw. MySQL sets both flags false, so notNull still uses the IS NULL tree. MSSQL applyLimit is top or fetch and does not clear a prior limit or offset; Kysely still emits that leftover clause. The two named tests only assert top( against limit or offset and compile with a throwing factory. The vitest tail shows both failing on that SQL.

## What fails

Not recorded.

## Evidence gaps

The node tail shows prev row-compare and the three MSSQL strings, not portable OR, the nullable tree, or MySQL notNull SQL. Those three match the emitters, not that output. The proof script was not re-run.

## Revised recommendation

Not recorded.
