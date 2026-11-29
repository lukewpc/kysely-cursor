# Proposals: union-all-prefix-seeks

## Options

### Option 1: Defer the union seek

- Change: Leave keyset emission unchanged (auto | portable and the three WHERE shapes). The smallest later API is opt-in keysetStrategy: 'union' only after clearOrderBy and a flat SQL Server bench at depth 500 and 2000.
- Files: src/keyset.ts, src/types.ts, src/dialect/base.ts, src/dialect/mssql.ts, src/dialect/mysql.ts
- Risk: SQL Server keyset time can keep rising with depth (2.07ms to 5.86ms at depth 500) even though it still beats offset.
- Rejected because: Not recorded.

### Option 2: Opt-in union strategy

- Change: Add keysetStrategy: 'union' so simple_non_null seeks become a subquery UNION ALL of prefix ranges with per-arm limit n+1. Leave auto, portable, and both dialect defaults unchanged; null-safe stays the OR tree.
- Files: src/types.ts, src/keyset.ts, src/dialect/base.ts, src/paginator.ts
- Risk: Each arm must clear user ORDER BY and use limit n+1. Cloning the select before that clear can mis-order rows and duplicate parameters.
- Rejected because: The opt-in still rewrites the user select, and the note requires a depth-2000 bench plus an ORDER BY clear before that shape is trustworthy.

### Option 3: SQL Server default union

- Change: Emit UNION ALL prefix seeks for SQL Server simple_non_null keysets under auto, and leave portable on plain OR. Do not change MySQL's null_safe_or default without its own bench.
- Files: src/dialect/mssql.ts, src/dialect/base.ts, src/keyset.ts, src/types.ts
- Risk: Every SQL Server non-null keyset page changes SQL with no depth-2000 result, and a bad wrap drops the per-arm limit or mishandles mixed directions.
- Rejected because: The rollout keeps the shape behind keysetStrategy: 'union' until a bench wins; flipping the SQL Server default now skips that gate.


## Recommendation

Defer UNION ALL prefix seeks and keep today's WHERE strategies; the smallest later API is opt-in keysetStrategy: 'union', not a SQL Server or MySQL default.

## Why

Idea, not a bug. Emission is only null_safe_or, row_compare, or plain_or via query.where; KeysetStrategy is auto | portable. SQL Server plain OR grows from 2.07ms at depth 0 to 5.86ms at depth 500; MySQL keeps null_safe_or because plain OR and row compare were worse. UNION ALL needs a subquery, and the note blocks a SQL Server default until a depth-500 and depth-2000 bench. That bench and the required ORDER BY clear are missing, so defer rather than build or drop.

## Out of scope

Do not emit UNION ALL from auto or portable, do not make it the SQL Server or MySQL default, and do not imitate the shape with another WHERE in emitKeysetPredicate. Do not move MySQL off null_safe_or without its own bench.
