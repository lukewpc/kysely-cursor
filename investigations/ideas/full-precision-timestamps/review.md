# Review: full-precision-timestamps

- Verdict: confirmed
- Recommendation stands: yes

## What holds

The idea is still a proposal. SortItem only has dir, nulls, col, output, and notNull. paginate does not rewrite the select list; resolvePageTokens encodes resolveCursor, which copies item[getSortOutput] with no timestamp cast. superJsonCodec is superjson stringify/parse and keeps Date. timestamp-precision.test.ts selects created_at as Date, expects both values to be 2023-01-01T00:00:00.000Z, and asserts ids [1, 2] with no ::text.

## What fails

Not recorded.

## Evidence gaps

The node proof and the Postgres reproduction were not re-run. The script prints JSON, so the prose tail is a summary; sig 438daadc was not recomputed. The live id sequence was not observed.

## Revised recommendation

Not recorded.
