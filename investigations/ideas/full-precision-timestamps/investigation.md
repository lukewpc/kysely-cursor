# Investigation: full-precision-timestamps

- Category: ideas
- Source: docs/ideas/full-precision-timestamps.md
- README call: idea

- Verified: yes
- Agrees with README: yes

## Claim

Full-precision timestamp cursors are still only a proposal. SortItem has no precision field. Encode copies the driver value (a Date for timestamptz) through resolveCursor and SuperJSON, and the named test still walks that Date path expecting [1, 2].

## Code path

src/cursor.ts

## Evidence

- `src/sorting.ts:16-63` — Sortable includes Date. SortItem only has dir, nulls, col, output, and notNull. There is no precision field and no text projection.
- `src/paginator.ts:10-58` — The default codec is superJsonCodec piped into base64. paginate does not rewrite the select list; it encodes page tokens via resolvePageTokens.
- `src/cursor.ts:105-160` — resolvePageTokens encodes resolveCursor. resolveCursor copies item[output key] into k with no cast to a timestamp string.
- `src/codec/superJson.ts:6-12` — superJsonCodec is superjson.stringify and superjson.parse, documented to preserve Date and BigInt. It does not turn a timestamp into full-precision text.
- `test/reproductions/timestamp-precision.test.ts:52-80` — The only test selects created_at as Date, expects both values to stringify as 2023-01-01T00:00:00.000Z, and asserts ids [1, 2]. It never selects ::text.

## Tests named

- `test/reproductions/timestamp-precision.test.ts` — pages each timestamptz row once when values differ by microseconds

## Disagreement

Not recorded.

## Unknowns

Not recorded.
