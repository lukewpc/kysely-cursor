# Result: full-precision-timestamps

- Category: ideas
- Source: docs/ideas/full-precision-timestamps.md
- README call: idea
- Decision: accept
- Confidence: high
- Investigation: verified
- Review: confirmed
- Proof commands: 1

This file is rendered from the phase outputs. A missing phase is not evidence for the claim.

## Recommendation

Build only the quick-start snippet that uses the existing output field for a full-precision string, and defer precision: 'text'.

## Why this decision

Full-precision cursors are still a proposal. SortItem has no precision field; paginate does not rewrite the select list; resolveCursor copies item[output] and superJsonCodec keeps a Date, which node-pg already truncated. The reproduction never selects ::text and must stay red on that Date walk. Callers can store microseconds today by selecting a string and setting output while col remains the timestamp. The note says to ship that snippet before a helper.

## Proof summary

SortItem has no precision field. paginate ignored precision:'text', did not select a cast, and SuperJSON stored the driver Date as 2023-01-01T00:00:00.000Z (new Date already dropped .000100). output:'created_at_key' stored the full string instead. timestamp-precision.test.ts still selects created_at and expects ids [1, 2].

Disproved: Not recorded.

Not tested: The Postgres reproduction was not executed, so the live id sequence was not observed. Encode and the test source were enough; the hint says not to start Postgres.

## Review

The idea is still a proposal. SortItem only has dir, nulls, col, output, and notNull. paginate does not rewrite the select list; resolvePageTokens encodes resolveCursor, which copies item[getSortOutput] with no timestamp cast. superJsonCodec is superjson stringify/parse and keeps Date. timestamp-precision.test.ts selects created_at as Date, expects both values to be 2023-01-01T00:00:00.000Z, and asserts ids [1, 2] with no ::text.

Gaps: The node proof and the Postgres reproduction were not re-run. The script prints JSON, so the prose tail is a summary; sig 438daadc was not recomputed. The live id sequence was not observed.

## Follow-ups

Not recorded.

The node proof and the Postgres reproduction were not re-run. The script prints JSON, so the prose tail is a summary; sig 438daadc was not recomputed. The live id sequence was not observed.
