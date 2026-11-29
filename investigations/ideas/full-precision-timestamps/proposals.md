# Proposals: full-precision-timestamps

## Options

### Option 1: Ship the text-projection snippet

- Change: In the quick start, show a caller-written projection: select the dialect cast as created_at_key and sort with col on the timestamp and output on that string. Add no precision field and do not change encode or the Date reproduction.
- Files: README.md
- Risk: Dialect casts differ and are easy to mistype: Postgres ::text follows DateStyle, and a missing alias stores undefined. Ordering by the text alias instead of col can diverge from timestamp order.
- Rejected because: Not recorded.

### Option 2: Add precision: 'text'

- Change: Add optional precision: 'text' on SortItem so paginate selects a private dialect cast, orders by the original column, and stores that string for the seek.
- Files: src/sorting.ts src/paginator.ts src/cursor.ts src/dialect/postgres.ts src/dialect/mysql.ts src/dialect/mssql.ts src/dialect/sqlite.ts test/reproductions/timestamp-precision.test.ts
- Risk: Select rewriting, private alias clashes, and a bad per-dialect format become part of the cursor contract.
- Rejected because: The note says to ship the snippet first. output already stores a selected string, and paginate does not rewrite the select list.

### Option 3: Leave the idea unimplemented

- Change: Leave SortItem, paginate, resolveCursor, SuperJSON, and the quick start unchanged. Do not document or automate a text projection.
- Files: src/sorting.ts src/paginator.ts src/cursor.ts src/codec/superJson.ts README.md
- Risk: The published Date example keeps teaching a cursor that replays timestamptz rows which differ only by microseconds.
- Rejected because: The note's first step is that snippet. Dropping it leaves only the Date path, which cannot recover digits the driver dropped.


## Recommendation

Build only the quick-start snippet that uses the existing output field for a full-precision string, and defer precision: 'text'.

## Why

Full-precision cursors are still a proposal. SortItem has no precision field; paginate does not rewrite the select list; resolveCursor copies item[output] and superJsonCodec keeps a Date, which node-pg already truncated. The reproduction never selects ::text and must stay red on that Date walk. Callers can store microseconds today by selecting a string and setting output while col remains the timestamp. The note says to ship that snippet before a helper.

## Out of scope

Do not make the default Date path return [1, 2], and do not parse cursor text back into Date. The driver already dropped the extra digits; a Date walk must keep showing the replay.
