# Proposals: submillisecond-timestamps

## Options

### Option 1: Document the string projection

- Change: Beside the quick-start created_at: Date sort, warn that pg, mysql2, and tedious Dates drop sub-millisecond digits and replay the boundary row. Recommend timestamp(3), datetime2(3), or DATETIME(3), or selecting a full-precision string and sorting that output. No runtime change.
- Files: README.md
- Risk: Callers who keep sorting driver Dates still loop on the boundary row, and timestamp-precision.test.ts stays red.
- Rejected because: Not recorded.

### Option 2: Ship precision text helper

- Change: Add precision: 'text' that selects dialect text under a private output, orders by the timestamp column, and stores the string for the seek.
- Files: src/sorting.ts, src/paginator.ts, src/dialect/postgres.ts, src/dialect/mysql.ts, src/dialect/mssql.ts
- Risk: Dialect-specific casts and a new sort field can disagree with ORDER BY or get parsed back into Date.
- Rejected because: The idea says to ship the README snippet first and add the helper only if that snippet is easy to get wrong per dialect.

### Option 3: Green the Date reproduction

- Change: Adjust cursor storage or the seek so the existing node-pg Date walk returns ids [1, 2].
- Files: src/cursor.ts, src/keyset.ts, src/codec/superJson.ts
- Risk: Both rows are already the same millisecond Date, so the seek cannot tell them apart.
- Rejected because: The README says that Date assertion stays red until a string projection exists.


## Recommendation

Document the microsecond trap and a caller full-precision string (or timestamp(3)) snippet next to the quick-start Date sort, and leave the Date seek unchanged.

## Why

resolveCursor stores the driver Date, SuperJSON round-trips it, and the seek binds that value with eb or sql.val. The quick start sorts created_at as Date with no precision warning. Digits the driver dropped cannot be recovered, so the fix is the README trap plus a caller full-precision string (or timestamp(3)), not a codec change. The Date reproduction's [1, 2] expectation stays red until that projection exists.

## Out of scope

Do not make the default Date path return each microsecond row once, and do not change resolveCursor, SuperJSON, or the seek so a truncated Date looks precise. Do not add precision: 'text' in this change.
